'use client'
import { useSuppliers } from '@/hooks/useSuppliers'
import Suppliers from '@/components/pages/Suppliers'

export default function SuppliersPage() {
  const { suppliers, addSupplier, updateSupplier, deleteSupplier } = useSuppliers()
  return <Suppliers suppliers={suppliers} onAdd={addSupplier} onUpdate={updateSupplier} onDelete={deleteSupplier} />
}
