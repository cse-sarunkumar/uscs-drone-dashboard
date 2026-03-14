import { Routes, Route, Outlet, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Map from './pages/Map'
import Analytics from './pages/Analytics'
import Inventory from './pages/Inventory'

const DashboardLayout = () => (
  <div className="bg-[#070b10] text-[#b8cce0] h-screen flex overflow-hidden">
    <Sidebar />
    <main className="flex-1 flex flex-col h-screen overflow-hidden">
      <Header />
      <div className="flex-1 overflow-auto relative">
        <Outlet /> 
      </div>
    </main>
  </div>
)

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/map" replace />} />
      
      <Route element={<DashboardLayout />}>
        <Route path="/map" element={<Map />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/analytics" element={<Analytics />} />
      </Route>

      <Route path="*" element={<Navigate to="/map" replace />} />
    </Routes>
  )
}
