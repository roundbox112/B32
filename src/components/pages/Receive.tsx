'use client'
import { useState, useEffect } from 'react'
import { Badge, Btn, Input, PageHeader } from '@/components/ui'
import { fmt, fmtCurrency, fmtDate } from '@/lib/utils'
import type { FactoryOrder } from '@/types'

export default function Receive({ orders, onReceive, initialOrderId }: {
  orders: FactoryOrder[]
  onReceive: (order: FactoryOrder, items: Array<any>, note: string) => void
  initialOrderId?: string
}) {
  const [selectedOrder, setSelectedOrder] = useState<FactoryOrder | null>(null)
  const [qtys, setQtys] = useState<Record<string, string>>({})
  const [note, setNote] = useState('')

  const pendingOrders = orders.filter(o => o.status === 'ordered' || o.status === 'partial')

  useEffect(() => {
    if (initialOrderId) {
      const order = pendingOrders.find(o => o.id === initialOrderId)
      if (order) selectOrder(order)
    }
  }, [initialOrderId, orders])

  function selectOrder(order: FactoryOrder) {
    setSelectedOrder(order)
    const init: Record<string, string> = {}
    ;(order.items || []).forEach(item => {
      init[item.sku] = String(item.qty_ordered - (item.qty_received || 0))
    })
    setQtys(init); setNote('')
  }

  function handleReceive() {
    if (!selectedOrder) return
    const receivedItems = (selectedOrder.items || []).map(item => ({
      ...item, qty_receiving: parseFloat(qtys[item.sku]) || 0,
    }))
    onReceive(selectedOrder, receivedItems, note)
    setSelectedOrder(null); setQtys({}); setNote('')
  }

  const totalReceiving = selectedOrder
    ? (selectedOrder.items || []).reduce((s, item) => s + ((parseFloat(qtys[item.sku]) || 0) * (item.unit_cost || 0)), 0)
    : 0

  return (
    <div style={{ padding: '24px 28px' }}>
      <PageHeader title="รับสินค้าเข้า Stock" subtitle="เลือก PO ที่ต้องการรับของ แล้วใส่จำนวนที่ได้รับจริง" />

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20, alignItems: 'start' }}>
        {/* PO List */}
        <div style={{ background: 'white', border: '1px solid #E2E8F0', borderRadius: 10, overflow: 'hidden' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #F1F5F9', fontWeight: 700, fontSize: 13, color: '#0F172A' }}>
            ใบสั่งที่รอรับ ({pendingOrders.length})
          </div>
          {pendingOrders.length === 0 ? (
            <div style={{ padding: '24px 16px', textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>ไม่มีใบสั่งที่รอรับของ</div>
          ) : pendingOrders.map(order => (
            <div key={order.id} onClick={() => selectOrder(order)}
              style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid #F8FAFC', background: selectedOrder?.id === order.id ? '#EFF6FF' : 'white', borderLeft: selectedOrder?.id === order.id ? '3px solid #2563EB' : '3px solid transparent', transition: 'background 0.1s' }}
              onMouseEnter={e => { if (selectedOrder?.id !== order.id) (e.currentTarget as HTMLElement).style.background = '#F8FAFC' }}
              onMouseLeave={e => { if (selectedOrder?.id !== order.id) (e.currentTarget as HTMLElement).style.background = 'white' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                <span style={{ fontWeight: 600, fontSize: 13, color: '#1D4ED8', fontFamily: 'monospace' }}>{order.order_no}</span>
                <Badge color={order.status === 'partial' ? 'yellow' : 'blue'}>{order.status === 'partial' ? 'บางส่วน' : 'รอรับ'}</Badge>
              </div>
              <div style={{ fontSize: 12, color: '#475569' }}>{order.supplier}</div>
              <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{fmtDate(order.order_date)} · {fmtCurrency(order.total_cost)}</div>
            </div>
          ))}
        </div>

        {/* Receive form */}
        {!selectedOrder ? (
          <div style={{ background: 'white', border: '1px solid #E2E8F0', borderRadius: 10, padding: '40px 32px', textAlign: 'center', color: '#94A3B8' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>📥</div>
            <p style={{ fontSize: 14, margin: 0 }}>เลือกใบสั่งทางซ้ายเพื่อเริ่มรับสินค้า</p>
          </div>
        ) : (
          <div style={{ background: 'white', border: '1px solid #E2E8F0', borderRadius: 10, overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontWeight: 700, fontSize: 14, color: '#0F172A' }}>{selectedOrder.order_no}</span>
                <span style={{ fontSize: 13, color: '#64748B', marginLeft: 10 }}>{selectedOrder.supplier}</span>
              </div>
              <span style={{ fontSize: 12, color: '#64748B' }}>วันที่สั่ง: {fmtDate(selectedOrder.order_date)}</span>
            </div>
            <div style={{ padding: '16px 20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                    {['ชื่อสินค้า','ชื่อสั่งโรงงาน','สั่ง','รับแล้ว','คงเหลือ','รับครั้งนี้','มูลค่า'].map((h, i) => (
                      <th key={i} style={{ padding: '8px 12px', textAlign: i > 1 ? 'right' : 'left', fontSize: 11, fontWeight: 600, color: '#475569' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(selectedOrder.items || []).map((item, i) => {
                    const pending = item.qty_ordered - (item.qty_received || 0)
                    const receiving = parseFloat(qtys[item.sku]) || 0
                    return (
                      <tr key={i} style={{ borderBottom: '1px solid #F1F5F9', background: i % 2 === 0 ? 'white' : '#FAFBFC' }}>
                        <td style={{ padding: '9px 12px', fontWeight: 500 }}>{item.sku_name}</td>
                        <td style={{ padding: '9px 12px', fontSize: 12, color: '#475569' }}>{item.order_name}</td>
                        <td style={{ padding: '9px 12px', textAlign: 'right', fontFamily: 'monospace' }}>{fmt(item.qty_ordered)}</td>
                        <td style={{ padding: '9px 12px', textAlign: 'right', fontFamily: 'monospace', color: '#16A34A' }}>{fmt(item.qty_received || 0)}</td>
                        <td style={{ padding: '9px 12px', textAlign: 'right', fontFamily: 'monospace', color: '#D97706', fontWeight: 600 }}>{fmt(pending)}</td>
                        <td style={{ padding: '9px 12px', textAlign: 'right' }}>
                          <input type="number" min={0} max={pending} value={qtys[item.sku] ?? ''}
                            onChange={e => setQtys(q => ({ ...q, [item.sku]: e.target.value }))}
                            style={{ width: 80, height: 30, border: '1px solid #E2E8F0', borderRadius: 5, padding: '0 8px', fontSize: 13, textAlign: 'right', fontFamily: 'monospace', outline: 'none', color: '#0F172A' }} />
                        </td>
                        <td style={{ padding: '9px 12px', textAlign: 'right', fontFamily: 'monospace', fontSize: 12 }}>
                          {fmtCurrency(receiving * (item.unit_cost || 0))}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              <div style={{ marginTop: 16, display: 'flex', gap: 16, alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>หมายเหตุการรับของ</label>
                  <Input value={note} onChange={setNote} placeholder="เช่น รับครบ, ขาด 50 ท่อน..." />
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 12, color: '#64748B', marginBottom: 2 }}>มูลค่าที่รับวันนี้</div>
                  <div style={{ fontSize: 18, fontFamily: 'monospace', fontWeight: 700, color: '#16A34A', marginBottom: 8 }}>{fmtCurrency(totalReceiving)}</div>
                  <Btn variant="success" size="lg" onClick={handleReceive}
                    disabled={Object.values(qtys).every(v => !parseFloat(v))}>
                    ✓ รับเข้า Stock
                  </Btn>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
