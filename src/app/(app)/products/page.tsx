'use client'
import { useProducts } from '@/hooks/useProducts'
import { useSuppliers } from '@/hooks/useSuppliers'
import Products from '@/components/pages/Products'

export default function ProductsPage() {
  const { products, updateProduct, addProduct } = useProducts()
  const { suppliers } = useSuppliers()
  return <Products products={products} suppliers={suppliers} onUpdate={updateProduct} onAdd={addProduct} />
}
