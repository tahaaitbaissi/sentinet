import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Network,
  AlertTriangle,
  Shield,
} from 'lucide-react';
import clsx from 'clsx';

interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { path: '/', label: 'Overview', icon: <LayoutDashboard className="w-5 h-5" /> },
  { path: '/topology', label: 'Topology', icon: <Network className="w-5 h-5" /> },
  { path: '/alerts', label: 'Alerts', icon: <AlertTriangle className="w-5 h-5" /> },
  { path: '/controls', label: 'Controls', icon: <Shield className="w-5 h-5" /> },
];

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className="w-64 bg-bg-surface border-r border-border-default h-full overflow-y-auto">
      <nav className="p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={clsx(
                'w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left',
                isActive
                  ? 'bg-primary text-white'
                  : 'text-text-secondary hover:bg-gray-100 hover:text-text-primary'
              )}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};
