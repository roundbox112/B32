'use client'
import { useMovements } from '@/hooks/useMovements'
import Movements from '@/components/pages/Movements'

export default function MovementsPage() {
  const { movements, deleteMovement, clearMovements } = useMovements()
  return <Movements movements={movements} onDelete={deleteMovement} onClear={clearMovements} />
}
