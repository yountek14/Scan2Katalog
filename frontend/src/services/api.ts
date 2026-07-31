const BASE = '/api'

async function get<T>(url: string): Promise<T> {
  const r = await fetch(`${BASE}${url}`)
  if (!r.ok) throw new Error(r.statusText)
  return r.json()
}

async function post<T>(url: string, body?: unknown): Promise<T> {
  const r = await fetch(`${BASE}${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!r.ok) throw new Error(r.statusText)
  return r.json()
}

export async function getProductos(q?: string) {
  const params = q ? `?q=${encodeURIComponent(q)}` : ''
  return get<import('../types').Producto[]>(`/productos${params}`)
}

export async function getClientes() {
  return get<import('../types').Cliente[]>(`/clientes`)
}

export async function createCliente(data: Partial<import('../types').Cliente>) {
  return post<import('../types').Cliente>(`/clientes`, data)
}

export async function getCart(clienteId?: number) {
  const path = clienteId ? `/carritos/cliente/${clienteId}` : '/carritos/interno'
  return get<import('../types').Carrito>(path)
}

export async function addToCart(clienteId: number | null, codigo: string, cantidad = 1) {
  const path = clienteId != null
    ? `/carritos/cliente/${clienteId}/items`
    : '/carritos/interno/items'
  return post<import('../types').Carrito>(path, { codigoProducto: codigo, cantidad })
}

export async function removeFromCart(carritoId: number, itemId: number) {
  const r = await fetch(`${BASE}/carritos/${carritoId}/items/${itemId}`, { method: 'DELETE' })
  if (!r.ok) throw new Error(r.statusText)
  return r.json()
}

export async function sendChat(message: string, history: import('../types').ChatMessage[]) {
  return post<{ response: string }>('/chat', { message, history, session_id: 'web' })
}

export async function scanImage(file: File) {
  const form = new FormData()
  form.append('image', file)
  const r = await fetch(`${BASE}/ocr/escanear`, { method: 'POST', body: form })
  if (!r.ok) throw new Error(r.statusText)
  return r.json()
}

export async function getPedidos(params?: { estado?: string; tipo?: string }) {
  const q = new URLSearchParams()
  if (params?.estado) q.set('estado', params.estado)
  if (params?.tipo) q.set('tipo', params.tipo)
  const qs = q.toString() ? `?${q.toString()}` : ''
  return get<import('../types').Pedido[]>(`/pedidos${qs}`)
}

export async function updatePedidoStatus(id: number, estado: string) {
  return post<import('../types').Pedido>(`/pedidos/${id}/estado`, { estado })
}

export async function createPedido(carritoId: number, clienteId?: number | null) {
  return post<import('../types').Pedido>('/pedidos', { carritoId, clienteId })
}
