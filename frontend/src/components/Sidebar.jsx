import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Smartphone, Send, MessageSquare, Users, Settings, LogOut, BarChart3, Grid, Inbox as InboxIcon } from 'lucide-react';
import clsx from 'clsx';

const menuItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Devices', path: '/devices', icon: Smartphone },
  { name: 'Send Message', path: '/send', icon: Send },
  { name: 'Inbox/Replies', path: '/inbox', icon: InboxIcon },
  { name: 'Auto Reply', path: '/auto-reply', icon: MessageSquare },
  { name: 'Campaign History', path: '/campaigns', icon: BarChart3 },
  { name: 'Contacts', path: '/contacts', icon: Users },
  { name: 'Templates', path: '/templates', icon: Grid },
  { name: 'Reports', path: '/reports', icon: BarChart3 },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <div className="w-64 bg-dark-900 h-full flex flex-col transition-all duration-300 shadow-2xl z-10">
      <div className="p-6">
        <div className="flex items-center space-x-3 text-white">
          <div className="bg-primary-500 rounded-lg p-2 shadow-lg shadow-primary-500/30">
            <MessageSquare size={24} className="text-white" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            WhatsAI
          </span>
        </div>
      </div>

      <nav className="flex-1 px-4 mt-6 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.name}
              to={item.path}
              className={clsx(
                "group flex items-center px-3 py-3 rounded-xl transition-all duration-200",
                isActive 
                  ? "bg-primary-500/10 text-primary-500 shadow-sm" 
                  : "text-gray-400 hover:bg-dark-800 hover:text-white"
              )}
            >
              <Icon 
                size={20} 
                className={clsx(
                  "mr-3 transition-colors",
                  isActive ? "text-primary-500" : "text-gray-400 group-hover:text-white"
                )} 
              />
              <span className="font-medium text-sm">{item.name}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <button className="flex items-center w-full px-4 py-3 text-sm font-medium text-gray-400 rounded-xl hover:bg-dark-800 hover:text-red-400 transition-colors">
          <LogOut size={20} className="mr-3" />
          Logout
        </button>
      </div>
    </div>
  );
}
