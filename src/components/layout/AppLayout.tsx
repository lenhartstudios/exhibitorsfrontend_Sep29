import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileSpreadsheet, Mail, List, Settings, Home } from 'lucide-react';
import { clsx } from 'clsx';

interface AppLayoutProps {
  children: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const location = useLocation();
  const currentPath = "/" + location.pathname.split('/')[1] // select only the first path segment
  
  const navItems = [
    { icon: <Home size={20} />, label: 'Dashboard', path: '/' },
    { icon: <List size={20} />, label: 'Lists', path: '/lists' },
    { icon: <FileSpreadsheet size={20} />, label: 'Contacts', path: '/contacts' },
    { icon: <Mail size={20} />, label: 'Emails', path: '/emails' },
    { icon: <Settings size={20} />, label: 'Settings', path: '/settings' },
  ];
  
  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <nav className="w-52 bg-white shadow-md hidden md:block">
        <div className="p-4 border-b">
          <h1 className="text-xl font-semibold text-primary flex items-center">
            <Mail className="mr-2" />
            Exhibitors AI
          </h1>
        </div>
        <ul className="py-4">
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={clsx(
                  'flex items-center px-4 py-3 text-sm font-medium transition-colors',
                  currentPath === item.path
                    ? 'bg-primary/10 text-primary border-r-2 border-primary'
                    : 'text-gray-700 hover:bg-gray-100'
                )}
              >
                <span className="mr-3">{item.icon}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      
      {/* Mobile navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t z-10 md:hidden">
        <div className="flex justify-around">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={clsx(
                'flex flex-col items-center p-2 text-xs',
                currentPath === item.path
                  ? 'text-primary'
                  : 'text-gray-500'
              )}
            >
              {item.icon}
              <span className="mt-1">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
      
      {/* Main content */}
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm p-4 sticky top-0 z-10">
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-semibold text-gray-800 md:hidden">
              Exhibitors AI
            </h1>
            <div className="flex items-center">
              <span className="bg-primary text-white text-xs font-medium px-2 py-1 rounded">
                BETA v0.08.11.01
              </span>
            </div>
          </div>
        </header>
        <main className="p-4 md:p-6 pb-20 md:pb-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;