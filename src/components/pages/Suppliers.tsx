'use client'
import { useState } from 'react'
import { Btn, Modal, FormField, Input, Textarea, PageHeader } from '@/components/ui'
import type { Supplier } from '@/types'

const emptyForm = { name: '', contact: '', phone: '', email: '', line_id: '', wechat_id: '', address: '', note: '', active: true }

function SupplierForm({ val, set }: { val: typeof emptyForm; set: (fn: (f: typeof emptyForm) => typeof emptyForm) => void }) {
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <FormField label="ชื่อ Supplier" required><Input value={val.name} onChange={v => set(f => ({ ...f, name: v }))} placeholder="เช่น TS Paper Tube" /></FormField>
        <FormField label="ชื่อผู้ติดต่อ"><Input value={val.contact} onChange={v => set(f => ({ ...f, contact: v }))} placeholder="ชื่อเจ้าของ / Sales" /></FormField>
        <FormField label="เบอร์โทร"><Input value={val.phone} onChange={v => set(f => ({ ...f, phone: v }))} placeholder="0812345678" /></FormField>
        <FormField label="Email"><Input value={val.email} onChange={v => set(f => ({ ...f, email: v }))} placeholder="supplier@email.com" /></FormField>
        <FormField label="LINE ID"><Input value={val.line_id} onChange={v => set(f => ({ ...f, line_id: v }))} placeholder="@lineID" /></FormField>
        <FormField label="WeChat ID"><Input value={val.wechat_id} onChange={v => set(f => ({ ...f, wechat_id: v }))} placeholder="WeChatID" /></FormField>
      </div>
      <FormField label="ที่อยู่"><Textarea value={val.address} onChange={v => set(f => ({ ...f, address: v }))} rows={2} placeholder="ที่อยู่โรงงาน / บริษัท" /></FormField>
      <FormField label="หมายเหตุ"><Textarea value={val.note} onChange={v => set(f => ({ ...f, note: v }))} rows={2} placeholder="เช่น Lead time 3 วัน, ชำระ 30 วัน" /></FormField>
    </div>
  )
}

export default function Suppliers({ suppliers, onAdd, onUpdate, onDelete }: {
  suppliers: Supplier[]
  onAdd: (s: Omit<Supplier, 'id' | 'created_at'>) => void
  onUpdate: (s: Supplier) => void
  onDelete: (id: string) => void
}) {
  const [showAdd, setShowAdd] = useState(false)
  const [editItem, setEditItem] = useState<Supplier | null>(null)
  const [showEdit, setShowEdit] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Supplier | null>(null)
  const [form, setForm] = useState<typeof emptyForm>(emptyForm)

  function openAdd() { setForm(emptyForm); setShowAdd(true) }
  function openEdit(s: Supplier) { setEditItem(s); setForm({ name: s.name, contact: s.contact || '', phone: s.phone || '', email: s.email || '', line_id: s.line_id || '', wechat_id: s.wechat_id || '', address: s.address || '', note: s.note || '', active: s.active }); setShowEdit(true) }

  return (
    <div style={{ padding: '24px 28px' }}>
      <PageHeader title="จัดการ Supplier / โรงงาน" subtitle={`${suppliers.length} Supplier`}
        actions={<Btn variant="primary" onClick={openAdd}>+ เพิ่ม Supplier ใหม่</Btn>}
      />

      {suppliers.length === 0 ? (
        <div style={{ background: 'white', borderRadius: 10, border: '1px solid #E2E8F0', padding: '48px 32px', textAlign: 'center', color: '#94A3B8' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🏭</div>
          <p style={{ fontSize: 14, margin: '0 0 16px' }}>ยังไม่มี Supplier — กดปุ่มด้านบนเพื่อเพิ่ม</p>
          <Btn variant="primary" onClick={openAdd}>+ เพิ่ม Supplier แรก</Btn>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
          {suppliers.map(s => (
            <div key={s.id}
              style={{ background: 'white', borderRadius: 10, border: '1px solid #E2E8F0', padding: '18px 20px', opacity: s.active === false ? 0.6 : 1, transition: 'box-shadow 0.15s' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 12px rgba(0,0,0,0.07)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.boxShadow = 'none'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: '#0F172A' }}>{s.name}</div>
                  {s.contact && <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{s.contact}</div>}
                </div>
                <button onClick={() => onUpdate({ ...s, active: !s.active })}
                  style={{ border: 'none', borderRadius: 4, padding: '3px 8px', fontSize: 11, fontWeight: 600, cursor: 'pointer', background: s.active !== false ? '#DCFCE7' : '#FEE2E2', color: s.active !== false ? '#16A34A' : '#DC2626', flexShrink: 0 }}>
                  {s.active !== false ? 'Active' : 'Inactive'}
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
                {[
                  { label: 'โทร', value: s.phone, color: '#334155' },
                  { label: 'Email', value: s.email, color: '#334155' },
                  { label: 'LINE', value: s.line_id, color: '#06B6D4' },
                  { label: 'WeChat', value: s.wechat_id, color: '#16A34A' },
                ].filter(row => row.value).map(row => (
                  <div key={row.label} style={{ display: 'flex', gap: 8, fontSize: 13 }}>
                    <span style={{ color: '#94A3B8', width: 60, flexShrink: 0 }}>{row.label}</span>
                    <span style={{ color: row.color, fontWeight: row.label === 'LINE' || row.label === 'WeChat' ? 500 : 400 }}>{row.value}</span>
                  </div>
                ))}
                {s.address && (
                  <div style={{ display: 'flex', gap: 8, fontSize: 12 }}>
                    <span style={{ color: '#94A3B8', width: 60, flexShrink: 0 }}>ที่อยู่</span>
                    <span style={{ color: '#64748B', lineHeight: 1.5 }}>{s.address}</span>
                  </div>
                )}
                {s.note && (
                  <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 5, padding: '6px 10px', fontSize: 12, color: '#92400E', marginTop: 2 }}>{s.note}</div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 6, borderTop: '1px solid #F1F5F9', paddingTop: 12 }}>
                <Btn size="sm" variant="ghost" onClick={() => openEdit(s)} style={{ flex: 1, justifyContent: 'center' }}>แก้ไข</Btn>
                <Btn size="sm" variant="secondary" onClick={() => setShowDeleteConfirm(s)} style={{ color: '#DC2626', borderColor: '#FECACA' }}>ลบ</Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="เพิ่ม Supplier ใหม่" width={560}>
        <SupplierForm val={form} set={setForm as any} />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
          <Btn variant="secondary" onClick={() => setShowAdd(false)}>ยกเลิก</Btn>
          <Btn variant="primary" onClick={() => { if (form.name) { onAdd(form); setShowAdd(false) } }} disabled={!form.name}>บันทึก</Btn>
        </div>
      </Modal>

      <Modal open={showEdit} onClose={() => { setShowEdit(false); setEditItem(null) }} title={`แก้ไข: ${editItem?.name}`} width={560}>
        <SupplierForm val={form} set={setForm as any} />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
          <Btn variant="secondary" onClick={() => { setShowEdit(false); setEditItem(null) }}>ยกเลิก</Btn>
          <Btn variant="primary" onClick={() => { if (form.name && editItem) { onUpdate({ ...editItem, ...form }); setShowEdit(false); setEditItem(null) } }} disabled={!form.name}>บันทึก</Btn>
        </div>
      </Modal>

      <Modal open={!!showDeleteConfirm} onClose={() => setShowDeleteConfirm(null)} title="ยืนยันการลบ" width={380}>
        {showDeleteConfirm && (
          <div>
            <p style={{ fontSize: 14, color: '#334155', margin: '0 0 16px' }}>ต้องการลบ <strong>{showDeleteConfirm.name}</strong> ออกจากระบบใช่ไหม?</p>
            <p style={{ fontSize: 12, color: '#94A3B8', margin: '0 0 20px' }}>การลบจะไม่กระทบ PO หรือ Stock ที่มีอยู่</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Btn variant="secondary" onClick={() => setShowDeleteConfirm(null)}>ยกเลิก</Btn>
              <Btn variant="danger" onClick={() => { onDelete(showDeleteConfirm.id); setShowDeleteConfirm(null) }}>ลบ Supplier</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
