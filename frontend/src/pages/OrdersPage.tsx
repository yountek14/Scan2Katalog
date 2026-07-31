import { useState, useEffect } from 'react'
import { getPedidos, updatePedidoStatus, createPedido, getClientes, getCart } from '../services/api'
import type { Pedido, EstadoPedido, Cliente } from '../types'

const ESTADOS: EstadoPedido[] = ['PENDIENTE', 'CONFIRMADO', 'ENVIADO_MATRIZ', 'ENTREGADO', 'CANCELADO']

const ESTADO_COLORS: Record<EstadoPedido, string> = {
  PENDIENTE: 'bg-yellow-100 text-yellow-800',
  CONFIRMADO: 'bg-blue-100 text-blue-800',
  ENVIADO_MATRIZ: 'bg-purple-100 text-purple-800',
  ENTREGADO: 'bg-green-100 text-green-800',
  CANCELADO: 'bg-red-100 text-red-800',
}

function formatCLP(n: number) {
  return '$' + n.toLocaleString('es-CL')
}

function formatFecha(s: string) {
  return new Date(s).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function descargarCSV(pedidos: Pedido[]) {
  const headers = ['ID', 'Cliente', 'Tipo', 'Estado', 'Total', 'Items', 'Fecha']
  const rows = pedidos.map(p => [
    p.id,
    p.cliente?.nombre ?? '(Interno)',
    p.tipo === 'INTERNO' ? 'Interno' : 'Cliente',
    p.estado,
    formatCLP(p.total),
    p.items.reduce((s, i) => s + i.cantidad, 0),
    formatFecha(p.fechaCreacion),
  ])
  const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = 'pedidos.csv'; a.click()
  URL.revokeObjectURL(url)
}

export function OrdersPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [loading, setLoading] = useState(true)
  const [filtroEstado, setFiltroEstado] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('')
  const [selected, setSelected] = useState<number | null>(null)
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [showCreate, setShowCreate] = useState(false)
  const [createTipo, setCreateTipo] = useState<'CLIENTE' | 'INTERNO'>('CLIENTE')
  const [createClienteId, setCreateClienteId] = useState<number | null>(null)

  const fetchPedidos = () => {
    setLoading(true)
    getPedidos({ estado: filtroEstado || undefined, tipo: filtroTipo || undefined })
      .then(setPedidos).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { fetchPedidos() }, [filtroEstado, filtroTipo])

  const handleStatusChange = async (id: number, estado: EstadoPedido) => {
    try {
      await updatePedidoStatus(id, estado)
      fetchPedidos()
    } catch { alert('Error al cambiar estado') }
  }

  const handleCreatePedido = async () => {
    try {
      const carrito = await getCart(createTipo === 'INTERNO' ? undefined : createClienteId ?? undefined)
      const pedido = await createPedido(carrito.id, createTipo === 'INTERNO' ? null : createClienteId)
      setShowCreate(false)
      fetchPedidos()
      alert(`Pedido #${pedido.id} creado exitosamente`)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Error desconocido'
      alert(`Error al crear pedido: ${msg}. Asegurate de que el backend Java este corriendo.`)
    }
  }

  const openCreateModal = async () => {
    try {
      const cs = await getClientes()
      setClientes(cs)
    } catch {} // si falla, no se muestran clientes
    setShowCreate(true)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Pedidos</h1>
        <div className="flex gap-2">
          <button onClick={() => descargarCSV(pedidos)} className="bg-gray-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-gray-700 cursor-pointer">Exportar CSV</button>
          <button onClick={() => window.print()} className="bg-gray-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-gray-700 cursor-pointer">Exportar PDF</button>
          <button onClick={openCreateModal} className="bg-esika text-white px-4 py-2 rounded-lg text-sm hover:opacity-90 cursor-pointer">+ Nuevo Pedido</button>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm mb-4">
        <div className="flex gap-4">
          <select value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
            <option value="">Todos los estados</option>
            {ESTADOS.map(e => <option key={e} value={e}>{e.replace('_', ' ')}</option>)}
          </select>
          <select value={filtroTipo} onChange={e => setFiltroTipo(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
            <option value="">Todos los tipos</option>
            <option value="CLIENTE">Cliente</option>
            <option value="INTERNO">Interno</option>
          </select>
          <span className="text-sm text-gray-500 self-center">{pedidos.length} pedido(s)</span>
        </div>
      </div>

      {loading ? <p className="text-gray-500">Cargando pedidos...</p> : pedidos.length === 0 ? (
        <div className="bg-white rounded-xl p-8 shadow-sm text-center">
          <p className="text-gray-400 mb-4">No hay pedidos {filtroEstado || filtroTipo ? 'con esos filtros' : 'aun'}</p>
          {!filtroEstado && !filtroTipo && (
            <button onClick={openCreateModal} className="bg-esika text-white px-4 py-2 rounded-lg text-sm hover:opacity-90 cursor-pointer">Crear primer pedido</button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="p-3 font-semibold text-gray-600">ID</th>
                <th className="p-3 font-semibold text-gray-600">Cliente</th>
                <th className="p-3 font-semibold text-gray-600">Tipo</th>
                <th className="p-3 font-semibold text-gray-600">Total</th>
                <th className="p-3 font-semibold text-gray-600">Items</th>
                <th className="p-3 font-semibold text-gray-600">Estado</th>
                <th className="p-3 font-semibold text-gray-600">Fecha</th>
                <th className="p-3 font-semibold text-gray-600"></th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map(p => (
                <tr key={p.id} className="border-t hover:bg-gray-50 cursor-pointer" onClick={() => setSelected(selected === p.id ? null : p.id)}>
                  <td className="p-3 font-mono">#{p.id}</td>
                  <td className="p-3">{p.cliente?.nombre ?? <span className="text-gray-400">Interno</span>}</td>
                  <td className="p-3">{p.tipo === 'INTERNO' ? <span className="text-xs bg-gray-100 px-2 py-1 rounded">Interno</span> : <span className="text-xs bg-esika/10 text-esika px-2 py-1 rounded">Cliente</span>}</td>
                  <td className="p-3 font-mono">{formatCLP(p.total)}</td>
                  <td className="p-3">{p.items.reduce((s, i) => s + i.cantidad, 0)}</td>
                  <td className="p-3">
                    <select
                      value={p.estado}
                      onClick={e => e.stopPropagation()}
                      onChange={e => handleStatusChange(p.id, e.target.value as EstadoPedido)}
                      className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${ESTADO_COLORS[p.estado]}`}
                    >
                      {ESTADOS.map(e => <option key={e} value={e}>{e.replace('_', ' ')}</option>)}
                    </select>
                  </td>
                  <td className="p-3 text-gray-500 text-xs">{formatFecha(p.fechaCreacion)}</td>
                  <td className="p-3 text-gray-400 text-xs">{selected === p.id ? '▲' : '▼'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {selected && (
            <div className="border-t bg-gray-50 p-4">
              <h3 className="font-semibold mb-2">Items del Pedido #{selected}</h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 text-xs">
                    <th className="pb-1">Producto</th>
                    <th className="pb-1">Codigo</th>
                    <th className="pb-1">Cantidad</th>
                    <th className="pb-1">Precio Unit.</th>
                    <th className="pb-1">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidos.find(p => p.id === selected)?.items.map(i => (
                    <tr key={i.id} className="border-t border-gray-200">
                      <td className="py-1">{i.producto.nombre}</td>
                      <td className="py-1 font-mono text-xs">{i.producto.codigo}</td>
                      <td className="py-1">{i.cantidad}</td>
                      <td className="py-1 font-mono">{formatCLP(i.precioUnitario)}</td>
                      <td className="py-1 font-mono">{formatCLP(i.precioUnitario * i.cantidad)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="text-right font-semibold mt-2">Total: {formatCLP(pedidos.find(p => p.id === selected)?.total ?? 0)}</div>
            </div>
          )}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowCreate(false)}>
          <div className="bg-white rounded-xl p-6 w-96 shadow-xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">Nuevo Pedido</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-600 block mb-1">Tipo</label>
                <select value={createTipo} onChange={e => { setCreateTipo(e.target.value as 'CLIENTE' | 'INTERNO'); setCreateClienteId(null) }} className="border rounded-lg px-3 py-2 w-full">
                  <option value="CLIENTE">Pedido de Cliente</option>
                  <option value="INTERNO">Pedido Interno (Negocio)</option>
                </select>
              </div>
              {createTipo === 'CLIENTE' && (
                <div>
                  <label className="text-sm text-gray-600 block mb-1">Cliente</label>
                  <select value={createClienteId ?? ''} onChange={e => setCreateClienteId(Number(e.target.value) || null)} className="border rounded-lg px-3 py-2 w-full">
                    <option value="">Seleccionar cliente...</option>
                    {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </div>
              )}
              <p className="text-xs text-gray-400">Se creara un pedido desde el carrito activo del {createTipo === 'INTERNO' ? 'negocio' : 'cliente seleccionado'}. Asegurate de tener productos en el carrito.</p>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowCreate(false)} className="flex-1 border rounded-lg py-2 text-sm hover:bg-gray-50 cursor-pointer">Cancelar</button>
                <button onClick={handleCreatePedido} disabled={createTipo === 'CLIENTE' && !createClienteId} className="flex-1 bg-esika text-white rounded-lg py-2 text-sm hover:opacity-90 disabled:opacity-40 cursor-pointer disabled:cursor-default">Crear Pedido</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}