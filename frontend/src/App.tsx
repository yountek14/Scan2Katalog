import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { DashboardPage } from './pages/DashboardPage'
import { CatalogPage } from './pages/CatalogPage'
import { ScannerPage } from './pages/ScannerPage'
import { ChatPage } from './pages/ChatPage'
import { CartPage } from './pages/CartPage'
import { OrdersPage } from './pages/OrdersPage'
import { ClientsPage } from './pages/ClientsPage'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/catalogo" element={<CatalogPage />} />
          <Route path="/escaner" element={<ScannerPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/carrito" element={<CartPage />} />
          <Route path="/pedidos" element={<OrdersPage />} />
          <Route path="/clientes" element={<ClientsPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
