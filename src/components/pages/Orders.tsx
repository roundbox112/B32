'use client'
import { useState } from 'react'
import { Table, Badge, Btn, SearchInput, SelectInput, Modal, PageHeader, MovTypeBadge } from '@/components/ui'
import { fmt, fmtCurrency, fmtDate } from '@/lib/utils'
import type { FactoryOrder } from '@/types'

const statusColors: Record<string, any> = { draft: 'gray', ordered: 'blue', partial: 'yellow', received: 'green', cancelled: 'red' }
const statusLabels: Record<string, string> = { draft: 'Draft', ordered: 'สั่งแล้ว', partial: 'รับบางส่วน', received: 'รับครบ', cancelled: 'ยกเลิก' }

export default function Orders({ orders, onDuplicate, onNavigateReceive, onNavigateNew, onDelete, onClear }: {
  orders: FactoryOrder[]
  onDuplicate: (order: FactoryOrder) => void
  onNavigateReceive: (order: FactoryOrder) => void
  onNavigateNew: () => void
  onDelete: (id: string) => void
  onClear: () => void
}) {
  const [search, setSearch] = useState('')
  const [filterSupplier, setFilterSupplier] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterMonth, setFilterMonth] = useState('')
  const [viewOrder, setViewOrder] = useState<FactoryOrder | null>(null)
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const suppliers = [...new Set(orders.map(o => o.supplier).filter(Boolean))].sort()
  const months = [...new Set(orders.map(o => o.order_date?.slice(0, 7)))].filter(Boolean).sort().reverse()

  const filtered = orders.filter(o => {
    const q = search.toLowerCase()
    return (!q || o.order_no?.toLowerCase().includes(q) || o.supplier?.toLowerCase().includes(q) || o.note?.toLowerCase().includes(q)) &&
      (!filterSupplier || o.supplier === filterSupplier) &&
      (!filterStatus || o.status === filterStatus) &&
      (!filterMonth || o.order_date?.startsWith(filterMonth))
  }).sort((a, b) => new Date(b.order_date).getTime() - new Date(a.order_date).getTime())

  const cols = [
    { header: 'เลขที่ PO', key: 'order_no', render: (v: string) => <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1D4ED8', fontSize: 12 }}>{v}</span> },
    { header: 'Supplier', key: 'supplier', render: (v: string) => <span style={{ fontWeight: 500 }}>{v}</span> },
    { header: 'วันที่สั่ง', key: 'order_date', render: (v: string) => <span style={{ fontSize: 12, fontFamily: 'monospace', color: '#475569' }}>{fmtDate(v)}</span> },
    { header: 'รายการ', key: 'items', render: (v: any[]) => <span style={{ fontSize: 12, color: '#64748B' }}>{v?.length || 0} รายการ</span> },
    { header: 'ต้นทุนรวม', key: 'total_cost', align: 'right' as const, render: (v: number) => <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{fmtCurrency(v)}</span> },
    { header: 'สถานะ', key: 'status', render: (v: string) => <Badge color={statusColors[v] || 'gray'}>{statusLabels[v] || v}</Badge> },
    { header: 'หมายเหตุ', key: 'note', render: (v: string) => <span style={{ fontSize: 12, color: '#94A3B8' }}>{v || '—'}</span> },
    { header: 'จัดการ', key: '_actions', render: (_: any, row: FactoryOrder) => (
      <div style={{ display: 'flex', gap: 4 }}>
        <Btn size="sm" variant="ghost" onClick={e => { e.stopPropagation(); setViewOrder(row) }}>ดู</Btn>
        {(row.status === 'ordered' || row.status === 'partial') && (
          <Btn size="sm" variant="success" onClick={e => { e.stopPropagation(); onNavigateReceive(row) }}>รับของ</Btn>
        )}
        <Btn size="sm" variant="secondary" onClick={e => { e.stopPropagation(); onDuplicate(row) }}>คัดลอก</Btn>
        <button onClick={e => { e.stopPropagation(); onDelete(row.id) }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#CBD5E1', fontSize: 14, padding: '2px 4px', borderRadius: 4, transition: 'color 0.1s' }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#EF4444'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#CBD5E1'}>✕</button>
      </div>
    )},
  ]

  return (
    <div style={{ padding: '24px 28px' }}>
      <PageHeader title="ประวัติใบสั่งซื้อ" subtitle={`${filtered.length} ใบสั่ง`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="secondary" onClick={() => setShowClearConfirm(true)} style={{ color: '#DC2626', borderColor: '#FECACA' }}>🗑 ล้างข้อมูลทั้งหมด</Btn>
            <Btn variant="primary" onClick={onNavigateNew}>+ สร้างใบสั่งใหม่</Btn>
          </div>
        }
      />

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <SearchInput value={search} onChange={setSearch} placeholder="ค้นหาเลข PO, Supplier..." />
        <SelectInput value={filterSupplier} onChange={setFilterSupplier} options={[{ value: '', label: 'ทุก Supplier' }, ...suppliers.map(s => ({ value: s, label: s }))]} />
        <SelectInput value={filterStatus} onChange={setFilterStatus} options={[{ value: '', label: 'ทุกสถานะ' }, ...Object.entries(statusLabels).map(([v, l]) => ({ value: v, label: l }))]} />
        <SelectInput value={filterMonth} onChange={setFilterMonth} options={[{ value: '', label: 'ทุกเดือน' }, ...months.map(m => ({ value: m, label: m }))]} />
        {(search || filterSupplier || filterStatus || filterMonth) && <Btn variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterSupplier(''); setFilterStatus(''); setFilterMonth('') }}>ล้าง</Btn>}
      </div>

      <Table columns={cols} data={filtered} onRowClick={setViewOrder} emptyText="ยังไม่มีใบสั่งซื้อ" />

      {/* Clear confirm */}
      <Modal open={showClearConfirm} onClose={() => setShowClearConfirm(false)} title="ล้างประวัติใบสั่งซื้อ" width={400}>
        <p style={{ fontSize: 14, color: '#334155', margin: '0 0 8px' }}>ต้องการลบใบสั่งซื้อ <strong>ทั้งหมด {orders.length} รายการ</strong> ออกจากระบบใช่ไหม?</p>
        <p style={{ fontSize: 12, color: '#94A3B8', margin: '0 0 20px' }}>⚠️ ไม่สามารถย้อนกลับได้</p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Btn variant="secondary" onClick={() => setShowClearConfirm(false)}>ยกเลิก</Btn>
          <Btn variant="danger" onClick={() => { onClear(); setShowClearConfirm(false) }}>ลบทั้งหมด</Btn>
        </div>
      </Modal>

      {/* PO Detail Modal */}
      <Modal open={!!viewOrder} onClose={() => setViewOrder(null)} title={viewOrder ? `ใบสั่ง ${viewOrder.order_no} — ${viewOrder.supplier}` : ''} width={640}>
        {viewOrder && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16, background: '#F8FAFC', borderRadius: 8, padding: '12px 14px' }}>
              <div><div style={{ fontSize: 11, color: '#64748B' }}>วันที่สั่ง</div><div style={{ fontWeight: 600, fontSize: 13 }}>{fmtDate(viewOrder.order_date)}</div></div>
              <div><div style={{ fontSize: 11, color: '#64748B' }}>สถานะ</div><div style={{ marginTop: 2 }}><Badge color={statusColors[viewOrder.status] || 'gray'}>{statusLabels[viewOrder.status] || viewOrder.status}</Badge></div></div>
              <div><div style={{ fontSize: 11, color: '#64748B' }}>ต้นทุนรวม</div><div style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1D4ED8', fontSize: 15 }}>{fmtCurrency(viewOrder.total_cost)}</div></div>
            </div>
            {viewOrder.note && <p style={{ fontSize: 13, color: '#475569', margin: '0 0 14px', background: '#FFFBEB', padding: '8px 12px', borderRadius: 6, border: '1px solid #FDE68A' }}>📝 {viewOrder.note}</p>}
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  {['ชื่อสินค้า','ชื่อสั่งโรงงาน','สั่ง','รับแล้ว','Unit Cost','รวม'].map((h, i) => (
                    <th key={i} style={{ padding: '8px 10px', textAlign: i > 1 ? 'right' : 'left', fontSize: 11, fontWeight: 600, color: '#475569' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(viewOrder.items || []).map((item, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '8px 10px', color: '#0F172A', fontWeight: 500 }}>{item.sku_name}</td>
                    <td style={{ padding: '8px 10px', color: '#475569', fontSize: 12 }}>{item.order_name}</td>
                    <td style={{ padding: '8px 10px', textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>{fmt(item.qty_ordered)}</td>
                    <td style={{ padding: '8px 10px', textAlign: 'right', fontFamily: 'monospace', color: item.qty_received >= item.qty_ordered ? '#16A34A' : '#D97706' }}>{fmt(item.qty_received || 0)}</td>
                    <td style={{ padding: '8px 10px', textAlign: 'right', fontFamily: 'monospace' }}>{fmtCurrency(item.unit_cost)}</td>
                    <td style={{ padding: '8px 10px', textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>{fmtCurrency(item.total_cost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 14 }}>
              <Btn variant="secondary" onClick={() => { onDuplicate(viewOrder); setViewOrder(null) }}>คัดลอกใบสั่งนี้</Btn>
              {(viewOrder.status === 'ordered' || viewOrder.status === 'partial') && (
                <Btn variant="success" onClick={() => { onNavigateReceive(viewOrder); setViewOrder(null) }}>รับสินค้าเข้า Stock</Btn>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
