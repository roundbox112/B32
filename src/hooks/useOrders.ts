'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import type { FactoryOrder, FactoryOrderItem } from '@/types'
import { generateOrderNo } from '@/lib/utils'

export function useOrders() {
  const [orders, setOrders] = useState<FactoryOrder[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchOrders()
  }, [])

  async function fetchOrders() {
    const { data: orderData } = await supabase
      .from('factory_orders')
      .select('*')
      .order('order_date', { ascending: false })
    if (!orderData) { setLoading(false); return }

    const { data: itemData } = await supabase
      .from('factory_order_items')
      .select('*')

    const itemMap: Record<string, FactoryOrderItem[]> = {}
    ;(itemData || []).forEach((item: FactoryOrderItem) => {
      if (!itemMap[item.factory_order_id]) itemMap[item.factory_order_id] = []
      itemMap[item.factory_order_id].push(item)
    })

    setOrders(orderData.map((o: any) => ({ ...o, items: itemMap[o.id] || [] })))
    setLoading(false)
  }

  async function saveOrder(order: {
    id?: string
    order_no?: string
    supplier: string
    note: string
    total_cost: number
    status: string
    items: Array<{
      sku: string; sku_name: string; order_name: string; order_name_roundbox?: string
      qty_ordered: number; qty_received: number; unit_cost: number; total_cost: number
    }>
  }) {
    const orderNo = order.order_no || generateOrderNo()

    if (order.id) {
      await supabase.from('factory_orders').update({
        supplier: order.supplier,
        note: order.note,
        total_cost: order.total_cost,
        status: order.status,
        updated_at: new Date().toISOString(),
      }).eq('id', order.id)
      await supabase.from('factory_order_items').delete().eq('factory_order_id', order.id)
      await supabase.from('factory_order_items').insert(
        order.items.map(i => ({ ...i, factory_order_id: order.id }))
      )
    } else {
      const { data: newOrder } = await supabase.from('factory_orders').insert({
        order_no: orderNo,
        supplier: order.supplier,
        order_date: new Date().toISOString().slice(0, 10),
        status: order.status,
        note: order.note,
        total_cost: order.total_cost,
      }).select().single()
      if (newOrder && order.items.length > 0) {
        await supabase.from('factory_order_items').insert(
          order.items.map(i => ({ ...i, factory_order_id: newOrder.id }))
        )
      }
    }
    await fetchOrders()
  }

  async function updateOrderStatus(id: string, status: string) {
    await supabase.from('factory_orders').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: status as any } : o))
  }

  async function updateOrderItem(orderId: string, sku: string, qty_received: number) {
    await supabase.from('factory_order_items')
      .update({ qty_received })
      .eq('factory_order_id', orderId)
      .eq('sku', sku)
  }

  async function deleteOrder(id: string) {
    await supabase.from('factory_order_items').delete().eq('factory_order_id', id)
    await supabase.from('factory_orders').delete().eq('id', id)
    setOrders(prev => prev.filter(o => o.id !== id))
  }

  async function clearOrders() {
    const ids = orders.map(o => o.id)
    if (ids.length > 0) {
      await supabase.from('factory_order_items').delete().in('factory_order_id', ids)
      await supabase.from('factory_orders').delete().in('id', ids)
    }
    setOrders([])
  }

  return { orders, loading, saveOrder, updateOrderStatus, updateOrderItem, deleteOrder, clearOrders, refetch: fetchOrders }
}
