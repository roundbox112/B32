'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import type { Product } from '@/types'

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchProducts()
  }, [])

  async function fetchProducts() {
    const { data } = await supabase.from('products').select('*').order('sku')
    if (data) setProducts(data)
    setLoading(false)
  }

  async function updateProduct(product: Partial<Product> & { id: string }) {
    await supabase.from('products').update(product).eq('id', product.id)
    await fetchProducts()
  }

  async function addProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>) {
    const { data } = await supabase.from('products').insert(product).select().single()
    if (data) {
      await supabase.from('inventory').insert({
        product_id: data.id,
        sku: data.sku,
        qty_on_hand: 0,
        unit_cost: data.cost1 || 0,
        reorder_point: 300,
      })
    }
    await fetchProducts()
  }

  return { products, loading, updateProduct, addProduct, refetch: fetchProducts }
}
