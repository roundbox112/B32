'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import type { InventoryItem, MovementType } from '@/types'

export function useInventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchInventory()
    const channel = supabase
      .channel('inventory_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory' }, fetchInventory)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  async function fetchInventory() {
    const { data } = await supabase
      .from('inventory')
      .select('*, products(sku_name, category, supplier, inner_diameter_mm, length_mm)')
      .order('sku')
    if (data) {
      setInventory(data.map((row: any) => ({
        ...row,
        sku_name: row.products?.sku_name ?? row.sku,
        category: row.products?.category ?? '',
        supplier: row.products?.supplier ?? '',
        inner_diameter_mm: row.products?.inner_diameter_mm ?? null,
        length_mm: row.products?.length_mm ?? null,
      })))
    }
    setLoading(false)
  }

  async function addMovement(
    item: InventoryItem,
    type: MovementType,
    qty: number,
    unitCost: number,
    note: string,
    reference: string
  ) {
    const isIn = ['receive', 'return', 'adjust'].includes(type)
    let newQty = item.qty_on_hand
    if (type === 'receive' || type === 'return') newQty += qty
    else if (type === 'sale' || type === 'damage') newQty = Math.max(0, newQty - qty)
    else if (type === 'adjust') newQty = qty

    await supabase.from('stock_movements').insert({
      sku: item.sku,
      sku_name: item.sku_name,
      category: item.category,
      product_id: item.product_id,
      movement_type: type,
      qty_in: isIn && type !== 'adjust' ? qty : type === 'adjust' ? 0 : 0,
      qty_out: !isIn ? qty : 0,
      unit_cost: unitCost,
      total_value: qty * unitCost,
      note,
      reference,
      date: new Date().toISOString(),
    })

    await supabase.from('inventory')
      .update({ qty_on_hand: newQty, unit_cost: unitCost, updated_at: new Date().toISOString() })
      .eq('sku', item.sku)

    await fetchInventory()
  }

  return { inventory, loading, addMovement, refetch: fetchInventory }
}
