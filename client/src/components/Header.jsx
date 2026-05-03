import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Bell, User } from 'lucide-react';

function Header() {
  const { user } = useAuth();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            Welcome back, {user?.labName || user?.ownerName || 'Admin'}
          </h2>
          <p className="text-sm text-gray-500">
            {user?.role === 'admin' ? 'Manage your lab vendors' : 'Manage your lab operations'}
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {user?.labName || user?.ownerName || 'Admin'}
              </p>
              <p className="text-xs text-gray-500">
                {user?.email || 'admin@labmanager.com'}
              </p>
            </div>
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
