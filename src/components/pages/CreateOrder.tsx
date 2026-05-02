'use client'
import { useState, useEffect } from 'react'
import { Btn, SearchInput, SelectInput, Modal, Input, Textarea, Badge, PageHeader } from '@/components/ui'
import { fmt, fmtCurrency, copyToClipboard } from '@/lib/utils'
import type { Product, InventoryItem, FactoryOrder } from '@/types'

interface OrderItem {
  sku: string; sku_name: string; order_name: string; order_name_roundbox: string
  unit_cost: string; qty: string; category: string; supplier: string
}

export default function CreateOrder({ products, inventory, onSave, editingOrder, onClearEdit }: {
  products: Product[]
  inventory: InventoryItem[]
  onSave: (order: any) => void
  editingOrder?: FactoryOrder | null
  onClearEdit?: () => void
}) {
  const [supplier, setSupplier] = useState(editingOrder?.supplier || '')
  const [items, setItems] = useState<OrderItem[]>([])
  const [note, setNote] = useState(editingOrder?.note || '')
  const [orderNote, setOrderNote] = useState('')
  const [showCopy, setShowCopy] = useState(false)
  const [copyText, setCopyText] = useState('')
  const [copied, setCopied] = useState(false)
  const [showPicker, setShowPicker] = useState(false)
  const [pickerSearch, setPickerSearch] = useState('')

  useEffect(() => {
    if (editingOrder) {
      setSupplier(editingOrder.supplier)
      setNote(editingOrder.note || '')
      setItems((editingOrder.items || []).map(i => ({
        sku: i.sku, sku_name: i.sku_name, order_name: i.order_name,
        order_name_roundbox: i.order_name_roundbox || i.sku_name,
        unit_cost: String(i.unit_cost), qty: String(i.qty_ordered),
        category: '', supplier: editingOrder.supplier,
      })))
    }
  }, [editingOrder])

  const suppliers = [...new Set(products.map(p => p.supplier).filter(Boolean))].sort()
  const supplierProducts = products.filter(p => (!supplier || p.supplier === supplier) && p.active !== false)
  const filteredPicker = supplierProducts.filter(p => {
    const q = pickerSearch.toLowerCase()
    return !q || p.sku_name?.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q) ||
      p.order_item_name_ts?.toLowerCase().includes(q) ||
      String(p.inner_diameter_mm || '').includes(q) || String(p.length_mm || '').includes(q)
  })

  function addItem(product: Product) {
    if (items.find(i => i.sku === product.sku)) return
    const invItem = inventory.find(i => i.sku === product.sku)
    setItems(prev => [...prev, {
      sku: product.sku, sku_name: product.sku_name,
      order_name: product.order_item_name_ts || product.sku_name,
      order_name_roundbox: product.order_item_name_roundbox || product.sku_name,
      unit_cost: String(product.cost1 || invItem?.unit_cost || ''),
      qty: '', category: product.category, supplier: product.supplier,
    }])
    setPickerSearch('')
  }

  function removeItem(sku: string) { setItems(prev => prev.filter(i => i.sku !== sku)) }
  function updateItem(sku: string, field: string, value: string) {
    setItems(prev => prev.map(i => i.sku === sku ? { ...i, [field]: value } : i))
  }

  const totalCost = items.reduce((s, i) => s + ((parseFloat(i.qty) || 0) * (parseFloat(i.unit_cost) || 0)), 0)
  const totalItems = items.filter(i => parseFloat(i.qty) > 0).length

  function buildCopyText() {
    const validItems = items.filter(i => parseFloat(i.qty) > 0)
    let text = 'สรุปรายการสั่งแกนกระดาษครับ\n\n'
    validItems.forEach((item, idx) => {
      const name = item.order_name || item.sku_name
      const qty = Number(parseFloat(item.qty)).toLocaleString('th-TH')
      text += `${idx + 1}. ${name} จำนวน ${qty} ท่อน\n`
    })
    text += `\nรวมทั้งหมด ${validItems.length} รายการ`
    if (orderNote) text += `\n\n${orderNote}`
    return text
  }

  function handleOpenCopy() {
    setCopyText(buildCopyText()); setShowCopy(true); setCopied(false)
  }

  async function handleCopy() {
    await copyToClipboard(copyText)
    setCopied(true); setTimeout(() => setCopied(false), 2500)
  }

  function handleSave(status: string) {
    if (!supplier || items.length === 0) return
    onSave({
      id: editingOrder?.id,
      order_no: editingOrder?.order_no,
      supplier, note, total_cost: totalCost, status,
      items: items.map(i => ({
        sku: i.sku, sku_name: i.sku_name, order_name: i.order_name,
        order_name_roundbox: i.order_name_roundbox,
        qty_ordered: parseFloat(i.qty) || 0, qty_received: 0,
        unit_cost: parseFloat(i.unit_cost) || 0,
        total_cost: (parseFloat(i.qty) || 0) * (parseFloat(i.unit_cost) || 0),
      })),
    })
    setSupplier(''); setItems([]); setNote(''); setOrderNote('')
    onClearEdit?.()
  }

  return (
    <div style={{ padding: '24px 28px' }}>
      <PageHeader title={editingOrder ? `คัดลอกใบสั่ง ${editingOrder.order_no}` : 'สร้างใบสั่งโรงงาน'}
        subtitle="เลือก Supplier → เลือกสินค้า → กรอกจำนวน → Copy ข้อความ"
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            {editingOrder && <Btn variant="secondary" onClick={() => { setSupplier(''); setItems([]); setNote(''); onClearEdit?.() }}>ล้าง</Btn>}
            <Btn variant="secondary" onClick={() => handleSave('draft')} disabled={!supplier || items.length === 0}>บันทึก Draft</Btn>
            <Btn variant="primary" onClick={() => handleSave('ordered')} disabled={!supplier || totalItems === 0}>✓ ยืนยันใบสั่ง</Btn>
          </div>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20, alignItems: 'start' }}>
        <div>
          {/* Supplier + Note */}
          <div style={{ background: 'white', border: '1px solid #E2E8F0', borderRadius: 10, padding: '16px 20px', marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Supplier <span style={{ color: '#EF4444' }}>*</span></label>
                <SelectInput value={supplier} onChange={v => { setSupplier(v); setItems([]) }}
                  options={[{ value: '', label: '— เลือก Supplier —' }, ...suppliers.map(s => ({ value: s, label: s }))]}
                  style={{ width: '100%', height: 38, fontSize: 14 }} />
              </div>
              <div style={{ flex: 2, minWidth: 200 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>หมายเหตุใบสั่ง</label>
                <Input value={note} onChange={setNote} placeholder="เช่น ขอส่งรอบพรุ่งนี้" />
              </div>
            </div>
          </div>

          {/* Items */}
          {supplier && (
            <div style={{ background: 'white', border: '1px solid #E2E8F0', borderRadius: 10, padding: '16px 20px', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontWeight: 600, fontSize: 14, color: '#0F172A' }}>รายการสินค้า</span>
                <Btn variant="primary" size="sm" onClick={() => setShowPicker(true)}>+ เพิ่มสินค้า</Btn>
              </div>
              {items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0', color: '#94A3B8', fontSize: 13 }}>
                  <div style={{ fontSize: 24, marginBottom: 8 }}>📦</div>
                  กดปุ่ม &quot;เพิ่มสินค้า&quot; เพื่อเลือกสินค้าที่ต้องการสั่ง
                </div>
              ) : (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 90px 90px 90px 32px', gap: 8, padding: '6px 8px', fontSize: 11, fontWeight: 600, color: '#64748B', borderBottom: '1px solid #F1F5F9', marginBottom: 4 }}>
                    <span>ชื่อภายใน Roundbox</span><span>ชื่อสั่งโรงงาน</span>
                    <span style={{ textAlign: 'right' }}>จำนวน</span><span style={{ textAlign: 'right' }}>ต้นทุน/หน่วย</span><span style={{ textAlign: 'right' }}>รวม</span><span></span>
                  </div>
                  {items.map((item, idx) => (
                    <div key={item.sku} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 90px 90px 90px 32px', gap: 8, padding: '8px 8px', alignItems: 'center', borderBottom: '1px solid #F8FAFC', background: idx % 2 === 0 ? 'white' : '#FAFBFC' }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500, color: '#0F172A' }}>{item.order_name_roundbox}</div>
                        <div style={{ fontSize: 11, color: '#94A3B8' }}>{item.sku}</div>
                      </div>
                      <div style={{ fontSize: 12, color: '#475569' }}>{item.order_name}</div>
                      <input type="number" min={0} value={item.qty} onChange={e => updateItem(item.sku, 'qty', e.target.value)} placeholder="0"
                        style={{ width: '100%', height: 32, border: '1px solid #E2E8F0', borderRadius: 5, padding: '0 8px', fontSize: 13, textAlign: 'right', fontFamily: "'IBM Plex Mono', monospace", outline: 'none', color: '#0F172A' }} />
                      <input type="number" min={0} step="0.01" value={item.unit_cost} onChange={e => updateItem(item.sku, 'unit_cost', e.target.value)}
                        style={{ width: '100%', height: 32, border: '1px solid #E2E8F0', borderRadius: 5, padding: '0 8px', fontSize: 13, textAlign: 'right', fontFamily: "'IBM Plex Mono', monospace", outline: 'none', color: '#0F172A' }} />
                      <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                        {fmtCurrency((parseFloat(item.qty) || 0) * (parseFloat(item.unit_cost) || 0))}
                      </div>
                      <button onClick={() => removeItem(item.sku)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#CBD5E1', fontSize: 14, padding: 0, lineHeight: 1 }}>✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Summary panel */}
        <div style={{ position: 'sticky', top: 20 }}>
          <div style={{ background: 'white', border: '1px solid #E2E8F0', borderRadius: 10, padding: '18px 20px', marginBottom: 16 }}>
            <p style={{ margin: '0 0 14px', fontWeight: 700, fontSize: 14, color: '#0F172A' }}>สรุปใบสั่ง</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: '#64748B' }}>Supplier</span><span style={{ fontWeight: 600 }}>{supplier || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: '#64748B' }}>จำนวน SKU</span><span style={{ fontWeight: 600 }}>{totalItems} รายการ</span>
              </div>
              <div style={{ borderTop: '1px dashed #E2E8F0', margin: '4px 0' }}></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span style={{ color: '#0F172A', fontWeight: 600 }}>ต้นทุนรวม</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#2563EB', fontSize: 17 }}>{fmtCurrency(totalCost)}</span>
              </div>
            </div>
          </div>
          <div style={{ background: 'white', border: '1px solid #E2E8F0', borderRadius: 10, padding: '18px 20px', marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 8 }}>ข้อความท้ายที่ส่งโรงงาน</label>
            <Textarea value={orderNote} onChange={setOrderNote} rows={3} placeholder="เช่น รบกวนยืนยันราคาและวันจัดส่งด้วยครับ" />
          </div>
          <Btn variant="primary" size="lg" onClick={handleOpenCopy} disabled={totalItems === 0} style={{ width: '100%', justifyContent: 'center', fontSize: 14 }}>
            📋 Copy ข้อความสั่งโรงงาน
          </Btn>
        </div>
      </div>

      {/* Product Picker Modal */}
      <Modal open={showPicker} onClose={() => setShowPicker(false)} title={`เลือกสินค้า — ${supplier}`} width={640}>
        <SearchInput value={pickerSearch} onChange={setPickerSearch} placeholder="ค้นหาชื่อ, SKU, ขนาด..." />
        <div style={{ marginTop: 12, maxHeight: 420, overflowY: 'auto' }}>
          {filteredPicker.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#94A3B8', padding: '24px 0', fontSize: 13 }}>ไม่พบสินค้า</p>
          ) : filteredPicker.map(p => {
            const added = items.find(i => i.sku === p.sku)
            return (
              <div key={p.sku}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 12px', borderRadius: 6, background: added ? '#EFF6FF' : 'white', marginBottom: 4, border: '1px solid ' + (added ? '#BFDBFE' : '#F1F5F9'), cursor: added ? 'default' : 'pointer', transition: 'background 0.1s' }}
                onMouseEnter={e => { if (!added) (e.currentTarget as HTMLElement).style.background = '#F8FAFC' }}
                onMouseLeave={e => { if (!added) (e.currentTarget as HTMLElement).style.background = 'white' }}
                onClick={() => !added && addItem(p)}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#0F172A' }}>{p.sku_name}</div>
                  <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>
                    {p.order_item_name_ts && `TS: ${p.order_item_name_ts}`}
                    {p.inner_diameter_mm && ` · ${p.inner_diameter_mm}mm`}
                    {p.length_mm && ` × ${p.length_mm}mm`}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 12, fontFamily: 'monospace', fontWeight: 600, color: '#1E293B' }}>{fmtCurrency(p.cost1)}</div>
                  {(p.cost1_moq || 0) > 1 && <div style={{ fontSize: 10, color: '#94A3B8' }}>MOQ {fmt(p.cost1_moq)}</div>}
                </div>
                <div style={{ width: 60, textAlign: 'center' }}>
                  {added ? <Badge color="blue">เพิ่มแล้ว</Badge> : <Btn size="sm" variant="primary">+ เพิ่ม</Btn>}
                </div>
              </div>
            )
          })}
        </div>
      </Modal>

      {/* Copy Modal */}
      <Modal open={showCopy} onClose={() => setShowCopy(false)} title="Copy ข้อความสั่งโรงงาน" width={520}>
        <div>
          <p style={{ margin: '0 0 10px', fontSize: 12, color: '#64748B' }}>แก้ไขข้อความได้ก่อน Copy</p>
          <textarea value={copyText} onChange={e => setCopyText(e.target.value)} rows={12}
            style={{ width: '100%', border: '1px solid #E2E8F0', borderRadius: 8, padding: '12px 14px', fontSize: 13, fontFamily: "'Sarabun', 'IBM Plex Sans Thai', sans-serif", lineHeight: 1.8, outline: 'none', resize: 'vertical', boxSizing: 'border-box', color: '#0F172A', background: '#FAFBFF' }} />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
            <Btn variant="secondary" onClick={() => setCopyText(buildCopyText())}>รีเซ็ต</Btn>
            <Btn variant={copied ? 'success' : 'primary'} size="lg" onClick={handleCopy}>
              {copied ? '✓ Copy แล้ว!' : '📋 Copy to Clipboard'}
            </Btn>
          </div>
        </div>
      </Modal>
    </div>
  )
}
