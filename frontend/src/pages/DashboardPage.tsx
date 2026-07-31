import { Link } from 'react-router-dom'

const shortcuts = [
  { to: '/catalogo', label: 'Ver Catalogo', color: 'bg-purple-500' },
  { to: '/escaner', label: 'Escanear Pagina', color: 'bg-pink-500' },
  { to: '/chat', label: 'Hablar con ScanBot', color: 'bg-blue-500' },
  { to: '/carrito', label: 'Mi Carrito', color: 'bg-green-500' },
]

export function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Scan2Katalog</h1>
      <p className="text-gray-600 mb-8">Asistente de pedidos para consultoras Esika</p>
      <div className="grid grid-cols-2 gap-4">
        {shortcuts.map(s => (
          <Link key={s.to} to={s.to}
            className={`${s.color} text-white p-6 rounded-xl hover:opacity-90 transition-opacity`}>
            <div className="text-lg font-semibold">{s.label}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
