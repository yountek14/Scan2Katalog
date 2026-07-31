import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/catalogo', label: 'Catalogo', icon: '📦' },
  { to: '/escaner', label: 'Escaner', icon: '📸' },
  { to: '/chat', label: 'ScanBot', icon: '🤖' },
  { to: '/carrito', label: 'Carrito', icon: '🛒' },
  { to: '/pedidos', label: 'Pedidos', icon: '📋' },
  { to: '/clientes', label: 'Clientes', icon: '👥' },
]

export function Sidebar() {
  return (
    <aside className="w-56 bg-esika text-white flex flex-col shrink-0">
      <div className="p-5 text-xl font-bold border-b border-white/20">
        Scan2Katalog
      </div>
      <nav className="flex-1 py-3">
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-5 py-3 text-sm transition-colors ${
                isActive ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'
              }`
            }
          >
            <span>{l.icon}</span>
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="p-4 text-xs text-white/60 border-t border-white/20">
        v0.1 — Scan2Katalog
      </div>
    </aside>
  )
}
