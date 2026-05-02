'use client'
import { useInventory } from '@/hooks/useInventory'
import Inventory from '@/components/pages/Inventory'

export default function InventoryPage() {
  const { inventory, addMovement } = useInventory()
  return <Inventory inventory={inventory} onMovement={addMovement} />
}
