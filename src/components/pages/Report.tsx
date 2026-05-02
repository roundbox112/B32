'use client'
import { useState } from 'react'
import { StatCard, Badge, SelectInput, Btn, PageHeader } from '@/components/ui'
import { fmt, fmtCurrency, fmtDate } from '@/lib/utils'
import type { StockMovement, FactoryOrder } from '@/types'

export default function Report({ movements, orders }: { movements: StockMovement[]; orders: FactoryOrder[] }) {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)

  const years: number[] = []
  for (let y = now.getFullYear(); y >= now.getFullYear() - 3; y--) years.push(y)
  const monthNames = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.']

  const prefix = `${year}-${String(month).padStart(2, '0')}`

  const monthOrders = orders.filter(o => o.order_date?.startsWith(prefix))
  const monthReceive = movements.filter(m => m.movement_type === 'receive' && m.date?.startsWith(prefix))
  const monthSale = movements.filter(m => m.movement_type === 'sale' && m.date?.startsWith(prefix))
  const pendingOrders = monthOrders.filter(o => o.status === 'ordered' || o.status === 'partial')

  const totalOrdered = monthOrders.reduce((s, o) => s + (o.total_cost || 0), 0)
  const totalReceived = monthReceive.reduce((s, m) => s + (m.total_value || 0), 0)
  const totalPending = pendingOrders.reduce((s, o) => s + (o.total_cost || 0), 0)
  const totalSaleValue = monthSale.reduce((s, m) => s + (m.total_value || 0), 0)

  const supplierMap: Record<string, number> = {}
  monthOrders.forEach(o => { supplierMap[o.supplier] = (supplierMap[o.supplier] || 0) + (o.total_cost || 0) })

  const catMap: Record<string, number> = {}
  monthReceive.forEach(m => { const cat = m.category || 'อื่นๆ'; catMap[cat] = (catMap[cat] || 0) + (m.total_value || 0) })

  const statusColors: Record<string, any> = { draft: 'gray', ordered: 'blue', partial: 'yellow', received: 'green', cancelled: 'red' }
  const statusLabels: Record<string, string> = { draft: 'Draft', ordered: 'สั่งแล้ว', partial: 'รับบางส่วน', received: 'รับครบ', cancelled: 'ยกเลิก' }

  function exportCSV() {
    const rows = [
      ['วันที่','ประเภท','SKU','ชื่อสินค้า','เข้า','ออก','Unit Cost','มูลค่า','อ้างอิง','หมายเหตุ'],
      ...movements.filter(m => m.date?.startsWith(prefix)).map(m => [
        m.date?.slice(0, 10), m.movement_type, m.sku, m.sku_name,
        m.qty_in || 0, m.qty_out || 0, m.unit_cost || 0, m.total_value || 0, m.reference || '', m.note || ''
      ])
    ]
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `roundbox-report-${prefix}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div style={{ padding: '24px 28px' }}>
      <PageHeader title="รายงานต้นทุนรายเดือน"
        actions={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <SelectInput value={month} onChange={v => setMonth(parseInt(v))} options={monthNames.map((n, i) => ({ value: i + 1, label: n }))} />
            <SelectInput value={year} onChange={v => setYear(parseInt(v))} options={years.map(y => ({ value: y, label: String(y) }))} />
            <Btn variant="secondary" onClick={exportCSV}>⬇ Export CSV</Btn>
          </div>
        }
      />

      <div style={{ display: 'flex', gap: 14, marginBottom: 24, flexWrap: 'wrap' }}>
        <StatCard label="ยอดสั่งซื้อรวม" value={fmtCurrency(totalOrdered)} sub={`${monthOrders.length} ใบสั่ง`} icon="◳" color="#2563EB" />
        <StatCard label="รับเข้า Stock จริง" value={fmtCurrency(totalReceived)} sub={`${monthReceive.length} รายการ`} icon="↓" color="#16A34A" />
        <StatCard label="ยอดค้างรับ" value={fmtCurrency(totalPending)} sub={`${pendingOrders.length} ใบสั่งค้าง`} icon="⏳" color="#D97706" />
        <StatCard label="ต้นทุนขายออก" value={fmtCurrency(totalSaleValue)} sub={`${monthSale.length} รายการ`} icon="↑" color="#DC2626" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div style={{ background: 'white', borderRadius: 10, border: '1px solid #E2E8F0', padding: '18px 20px' }}>
          <p style={{ margin: '0 0 14px', fontWeight: 700, fontSize: 14 }}>ยอดสั่งซื้อ แยก Supplier</p>
          {Object.keys(supplierMap).length === 0 ? (
            <p style={{ color: '#94A3B8', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>ไม่มีข้อมูลเดือนนี้</p>
          ) : Object.entries(supplierMap).sort((a, b) => b[1] - a[1]).map(([sup, val]) => (
            <div key={sup} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F8FAFC', fontSize: 13 }}>
              <span style={{ color: '#334155', fontWeight: 500 }}>{sup}</span>
              <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#0F172A' }}>{fmtCurrency(val)}</span>
            </div>
          ))}
        </div>
        <div style={{ background: 'white', borderRadius: 10, border: '1px solid #E2E8F0', padding: '18px 20px' }}>
          <p style={{ margin: '0 0 14px', fontWeight: 700, fontSize: 14 }}>ต้นทุนรับเข้า แยกหมวดสินค้า</p>
          {Object.keys(catMap).length === 0 ? (
            <p style={{ color: '#94A3B8', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>ไม่มีรายการรับเข้าเดือนนี้</p>
          ) : Object.entries(catMap).sort((a, b) => b[1] - a[1]).map(([cat, val]) => (
            <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F8FAFC', fontSize: 13 }}>
              <span style={{ color: '#334155', fontWeight: 500 }}>{cat}</span>
              <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#0F172A' }}>{fmtCurrency(val)}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: 10, border: '1px solid #E2E8F0', padding: '18px 20px' }}>
        <p style={{ margin: '0 0 14px', fontWeight: 700, fontSize: 14 }}>ใบสั่งซื้อเดือนนี้ ({monthOrders.length} รายการ)</p>
        {monthOrders.length === 0 ? (
          <p style={{ color: '#94A3B8', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>ยังไม่มีใบสั่งเดือนนี้</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                {['เลขที่ PO','Supplier','วันที่','รายการ','ต้นทุนรวม','สถานะ'].map((h, i) => (
                  <th key={i} style={{ padding: '8px 12px', textAlign: i > 2 ? 'right' : 'left', fontSize: 11, fontWeight: 600, color: '#475569' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthOrders.map((o, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #F1F5F9', background: i % 2 === 0 ? 'white' : '#FAFBFC' }}>
                  <td style={{ padding: '8px 12px', fontFamily: 'monospace', fontWeight: 600, color: '#1D4ED8', fontSize: 12 }}>{o.order_no}</td>
                  <td style={{ padding: '8px 12px' }}>{o.supplier}</td>
                  <td style={{ padding: '8px 12px', fontFamily: 'monospace', fontSize: 12, color: '#475569' }}>{fmtDate(o.order_date)}</td>
                  <td style={{ padding: '8px 12px', textAlign: 'right', color: '#64748B' }}>{o.items?.length || 0}</td>
                  <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>{fmtCurrency(o.total_cost)}</td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>
                    <Badge color={statusColors[o.status] || 'gray'}>{statusLabels[o.status] || o.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
