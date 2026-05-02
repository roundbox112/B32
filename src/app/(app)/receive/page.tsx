'use client'
import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useOrders } from '@/hooks/useOrders'
import { useInventory } from '@/hooks/useInventory'
import { createClient } from '@/lib/supabase'
import Receive from '@/components/pages/Receive'
import type { FactoryOrder } from '@/types'

function ReceiveInner() {
  const searchParams = useSearchParams()
  const initialOrderId = searchParams.get('orderId') || undefined
  const { orders, updateOrderStatus, updateOrderItem, refetch: refetchOrders } = useOrders()
  const { inventory, refetch: refetchInventory } = useInventory()
  const supabase = createClient()

  async function handleReceive(order: FactoryOrder, items: Array<any>, note: string) {
    const receivedItems = items.filter(i => i.qty_receiving > 0)
    if (receivedItems.length === 0) return

    for (const item of receivedItems) {
      const invItem = inventory.find(i => i.sku === item.sku)
      const newQty = (invItem?.qty_on_hand || 0) + item.qty_receiving

      await supabase.from('stock_movements').insert({
        sku: item.sku, sku_name: item.sku_name,
        category: invItem?.category || '',
        product_id: invItem?.product_id || null,
        movement_type: 'receive',
        qty_in: item.qty_receiving, qty_out: 0,
        unit_cost: item.unit_cost || 0,
        total_value: item.qty_receiving * (item.unit_cost || 0),
        reference: order.order_no, reference_type: 'factory_order',
        note: note || `รับจาก ${order.order_no}`,
        date: new Date().toISOString(),
      })

      await supabase.from('inventory')
        .update({ qty_on_hand: newQty, unit_cost: item.unit_cost || 0, updated_at: new Date().toISOString() })
        .eq('sku', item.sku)

      const newReceived = (item.qty_received || 0) + item.qty_receiving
      await updateOrderItem(order.id, item.sku, newReceived)
    }

    const allItems = order.items || []
    const updatedItems = allItems.map(i => {
      const rec = items.find(r => r.sku === i.sku)
      return { ...i, qty_received: (i.qty_received || 0) + (rec?.qty_receiving || 0) }
    })
    const allReceived = updatedItems.every(i => i.qty_received >= i.qty_ordered)
    await updateOrderStatus(order.id, allReceived ? 'received' : 'partial')
    await refetchInventory()
    await refetchOrders()
  }

  return <Receive orders={orders} onReceive={handleReceive} initialOrderId={initialOrderId} />
}

export default function ReceivePage() {
  return (
    <Suspense>
      <ReceiveInner />
    </Suspense>
  )
}
