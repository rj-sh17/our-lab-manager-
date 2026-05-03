import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  FileText, 
  Settings,
  LogOut,
  ShieldCheck
} from 'lucide-react';

function Sidebar() {
  const { user, logout } = useAuth();

  const vendorMenuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
    { icon: Users, label: 'Customers', href: '/dashboard/customers' },
    { icon: Calendar, label: 'Bookings', href: '/dashboard/bookings' },
    { icon: FileText, label: 'Reports', href: '/dashboard/reports' },
    { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
  ];

  const adminMenuItems = [
    { icon: ShieldCheck, label: 'Dashboard', href: '/admin' },
    { icon: Users, label: 'Vendors', href: '/admin/vendors' },
    { icon: Settings, label: 'Settings', href: '/admin/settings' },
  ];

  const menuItems = user?.role === 'admin' ? adminMenuItems : vendorMenuItems;

  return (
    <div className="w-64 bg-white shadow-lg h-screen sticky top-0">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-primary-600">
          LabManager
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {user?.role === 'admin' ? 'Admin Panel' : 'Vendor Portal'}
        </p>
      </div>

      <nav className="px-4">
        <ul className="space-y-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <li key={index}>
                <a
                  href={item.href}
                  className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-primary-50 hover:text-primary-600 transition-colors"
                >
                  <Icon className="w-5 h-5 mr-3" />
                  <span className="font-medium">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-4">
        <button
          onClick={logout}
          className="flex items-center w-full px-4 py-3 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5 mr-3" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
