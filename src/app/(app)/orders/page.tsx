'use client'
import { useRouter } from 'next/navigation'
import { useOrders } from '@/hooks/useOrders'
import Orders from '@/components/pages/Orders'
import type { FactoryOrder } from '@/types'

export default function OrdersPage() {
  const router = useRouter()
  const { orders, deleteOrder, clearOrders } = useOrders()

  function handleDuplicate(order: FactoryOrder) {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('duplicateOrder', JSON.stringify(order))
    }
    router.push('/orders/new?from=duplicate')
  }

  function handleNavigateReceive(order: FactoryOrder) {
    router.push(`/receive?orderId=${order.id}`)
  }

  return (
    <Orders
      orders={orders}
      onDuplicate={handleDuplicate}
      onNavigateReceive={handleNavigateReceive}
      onNavigateNew={() => router.push('/orders/new')}
      onDelete={deleteOrder}
      onClear={clearOrders}
    />
  )
}
