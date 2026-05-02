'use client'
import { StatCard, Badge, PageHeader, MovTypeBadge } from '@/components/ui'
import { fmt, fmtCurrency, fmtDate } from '@/lib/utils'
import type { InventoryItem, StockMovement, FactoryOrder } from '@/types'

const CAT_COLORS: Record<string, string> = {
  'Paper Tube': '#2563EB', 'Plastic Lid': '#7C3AED', 'Poster Tube': '#0891B2',
  'Paper Straws': '#16A34A', 'Rolling Pin': '#D97706', 'Rolling Pin Tube': '#EA580C',
}

export default function Dashboard({ inventory, movements, orders }: {
  inventory: InventoryItem[]; movements: StockMovement[]; orders: FactoryOrder[]
}) {
  const now = new Date()
  const thisMonth = now.getMonth()
  const thisYear = now.getFullYear()

  const totalStockValue = inventory.reduce((s, i) => s + (i.qty_on_hand * i.unit_cost || 0), 0)
  const totalSKU = inventory.filter(i => i.qty_on_hand > 0).length
  const lowStock = inventory.filter(i => i.qty_on_hand > 0 && i.qty_on_hand <= (i.reorder_point || 300))

  const thisMonthOrders = orders.filter(o => {
    const d = new Date(o.order_date)
    return d.getMonth() === thisMonth && d.getFullYear() === thisYear
  })
  const monthOrderTotal = thisMonthOrders.reduce((s, o) => s + (o.total_cost || 0), 0)

  const thisMonthReceive = movements.filter(m => {
    const d = new Date(m.date)
    return m.movement_type === 'receive' && d.getMonth() === thisMonth && d.getFullYear() === thisYear
  })
  const monthReceiveTotal = thisMonthReceive.reduce((s, m) => s + (m.total_value || 0), 0)

  const catMap: Record<string, number> = {}
  inventory.forEach(i => {
    const cat = i.category || 'อื่นๆ'
    catMap[cat] = (catMap[cat] || 0) + (i.qty_on_hand * i.unit_cost || 0)
  })
  const cats = Object.entries(catMap).sort((a, b) => b[1] - a[1])
  const maxCatVal = cats[0]?.[1] || 1

  const recent = [...movements].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10)

  return (
    <div style={{ padding: '24px 28px' }}>
      <PageHeader title="แดชบอร์ด" subtitle={`ภาพรวมสต็อค ณ ${now.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}`} />

      <div style={{ display: 'flex', gap: 14, marginBottom: 24, flexWrap: 'wrap' }}>
        <StatCard label="มูลค่าสต็อครวม" value={fmtCurrency(totalStockValue)} sub="คำนวณจาก qty × unit cost" icon="◈" color="#2563EB" />
        <StatCard label="SKU ที่มีสต็อค" value={fmt(totalSKU)} sub={`จาก ${inventory.length} SKU ทั้งหมด`} icon="☰" color="#7C3AED" />
        <StatCard label="สินค้าใกล้หมด" value={fmt(lowStock.length)} sub="qty ≤ reorder point (300)" icon="⚠" color="#D97706" />
        <StatCard label="ยอดสั่งซื้อเดือนนี้" value={fmtCurrency(monthOrderTotal)} sub={`${thisMonthOrders.length} ใบสั่ง`} icon="◳" color="#0891B2" />
        <StatCard label="ต้นทุนรับเข้าเดือนนี้" value={fmtCurrency(monthReceiveTotal)} sub={`${thisMonthReceive.length} รายการรับ`} icon="↓" color="#16A34A" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Stock by category */}
        <div style={{ background: 'white', borderRadius: 10, border: '1px solid #E2E8F0', padding: '18px 20px' }}>
          <p style={{ margin: '0 0 16px', fontWeight: 700, fontSize: 14, color: '#0F172A' }}>มูลค่าสต็อค แยกตามหมวดสินค้า</p>
          {cats.length === 0 ? (
            <p style={{ color: '#94A3B8', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>ยังไม่มีข้อมูลสต็อค</p>
          ) : cats.map(([cat, val]) => (
            <div key={cat} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 12, color: '#334155', fontWeight: 500 }}>{cat}</span>
                <span style={{ fontSize: 12, color: '#64748B', fontFamily: 'monospace' }}>{fmtCurrency(val)}</span>
              </div>
              <div style={{ height: 6, background: '#F1F5F9', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${(val / maxCatVal) * 100}%`, background: CAT_COLORS[cat] || '#94A3B8', borderRadius: 3, transition: 'width 0.5s ease' }} />
              </div>
            </div>
          ))}
        </div>

        {/* Low stock */}
        <div style={{ background: 'white', borderRadius: 10, border: '1px solid #E2E8F0', padding: '18px 20px' }}>
          <p style={{ margin: '0 0 16px', fontWeight: 700, fontSize: 14, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 8 }}>
            สินค้าใกล้หมด
            {lowStock.length > 0 && <Badge color="red">{lowStock.length}</Badge>}
          </p>
          {lowStock.length === 0 ? (
            <p style={{ color: '#94A3B8', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>✓ สินค้าทุกรายการยังเพียงพอ</p>
          ) : (
            <div style={{ overflowY: 'auto', maxHeight: 280 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <th style={{ textAlign: 'left', padding: '6px 8px', color: '#64748B', fontWeight: 600 }}>สินค้า</th>
                    <th style={{ textAlign: 'right', padding: '6px 8px', color: '#64748B', fontWeight: 600 }}>คงเหลือ</th>
                    <th style={{ textAlign: 'right', padding: '6px 8px', color: '#64748B', fontWeight: 600 }}>Reorder</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStock.slice(0, 15).map((item, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #F8FAFC' }}>
                      <td style={{ padding: '6px 8px', color: '#1E293B' }}>{item.sku_name}</td>
                      <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'monospace', color: item.qty_on_hand === 0 ? '#DC2626' : '#D97706', fontWeight: 600 }}>{fmt(item.qty_on_hand)}</td>
                      <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'monospace', color: '#94A3B8' }}>{fmt(item.reorder_point || 300)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Recent movements */}
      <div style={{ background: 'white', borderRadius: 10, border: '1px solid #E2E8F0', padding: '18px 20px' }}>
        <p style={{ margin: '0 0 14px', fontWeight: 700, fontSize: 14, color: '#0F172A' }}>ความเคลื่อนไหวล่าสุด</p>
        {recent.length === 0 ? (
          <p style={{ color: '#94A3B8', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>ยังไม่มีรายการ</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                {['วันที่','ประเภท','สินค้า','เข้า','ออก','มูลค่า','หมายเหตุ'].map((h, i) => (
                  <th key={i} style={{ textAlign: i > 2 ? 'right' : 'left', padding: '6px 10px', color: '#64748B', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map((m, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #F8FAFC' }}>
                  <td style={{ padding: '7px 10px', color: '#64748B', fontFamily: 'monospace', fontSize: 11 }}>{fmtDate(m.date)}</td>
                  <td style={{ padding: '7px 10px' }}><MovTypeBadge type={m.movement_type} /></td>
                  <td style={{ padding: '7px 10px', color: '#1E293B' }}>{m.sku_name}</td>
                  <td style={{ padding: '7px 10px', textAlign: 'right', color: '#16A34A', fontFamily: 'monospace', fontWeight: m.qty_in ? 600 : 400 }}>{m.qty_in ? '+' + fmt(m.qty_in) : '—'}</td>
                  <td style={{ padding: '7px 10px', textAlign: 'right', color: '#DC2626', fontFamily: 'monospace', fontWeight: m.qty_out ? 600 : 400 }}>{m.qty_out ? '-' + fmt(m.qty_out) : '—'}</td>
                  <td style={{ padding: '7px 10px', textAlign: 'right', fontFamily: 'monospace' }}>{fmtCurrency(m.total_value)}</td>
                  <td style={{ padding: '7px 10px', color: '#94A3B8', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.note || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
