import { useState, useEffect } from 'react'
import { getCart } from '../services/api'
import type { Carrito } from '../types'

export function CartPage() {
  const [cart, setCart] = useState<Carrito | null>(null)
  const [tipo, setTipo] = useState<'interno' | 'cliente'>('interno')
  const [clienteId, setClienteId] = useState('')
  const [loading, setLoading] = useState(false)

  const loadCart = async () => {
    setLoading(true)
    try {
      const data = tipo === 'cliente' && clienteId
        ? await getCart(Number(clienteId))
        : await getCart()
      setCart(data)
    } catch {
      setCart(null)
    }
    setLoading(false)
  }

  useEffect(() => { loadCart() }, [tipo])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Carrito</h1>
      <div className="flex gap-2 mb-4">
        <button onClick={() => setTipo('interno')}
          className={`px-4 py-2 rounded-lg ${tipo === 'interno' ? 'bg-esika text-white' : 'bg-white'}`}>
          Interno (Negocio)
        </button>
        <button onClick={() => setTipo('cliente')}
          className={`px-4 py-2 rounded-lg ${tipo === 'cliente' ? 'bg-esika text-white' : 'bg-white'}`}>
          Cliente
        </button>
        {tipo === 'cliente' && (
          <>
            <input className="border rounded-lg px-3 py-2 w-24" placeholder="ID Cliente"
              value={clienteId} onChange={e => setClienteId(e.target.value)} />
            <button onClick={loadCart} className="bg-esika text-white px-4 py-2 rounded-lg">Ver</button>
          </>
        )}
      </div>
      {loading ? <p>Cargando...</p> : cart ? (
        <div className="bg-white rounded-xl p-4 shadow-sm">
          {cart.items?.map(item => (
            <div key={item.id} className="flex justify-between py-2 border-b last:border-0">
              <div>
                <div className="font-semibold">{item.producto?.nombre}</div>
                <div className="text-xs text-gray-500">{item.producto?.codigo} x{item.cantidad}</div>
              </div>
              <div className="font-bold">${item.subtotal?.toLocaleString()}</div>
            </div>
          ))}
          <div className="text-right mt-4 text-lg font-bold">Total: ${cart.total?.toLocaleString()}</div>
        </div>
      ) : (
        <p className="text-gray-500">Carrito vacio o backend no disponible.</p>
      )}
    </div>
  )
}
