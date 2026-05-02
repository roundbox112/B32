'use client'
import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useProducts } from '@/hooks/useProducts'
import { useInventory } from '@/hooks/useInventory'
import { useOrders } from '@/hooks/useOrders'
import CreateOrder from '@/components/pages/CreateOrder'
import type { FactoryOrder } from '@/types'

function CreateOrderInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { products } = useProducts()
  const { inventory } = useInventory()
  const { saveOrder } = useOrders()
  const [editingOrder, setEditingOrder] = useState<FactoryOrder | null>(null)

  useEffect(() => {
    if (searchParams.get('from') === 'duplicate') {
      const raw = sessionStorage.getItem('duplicateOrder')
      if (raw) {
        const order = JSON.parse(raw) as FactoryOrder
        setEditingOrder({ ...order, id: undefined as any, order_no: undefined as any })
        sessionStorage.removeItem('duplicateOrder')
      }
    }
  }, [searchParams])

  async function handleSave(order: any) {
    await saveOrder(order)
    router.push('/orders')
  }

  return <CreateOrder products={products} inventory={inventory} onSave={handleSave} editingOrder={editingOrder} onClearEdit={() => setEditingOrder(null)} />
}

export default function CreateOrderPage() {
  return (
    <Suspense>
      <CreateOrderInner />
    </Suspense>
  )
}
