import { Bell, Search, User } from 'lucide-react';

export default function Topbar() {
  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-20 shadow-[0_4px_30px_rgba(0,0,0,0.02)] h-16 border-b border-gray-100 flex items-center justify-between px-6">
      
      {/* Search */}
      <div className="flex-1 max-w-lg">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search size={18} className="text-gray-400 group-focus-within:text-primary-500 transition-colors" />
          </div>
          <input
            type="text"
            className="bg-gray-50/50 border border-transparent focus:border-primary-200 focus:bg-white text-gray-900 text-sm rounded-xl py-2 pl-10 pr-4 block w-full transition-all duration-300 focus:ring-4 focus:ring-primary-50 outline-none"
            placeholder="Search campaigns, contacts, templates..."
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-4">
        <button className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
        </button>
        
        <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>

        <button className="flex items-center space-x-3 2 focus:outline-none">
          <div className="w-9 h-9 bg-gradient-to-tr from-primary-500 to-primary-600 rounded-full flex items-center justify-center shadow-lg shadow-primary-500/20 text-white font-semibold">
            JD
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-semibold text-gray-800 leading-tight">John Doe</p>
            <p className="text-xs text-gray-500 leading-tight">Admin</p>
          </div>
        </button>
      </div>
    </header>
  );
}
