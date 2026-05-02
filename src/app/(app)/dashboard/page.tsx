'use client'
import { useInventory } from '@/hooks/useInventory'
import { useMovements } from '@/hooks/useMovements'
import { useOrders } from '@/hooks/useOrders'
import Dashboard from '@/components/pages/Dashboard'

export default function DashboardPage() {
  const { inventory } = useInventory()
  const { movements } = useMovements()
  const { orders } = useOrders()
  return <Dashboard inventory={inventory} movements={movements} orders={orders} />
}
