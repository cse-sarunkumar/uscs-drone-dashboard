export default function Header() {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0">
      <h2 className="text-xl font-bold text-slate-900">Dashboard</h2>
      <div className="flex items-center gap-6">
        <button className="text-gray-400 hover:text-gray-600 relative">
          <i className="fa-regular fa-bell text-xl"></i>
          <span className="absolute top-0 right-0 w-2 h-2 bg-orange-500 rounded-full"></span>
        </button>
        <div className="flex items-center gap-3 border-l pl-6 border-gray-200 cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
            UA
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 leading-tight">User #38948935792</p>
            <p className="text-xs text-gray-500">Administrator</p>
          </div>
          <i className="fa-solid fa-chevron-down text-gray-400 text-xs ml-2"></i>
        </div>
      </div>
    </header>
  )
}
