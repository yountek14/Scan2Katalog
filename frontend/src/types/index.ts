export interface Producto {
  id: number
  codigo: string
  nombre: string
  precioBase: number
  categoria: string
  activo: boolean
}

export interface Cliente {
  id: number
  nombre: string
  telefono: string
  email: string
}

export interface ItemCarrito {
  id: number
  producto: Producto
  cantidad: number
  subtotal: number
}

export interface Carrito {
  id: number
  cliente: Cliente | null
  tipo: 'CLIENTE' | 'INTERNO'
  items: ItemCarrito[]
  total: number
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface OcrResult {
  codigo: string
  nombre: string
  precio: number
  tono: string
  confirmado: boolean
}

export type EstadoPedido = 'PENDIENTE' | 'CONFIRMADO' | 'ENVIADO_MATRIZ' | 'ENTREGADO' | 'CANCELADO'

export interface ItemPedido {
  id: number
  producto: Producto
  cantidad: number
  precioUnitario: number
}

export interface Pedido {
  id: number
  cliente: Cliente | null
  tipo: 'CLIENTE' | 'INTERNO'
  total: number
  estado: EstadoPedido
  fechaCreacion: string
  items: ItemPedido[]
}
