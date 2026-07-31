import { useState, useEffect } from 'react'
import { getClientes, createCliente } from '../services/api'
import type { Cliente } from '../types'

export function ClientsPage() {
  const [clients, setClients] = useState<Cliente[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getClientes().then(setClients).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const handleCreate = async () => {
    if (!name) return
    try {
      const c = await createCliente({ nombre: name, telefono: phone, email })
      setClients([...clients, c])
      setName(''); setPhone(''); setEmail('')
    } catch { alert('Error al crear cliente') }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Clientes</h1>
      <div className="bg-white rounded-xl p-4 shadow-sm mb-4">
        <h2 className="font-semibold mb-2">Nuevo Cliente</h2>
        <div className="flex gap-2">
          <input className="border rounded-lg px-3 py-2 flex-1" placeholder="Nombre" value={name} onChange={e => setName(e.target.value)} />
          <input className="border rounded-lg px-3 py-2 w-40" placeholder="Telefono" value={phone} onChange={e => setPhone(e.target.value)} />
          <input className="border rounded-lg px-3 py-2 w-48" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <button onClick={handleCreate} className="bg-esika text-white px-4 py-2 rounded-lg">Crear</button>
        </div>
      </div>
      {loading ? <p>Cargando...</p> : (
        <div className="space-y-2">
          {clients.map(c => (
            <div key={c.id} className="bg-white rounded-xl p-3 shadow-sm flex justify-between">
              <div>
                <div className="font-semibold">{c.nombre}</div>
                <div className="text-xs text-gray-500">{c.telefono} — {c.email}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
