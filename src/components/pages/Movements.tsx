'use client'
import { useState } from 'react'
import { Table, Btn, SearchInput, SelectInput, Modal, PageHeader, MovTypeBadge } from '@/components/ui'
import { fmt, fmtCurrency, fmtDate } from '@/lib/utils'
import type { StockMovement } from '@/types'

export default function Movements({ movements, onDelete, onClear }: {
  movements: StockMovement[]
  onDelete: (id: string) => void
  onClear: () => void
}) {
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterMonth, setFilterMonth] = useState('')
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const months = [...new Set(movements.map(m => m.date?.slice(0, 7)))].filter(Boolean).sort().reverse()

  const filtered = movements.filter(m => {
    const q = search.toLowerCase()
    return (!q || m.sku_name?.toLowerCase().includes(q) || m.sku?.toLowerCase().includes(q) || m.reference?.toLowerCase().includes(q)) &&
      (!filterType || m.movement_type === filterType) &&
      (!filterMonth || m.date?.startsWith(filterMonth))
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const totalIn = filtered.reduce((s, m) => s + (m.qty_in || 0), 0)
  const totalOut = filtered.reduce((s, m) => s + (m.qty_out || 0), 0)
  const totalValue = filtered.reduce((s, m) => s + (m.total_value || 0), 0)

  const typeOptions = [
    { value: '', label: 'ทุกประเภท' },
    { value: 'receive', label: 'รับเข้า' }, { value: 'sale', label: 'ขายออก' },
    { value: 'adjust', label: 'ปรับยอด' }, { value: 'damage', label: 'เสียหาย' }, { value: 'return', label: 'คืนสินค้า' },
  ]

  const cols = [
    { header: 'วันที่', key: 'date', render: (v: string) => <span style={{ fontSize: 12, fontFamily: 'monospace', color: '#475569' }}>{fmtDate(v)}</span> },
    { header: 'ประเภท', key: 'movement_type', render: (v: string) => <MovTypeBadge type={v} /> },
    { header: 'SKU', key: 'sku', render: (v: string) => <code style={{ fontSize: 11, background: '#F1F5F9', padding: '2px 4px', borderRadius: 3, color: '#64748B' }}>{v}</code> },
    { header: 'ชื่อสินค้า', key: 'sku_name', render: (v: string) => <span style={{ fontWeight: 500, color: '#0F172A' }}>{v}</span> },
    { header: 'เข้า', key: 'qty_in', align: 'right' as const, render: (v: number) => v ? <span style={{ color: '#16A34A', fontFamily: 'monospace', fontWeight: 600 }}>+{fmt(v)}</span> : <span style={{ color: '#CBD5E1' }}>—</span> },
    { header: 'ออก', key: 'qty_out', align: 'right' as const, render: (v: number) => v ? <span style={{ color: '#DC2626', fontFamily: 'monospace', fontWeight: 600 }}>-{fmt(v)}</span> : <span style={{ color: '#CBD5E1' }}>—</span> },
    { header: 'Unit Cost', key: 'unit_cost', align: 'right' as const, render: (v: number) => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{fmtCurrency(v)}</span> },
    { header: 'มูลค่า', key: 'total_value', align: 'right' as const, render: (v: number) => <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{fmtCurrency(v)}</span> },
    { header: 'อ้างอิง', key: 'reference', render: (v: string) => <span style={{ fontSize: 12, color: '#475569' }}>{v || '—'}</span> },
    { header: 'หมายเหตุ', key: 'note', render: (v: string) => <span style={{ fontSize: 12, color: '#94A3B8', maxWidth: 140, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v || '—'}</span> },
    { header: '', key: '_del', render: (_: any, row: StockMovement) => (
      <button onClick={e => { e.stopPropagation(); onDelete(row.id) }}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#CBD5E1', fontSize: 14, padding: '2px 4px', borderRadius: 4, transition: 'color 0.1s' }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#EF4444'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#CBD5E1'}>✕</button>
    )},
  ]

  return (
    <div style={{ padding: '24px 28px' }}>
      <PageHeader title="ความเคลื่อนไหว Stock" subtitle={`${filtered.length} รายการ`}
        actions={<Btn variant="secondary" onClick={() => setShowClearConfirm(true)} style={{ color: '#DC2626', borderColor: '#FECACA' }}>🗑 ล้างข้อมูลทั้งหมด</Btn>}
      />

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'รับเข้ารวม', value: '+' + fmt(totalIn), color: '#16A34A' },
          { label: 'จ่ายออกรวม', value: '-' + fmt(totalOut), color: '#DC2626' },
          { label: 'มูลค่ารวม', value: fmtCurrency(totalValue), color: '#0F172A' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: 'white', border: '1px solid #E2E8F0', borderRadius: 8, padding: '10px 16px', flex: 1 }}>
            <p style={{ margin: 0, fontSize: 11, color: '#64748B' }}>{label}</p>
            <p style={{ margin: '3px 0 0', fontFamily: 'monospace', fontWeight: 700, color, fontSize: 16 }}>{value}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <SearchInput value={search} onChange={setSearch} placeholder="ค้นหา SKU, ชื่อ, อ้างอิง..." />
        <SelectInput value={filterType} onChange={setFilterType} options={typeOptions} />
        <SelectInput value={filterMonth} onChange={setFilterMonth} options={[{ value: '', label: 'ทุกเดือน' }, ...months.map(m => ({ value: m, label: m }))]} />
        {(search || filterType || filterMonth) && <Btn variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterType(''); setFilterMonth('') }}>ล้าง</Btn>}
      </div>

      <Table columns={cols} data={filtered} emptyText="ยังไม่มีรายการเคลื่อนไหว" />

      <Modal open={showClearConfirm} onClose={() => setShowClearConfirm(false)} title="ล้างข้อมูลความเคลื่อนไหว" width={400}>
        <p style={{ fontSize: 14, color: '#334155', margin: '0 0 8px' }}>ต้องการลบรายการเคลื่อนไหว Stock <strong>ทั้งหมด {movements.length} รายการ</strong> ออกจากระบบใช่ไหม?</p>
        <p style={{ fontSize: 12, color: '#94A3B8', margin: '0 0 20px' }}>⚠️ การกระทำนี้ไม่สามารถย้อนกลับได้</p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Btn variant="secondary" onClick={() => setShowClearConfirm(false)}>ยกเลิก</Btn>
          <Btn variant="danger" onClick={() => { onClear(); setShowClearConfirm(false) }}>ลบทั้งหมด</Btn>
        </div>
      </Modal>
    </div>
  )
}
