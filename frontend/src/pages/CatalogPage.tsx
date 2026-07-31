import { useState, useEffect } from 'react'
import { getProductos } from '../services/api'
import type { Producto } from '../types'

export function CatalogPage() {
  const [products, setProducts] = useState<Producto[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getProductos().then(setProducts).finally(() => setLoading(false))
  }, [])

  const filtered = search
    ? products.filter(p => p.nombre.toLowerCase().includes(search.toLowerCase()) || p.codigo.includes(search))
    : products

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Catalogo</h1>
      <input
        className="w-full p-3 rounded-xl border mb-4 outline-none focus:ring-2 focus:ring-esika"
        placeholder="Buscar por nombre o codigo..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />
      {loading ? (
        <p className="text-gray-500">Cargando...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map(p => (
            <div key={p.id} className="bg-white p-4 rounded-xl shadow-sm">
              <div className="text-xs text-gray-500">{p.codigo}</div>
              <div className="font-semibold">{p.nombre}</div>
              <div className="text-esika font-bold text-lg">${p.precioBase.toLocaleString()}</div>
              <div className="text-xs text-gray-400 mt-1">{p.categoria}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
