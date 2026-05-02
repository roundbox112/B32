'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import type { Supplier } from '@/types'

export function useSuppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchSuppliers()
  }, [])

  async function fetchSuppliers() {
    const { data } = await supabase.from('suppliers').select('*').order('name')
    if (data) setSuppliers(data)
    setLoading(false)
  }

  async function addSupplier(supplier: Omit<Supplier, 'id' | 'created_at'>) {
    await supabase.from('suppliers').insert(supplier)
    await fetchSuppliers()
  }

  async function updateSupplier(supplier: Supplier) {
    await supabase.from('suppliers').update(supplier).eq('id', supplier.id)
    setSuppliers(prev => prev.map(s => s.id === supplier.id ? supplier : s))
  }

  async function deleteSupplier(id: string) {
    await supabase.from('suppliers').delete().eq('id', id)
    setSuppliers(prev => prev.filter(s => s.id !== id))
  }

  return { suppliers, loading, addSupplier, updateSupplier, deleteSupplier, refetch: fetchSuppliers }
}
