'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import type { StockMovement } from '@/types'

export function useMovements() {
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchMovements()
  }, [])

  async function fetchMovements() {
    const { data } = await supabase
      .from('stock_movements')
      .select('*')
      .order('date', { ascending: false })
    if (data) setMovements(data)
    setLoading(false)
  }

  async function deleteMovement(id: string) {
    await supabase.from('stock_movements').delete().eq('id', id)
    setMovements(prev => prev.filter(m => m.id !== id))
  }

  async function clearMovements() {
    await supabase.from('stock_movements').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    setMovements([])
  }

  return { movements, loading, deleteMovement, clearMovements, refetch: fetchMovements }
}
