'use client'
import { useMovements } from '@/hooks/useMovements'
import { useOrders } from '@/hooks/useOrders'
import Report from '@/components/pages/Report'

export default function ReportPage() {
  const { movements } = useMovements()
  const { orders } = useOrders()
  return <Report movements={movements} orders={orders} />
}
