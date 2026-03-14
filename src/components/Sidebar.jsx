import { NavLink, useLocation } from 'react-router-dom'
import { Map as MapIcon, Package, BarChart2, Filter, Layers, Snowflake, Calendar, PieChart, Download } from 'lucide-react'

export default function Sidebar() {
  const location = useLocation();

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
      isActive ? 'bg-[rgba(0,200,240,0.08)] text-[#00c8f0] border border-[#00c8f0]' : 'text-[#6080a0] hover:text-white border border-transparent'
    }`;

  return (
    <aside className="w-64 bg-[#0c1219] border-r border-[#1a3050] flex flex-col shrink-0 font-mono">
      <div className="h-16 flex items-center px-6 border-b border-[#1a3050]">
        <h1 className="text-lg font-bold text-[#b8cce0] tracking-widest uppercase">
          USCS <span className="text-[#6080a0] font-normal text-sm">Drone Patrol</span>
        </h1>
      </div>
      
      <div className="p-4 flex-1">
        <p className="text-xs font-bold text-[#00c8f0] mb-4 tracking-widest uppercase">Navigation</p>
        <nav className="space-y-2">
          {/* CRITICAL: These must be NavLinks, not <a> tags */}
          <NavLink to="/map" className={navClass}>
            <MapIcon size={18} /><span>Simulator</span>
          </NavLink>
          <NavLink to="/analytics" className={navClass}>
            <BarChart2 size={18} /><span>Analytics</span>
          </NavLink>
          <NavLink to="/inventory" className={navClass}>
            <Package size={18} /><span>Inventory</span>
          </NavLink>
        </nav>

        {location.pathname === '/map' && (
          <div className="mt-8">
            <p className="text-xs font-bold text-[#00c8f0] mb-4 tracking-widest uppercase">Map Control</p>
            <nav className="space-y-3 pl-3 text-sm text-[#6080a0]">
                <div className="flex items-center gap-3 hover:text-white cursor-pointer"><Filter size={16}/> Sort By</div>
                <div className="flex items-center gap-3 hover:text-white cursor-pointer"><Layers size={16}/> Layers</div>
                <div className="flex items-center gap-3 hover:text-white cursor-pointer"><Snowflake size={16}/> Temp Zones</div>
            </nav>
          </div>
        )}
      </div>
    </aside>
  )
}
