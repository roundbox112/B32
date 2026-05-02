'use client'
import { useState } from 'react'
import { Table, Badge, Btn, SearchInput, SelectInput, Modal, FormField, Input, PageHeader } from '@/components/ui'
import { fmt, fmtCurrency } from '@/lib/utils'
import type { Product, Supplier } from '@/types'

function catColor(cat: string): 'blue' | 'purple' | 'green' | 'yellow' | 'orange' | 'gray' {
  const m: Record<string, any> = { 'Paper Tube': 'blue', 'Plastic Lid': 'purple', 'Poster Tube': 'blue', 'Paper Straws': 'green', 'Rolling Pin': 'yellow', 'Rolling Pin Tube': 'orange' }
  return m[cat] || 'gray'
}

export default function Products({ products, suppliers: supplierList, onUpdate, onAdd }: {
  products: Product[]; suppliers: Supplier[]; onUpdate: (p: Partial<Product> & { id: string }) => void; onAdd: (p: any) => void
}) {
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [filterSupplier, setFilterSupplier] = useState('')
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const [showEdit, setShowEdit] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [newProduct, setNewProduct] = useState({
    sku_name: '', sku: '', category: '', supplier: '',
    order_item_name_ts: '', order_item_name_roundbox: '',
    inner_diameter_mm: '', length_mm: '', thickness_mm: '2', weight_g: '',
    cost1: '', cost1_moq: '1', for_sale: true, active: true,
  })

  const categories = [...new Set(products.map(p => p.category).filter(Boolean))].sort()
  const suppliers = supplierList?.length
    ? supplierList.map(s => s.name).filter(Boolean).sort()
    : [...new Set(products.map(p => p.supplier).filter(Boolean))].sort()

  const filtered = products.filter(p => {
    const q = search.toLowerCase()
    return (!q || p.sku_name?.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q) || p.order_item_name_ts?.toLowerCase().includes(q)) &&
      (!filterCat || p.category === filterCat) &&
      (!filterSupplier || p.supplier === filterSupplier)
  })

  const cols = [
    { header: 'SKU', key: 'sku', render: (v: string) => <code style={{ fontSize: 11, background: '#F1F5F9', padding: '2px 5px', borderRadius: 3, color: '#475569' }}>{v}</code> },
    { header: 'ชื่อสินค้า', key: 'sku_name', render: (v: string, row: Product) => (
      <div>
        <div style={{ fontWeight: 500, color: '#0F172A' }}>{v}</div>
        {row.order_item_name_ts && <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>TS: {row.order_item_name_ts}</div>}
      </div>
    )},
    { header: 'หมวด', key: 'category', render: (v: string) => <Badge color={catColor(v)}>{v || '—'}</Badge> },
    { header: 'Supplier', key: 'supplier', render: (v: string) => <span style={{ fontSize: 12, color: '#475569' }}>{v || '—'}</span> },
    { header: 'ID (mm)', key: 'inner_diameter_mm', render: (v: number) => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{v ? `${v}mm` : '—'}</span>, align: 'right' as const },
    { header: 'ยาว (mm)', key: 'length_mm', render: (v: number) => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{v ? `${v}mm` : '—'}</span>, align: 'right' as const },
    { header: 'ต้นทุน', key: 'cost1', render: (v: number, row: Product) => (
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1E293B' }}>{v ? fmtCurrency(v) : '—'}</div>
        {(row.cost1_moq || 0) > 1 && <div style={{ fontSize: 10, color: '#94A3B8' }}>MOQ {fmt(row.cost1_moq)}</div>}
      </div>
    ), align: 'right' as const },
    { header: 'สถานะ', key: 'active', render: (v: boolean, row: Product) => (
      <button onClick={e => { e.stopPropagation(); onUpdate({ ...row, active: !row.active }) }}
        style={{ border: 'none', borderRadius: 4, padding: '3px 8px', fontSize: 11, fontWeight: 600, cursor: 'pointer', background: v !== false ? '#DCFCE7' : '#FEE2E2', color: v !== false ? '#16A34A' : '#DC2626' }}>
        {v !== false ? 'Active' : 'Inactive'}
      </button>
    )},
    { header: '', key: '_actions', render: (_: any, row: Product) => (
      <Btn size="sm" variant="ghost" onClick={e => { e.stopPropagation(); setEditProduct({ ...row }); setShowEdit(true) }}>แก้ไข</Btn>
    )},
  ]

  function handleAddSave() {
    if (!newProduct.sku_name || !newProduct.sku) return
    onAdd({
      sku: newProduct.sku, sku_name: newProduct.sku_name,
      category: newProduct.category, supplier: newProduct.supplier,
      order_item_name_ts: newProduct.order_item_name_ts,
      order_item_name_roundbox: newProduct.order_item_name_roundbox,
      inner_diameter_mm: parseFloat(newProduct.inner_diameter_mm) || null,
      length_mm: parseFloat(newProduct.length_mm) || null,
      thickness_mm: parseFloat(newProduct.thickness_mm) || null,
      weight_g: parseFloat(newProduct.weight_g) || null,
      cost1: parseFloat(newProduct.cost1) || null,
      cost1_moq: parseInt(newProduct.cost1_moq) || 1,
      for_sale: newProduct.for_sale, active: newProduct.active,
    })
    setShowAdd(false)
    setNewProduct({ sku_name: '', sku: '', category: '', supplier: '', order_item_name_ts: '', order_item_name_roundbox: '', inner_diameter_mm: '', length_mm: '', thickness_mm: '2', weight_g: '', cost1: '', cost1_moq: '1', for_sale: true, active: true })
  }

  return (
    <div style={{ padding: '24px 28px' }}>
      <PageHeader title="สินค้า (Product Master)" subtitle={`${filtered.length} / ${products.length} รายการ`}
        actions={<Btn variant="primary" onClick={() => setShowAdd(true)}>+ เพิ่มสินค้าใหม่</Btn>}
      />
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <SearchInput value={search} onChange={setSearch} placeholder="ค้นหา SKU, ชื่อ, ชื่อสั่งโรงงาน..." />
        <SelectInput value={filterCat} onChange={setFilterCat} options={[{ value: '', label: 'ทุกหมวด' }, ...categories.map(c => ({ value: c, label: c }))]} />
        <SelectInput value={filterSupplier} onChange={setFilterSupplier} options={[{ value: '', label: 'ทุก Supplier' }, ...suppliers.map(s => ({ value: s, label: s }))]} />
        {(search || filterCat || filterSupplier) && <Btn variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterCat(''); setFilterSupplier('') }}>ล้าง filter</Btn>}
      </div>
      <Table columns={cols} data={filtered} onRowClick={row => { setEditProduct({ ...row }); setShowEdit(true) }} />

      {/* Add Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="เพิ่มสินค้าใหม่" width={580}>
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FormField label="ชื่อสินค้า (sku_name)" required><Input value={newProduct.sku_name} onChange={v => setNewProduct(p => ({ ...p, sku_name: v }))} placeholder="เช่น 2&quot;-35cm" /></FormField>
            <FormField label="รหัสสินค้า (sku)" required><Input value={newProduct.sku} onChange={v => setNewProduct(p => ({ ...p, sku: v }))} placeholder='เช่น 2"35cm' /></FormField>
            <FormField label="ชื่อสั่งโรงงาน (TS)"><Input value={newProduct.order_item_name_ts} onChange={v => setNewProduct(p => ({ ...p, order_item_name_ts: v }))} /></FormField>
            <FormField label="ชื่อภายใน Roundbox"><Input value={newProduct.order_item_name_roundbox} onChange={v => setNewProduct(p => ({ ...p, order_item_name_roundbox: v }))} /></FormField>
            <FormField label="หมวดสินค้า" required>
              <select value={newProduct.category} onChange={e => setNewProduct(p => ({ ...p, category: e.target.value }))}
                style={{ width: '100%', height: 34, border: '1px solid #E2E8F0', borderRadius: 6, padding: '0 10px', fontSize: 13, fontFamily: 'inherit', outline: 'none', color: '#1E293B' }}>
                <option value="">— เลือกหมวด —</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField label="Supplier" required>
              <select value={newProduct.supplier} onChange={e => setNewProduct(p => ({ ...p, supplier: e.target.value }))}
                style={{ width: '100%', height: 34, border: '1px solid #E2E8F0', borderRadius: 6, padding: '0 10px', fontSize: 13, fontFamily: 'inherit', outline: 'none', color: '#1E293B' }}>
                <option value="">— เลือก Supplier —</option>
                {suppliers.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormField>
            <FormField label="ต้นทุนต่อหน่วย (฿)"><Input type="number" step="0.01" value={newProduct.cost1} onChange={v => setNewProduct(p => ({ ...p, cost1: v }))} placeholder="0.00" /></FormField>
            <FormField label="MOQ"><Input type="number" value={newProduct.cost1_moq} onChange={v => setNewProduct(p => ({ ...p, cost1_moq: v }))} placeholder="1" /></FormField>
            <FormField label="Inner Diameter (mm)"><Input type="number" value={newProduct.inner_diameter_mm} onChange={v => setNewProduct(p => ({ ...p, inner_diameter_mm: v }))} placeholder="38.1, 50.8, 63..." /></FormField>
            <FormField label="ความยาว (mm)"><Input type="number" value={newProduct.length_mm} onChange={v => setNewProduct(p => ({ ...p, length_mm: v }))} placeholder="350, 1350..." /></FormField>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
            <Btn variant="secondary" onClick={() => setShowAdd(false)}>ยกเลิก</Btn>
            <Btn variant="primary" onClick={handleAddSave} disabled={!newProduct.sku_name || !newProduct.sku}>บันทึกสินค้าใหม่</Btn>
          </div>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal open={showEdit} onClose={() => { setShowEdit(false); setEditProduct(null) }} title={`แก้ไข: ${editProduct?.sku_name}`} width={560}>
        {editProduct && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FormField label="SKU Name"><Input value={editProduct.sku_name || ''} onChange={v => setEditProduct(p => p ? ({ ...p, sku_name: v }) : null)} /></FormField>
              <FormField label="SKU Code"><Input value={editProduct.sku || ''} onChange={v => setEditProduct(p => p ? ({ ...p, sku: v }) : null)} /></FormField>
              <FormField label="ชื่อสั่งโรงงาน (TS)"><Input value={editProduct.order_item_name_ts || ''} onChange={v => setEditProduct(p => p ? ({ ...p, order_item_name_ts: v }) : null)} /></FormField>
              <FormField label="ชื่อภายใน Roundbox"><Input value={editProduct.order_item_name_roundbox || ''} onChange={v => setEditProduct(p => p ? ({ ...p, order_item_name_roundbox: v }) : null)} /></FormField>
              <FormField label="Category">
                <SelectInput value={editProduct.category || ''} onChange={v => setEditProduct(p => p ? ({ ...p, category: v }) : null)} options={categories.map(c => ({ value: c, label: c }))} style={{ width: '100%' }} />
              </FormField>
              <FormField label="Supplier">
                <SelectInput value={editProduct.supplier || ''} onChange={v => setEditProduct(p => p ? ({ ...p, supplier: v }) : null)} options={[{ value: '', label: '— เลือก —' }, ...suppliers.map(s => ({ value: s, label: s }))]} style={{ width: '100%' }} />
              </FormField>
              <FormField label="ต้นทุน (cost1)"><Input type="number" step="0.01" value={editProduct.cost1 ?? ''} onChange={v => setEditProduct(p => p ? ({ ...p, cost1: parseFloat(v) || null }) : null)} /></FormField>
              <FormField label="MOQ"><Input type="number" value={editProduct.cost1_moq || ''} onChange={v => setEditProduct(p => p ? ({ ...p, cost1_moq: parseInt(v) || 1 }) : null)} /></FormField>
              <FormField label="Inner Diameter (mm)"><Input type="number" value={editProduct.inner_diameter_mm ?? ''} onChange={v => setEditProduct(p => p ? ({ ...p, inner_diameter_mm: parseFloat(v) || null }) : null)} /></FormField>
              <FormField label="ความยาว (mm)"><Input type="number" value={editProduct.length_mm ?? ''} onChange={v => setEditProduct(p => p ? ({ ...p, length_mm: parseFloat(v) || null }) : null)} /></FormField>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
              <Btn variant="secondary" onClick={() => { setShowEdit(false); setEditProduct(null) }}>ยกเลิก</Btn>
              <Btn variant="primary" onClick={() => { onUpdate(editProduct); setShowEdit(false); setEditProduct(null) }}>บันทึก</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
