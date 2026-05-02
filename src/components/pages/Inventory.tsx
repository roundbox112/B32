'use client'
import { useState } from 'react'
import { Table, Badge, Btn, SearchInput, SelectInput, Modal, FormField, Input, PageHeader } from '@/components/ui'
import { fmt, fmtCurrency, fmtDate } from '@/lib/utils'
import type { InventoryItem, MovementType } from '@/types'

export default function Inventory({ inventory, onMovement }: {
  inventory: InventoryItem[]
  onMovement: (item: InventoryItem, type: MovementType, qty: number, unitCost: number, note: string, reference: string) => void
}) {
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [filterSupplier, setFilterSupplier] = useState('')
  const [movModal, setMovModal] = useState<{ type: MovementType; item: InventoryItem } | null>(null)
  const [movForm, setMovForm] = useState({ qty: '', unit_cost: '', note: '', reference: '' })

  const categories = [...new Set(inventory.map(i => i.category).filter(Boolean))].sort()
  const suppliers = [...new Set(inventory.map(i => i.supplier).filter(Boolean))].sort()

  const filtered = inventory.filter(i => {
    const q = search.toLowerCase()
    return (!q || i.sku_name?.toLowerCase().includes(q) || i.sku?.toLowerCase().includes(q)) &&
      (!filterCat || i.category === filterCat) &&
      (!filterSupplier || i.supplier === filterSupplier)
  })

  const totalValue = filtered.reduce((s, i) => s + (i.qty_on_hand * i.unit_cost || 0), 0)

  function openMov(type: MovementType, item: InventoryItem) {
    setMovModal({ type, item })
    setMovForm({ qty: '', unit_cost: String(item.unit_cost || ''), note: '', reference: '' })
  }

  function submitMov() {
    if (!movModal) return
    const qty = parseFloat(movForm.qty) || 0
    const cost = parseFloat(movForm.unit_cost) || 0
    if (!qty) return
    onMovement(movModal.item, movModal.type, qty, cost, movForm.note, movForm.reference)
    setMovModal(null)
  }

  const movTypeLabels: Record<MovementType, string> = {
    receive: 'รับเข้า', sale: 'ขายออก', adjust: 'ปรับยอด (กำหนดตัวเลขใหม่)', damage: 'บันทึกของเสียหาย', return: 'รับคืนสินค้า'
  }

  const cols = [
    { header: 'SKU', key: 'sku', render: (v: string) => <code style={{ fontSize: 11, background: '#F1F5F9', padding: '2px 5px', borderRadius: 3, color: '#475569' }}>{v}</code> },
    { header: 'ชื่อสินค้า', key: 'sku_name', render: (v: string) => <span style={{ fontWeight: 500 }}>{v}</span> },
    { header: 'หมวด', key: 'category', render: (v: string) => <Badge color="blue">{v || '—'}</Badge> },
    { header: 'Supplier', key: 'supplier', render: (v: string) => <span style={{ fontSize: 12 }}>{v || '—'}</span> },
    { header: 'ID', key: 'inner_diameter_mm', render: (v: number) => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{v ? `${v}mm` : '—'}</span>, align: 'right' as const },
    { header: 'ยาว', key: 'length_mm', render: (v: number) => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{v ? `${v}mm` : '—'}</span>, align: 'right' as const },
    { header: 'คงเหลือ', key: 'qty_on_hand', align: 'right' as const, render: (v: number, row: InventoryItem) => {
      const low = v <= (row.reorder_point || 300)
      return <span style={{ fontFamily: 'monospace', fontWeight: 700, color: v === 0 ? '#DC2626' : low ? '#D97706' : '#16A34A', fontSize: 13 }}>{fmt(v)}</span>
    }},
    { header: 'Unit Cost', key: 'unit_cost', align: 'right' as const, render: (v: number) => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{fmtCurrency(v)}</span> },
    { header: 'Stock Value', key: '_value', align: 'right' as const, render: (_: any, row: InventoryItem) => <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{fmtCurrency(row.qty_on_hand * row.unit_cost)}</span> },
    { header: 'อัปเดต', key: 'updated_at', render: (v: string) => <span style={{ fontSize: 11, color: '#94A3B8' }}>{fmtDate(v)}</span> },
    { header: 'จัดการ', key: '_actions', render: (_: any, row: InventoryItem) => (
      <div style={{ display: 'flex', gap: 4 }}>
        <Btn size="sm" variant="success" onClick={e => { e.stopPropagation(); openMov('receive', row) }}>+รับ</Btn>
        <Btn size="sm" variant="secondary" onClick={e => { e.stopPropagation(); openMov('sale', row) }}>-ออก</Btn>
        <Btn size="sm" variant="ghost" onClick={e => { e.stopPropagation(); openMov('adjust', row) }}>ปรับ</Btn>
      </div>
    )},
  ]

  return (
    <div style={{ padding: '24px 28px' }}>
      <PageHeader title="สต็อคคงเหลือ" subtitle={`${filtered.length} รายการ | มูลค่ารวม ${fmtCurrency(totalValue)}`} />
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <SearchInput value={search} onChange={setSearch} placeholder="ค้นหา SKU, ชื่อ..." />
        <SelectInput value={filterCat} onChange={setFilterCat} options={[{ value: '', label: 'ทุกหมวด' }, ...categories.map(c => ({ value: c as string, label: c as string }))]} />
        <SelectInput value={filterSupplier} onChange={setFilterSupplier} options={[{ value: '', label: 'ทุก Supplier' }, ...suppliers.map(s => ({ value: s as string, label: s as string }))]} />
        {(search || filterCat || filterSupplier) && <Btn variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterCat(''); setFilterSupplier('') }}>ล้าง</Btn>}
        <div style={{ marginLeft: 'auto' }}>
          <span style={{ fontSize: 12, color: '#64748B', background: '#F1F5F9', padding: '4px 10px', borderRadius: 6, fontFamily: 'monospace' }}>มูลค่ารวม: {fmtCurrency(totalValue)}</span>
        </div>
      </div>
      <Table columns={cols} data={filtered} emptyText="ไม่พบสินค้าในสต็อค" />

      <Modal open={!!movModal} onClose={() => setMovModal(null)}
        title={movModal ? `${movTypeLabels[movModal.type]} — ${movModal.item?.sku_name}` : ''} width={440}>
        {movModal && (
          <div>
            <div style={{ background: '#F8FAFC', borderRadius: 8, padding: '10px 14px', marginBottom: 14 }}>
              <div style={{ fontSize: 12, color: '#64748B' }}>คงเหลือปัจจุบัน: <strong style={{ color: '#0F172A', fontFamily: 'monospace' }}>{fmt(movModal.item.qty_on_hand)} ชิ้น</strong></div>
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>Unit Cost ปัจจุบัน: <strong style={{ color: '#0F172A', fontFamily: 'monospace' }}>{fmtCurrency(movModal.item.unit_cost)}</strong></div>
            </div>
            <FormField label={movModal.type === 'adjust' ? 'จำนวนใหม่ (ตัวเลขสุดท้าย)' : 'จำนวน'} required>
              <Input type="number" value={movForm.qty} onChange={v => setMovForm(f => ({ ...f, qty: v }))} min={0} placeholder="0" />
            </FormField>
            <FormField label="ต้นทุนต่อหน่วย (บาท)">
              <Input type="number" step="0.01" value={movForm.unit_cost} onChange={v => setMovForm(f => ({ ...f, unit_cost: v }))} placeholder={String(movModal.item.unit_cost || '')} />
            </FormField>
            <FormField label="เลขอ้างอิง (PO / ชื่อลูกค้า)">
              <Input value={movForm.reference} onChange={v => setMovForm(f => ({ ...f, reference: v }))} placeholder="เช่น PO-001 หรือ ชื่อลูกค้า" />
            </FormField>
            <FormField label="หมายเหตุ">
              <Input value={movForm.note} onChange={v => setMovForm(f => ({ ...f, note: v }))} placeholder="ระบุเพิ่มเติม..." />
            </FormField>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
              <Btn variant="secondary" onClick={() => setMovModal(null)}>ยกเลิก</Btn>
              <Btn variant="primary" onClick={submitMov} disabled={!movForm.qty}>บันทึก</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
