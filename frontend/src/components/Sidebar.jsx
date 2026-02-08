// components/Sidebar.jsx (UPDATED with Payments link)
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Wand2,
  Eraser,
  Sparkles,
  Maximize,
  Crop,
  RefreshCw,
  History,
  Shield,
  CreditCard,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const menuItems = [
  { icon: Home, label: 'Dashboard', href: '/dashboard' },
  { icon: Wand2, label: 'Text to Image', href: '/text-to-image' },
  { icon: Eraser, label: 'Remove Background', href: '/background-removal' },
  { icon: Sparkles, label: 'Enhance', href: '/enhance' },
  { icon: Maximize, label: 'Resize', href: '/resize' },
  { icon: Crop, label: 'Crop', href: '/crop' },
  { icon: RefreshCw, label: 'Convert Format', href: '/convert' },
  { icon: History, label: 'History', href: '/history' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] lg:flex lg:w-64 lg:flex-col border-r border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex-1 flex flex-col gap-1 p-4 overflow-y-auto scrollbar-thin">
        <div className="mb-2">
          <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Tools
          </p>
        </div>

        <nav className="flex-1 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon
                  className={`h-5 w-5 transition-colors ${
                    isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'
                  }`}
                />
                <span>{item.label}</span>
                {isActive && <div className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600"></div>}
              </Link>
            );
          })}
        </nav>

        {/* Payments Link */}
        <div className="my-4 border-t border-gray-200"></div>
        <Link
          href="/payments"
          className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            pathname === '/payments'
              ? 'bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 shadow-sm'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`}
        >
          <CreditCard
            className={`h-5 w-5 transition-colors ${
              pathname === '/payments' ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'
            }`}
          />
          <span>Payments</span>
          {pathname === '/payments' && <div className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600"></div>}
        </Link>

        {user?.role === 'admin' && (
          <>
            <div className="my-4 border-t border-gray-200"></div>
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all duration-200"
            >
              <Shield className="h-5 w-5 text-gray-400" />
              <span>Admin Panel</span>
            </Link>
          </>
        )}
      </div>

      {/* Bottom Section */}
      <div className="p-4 border-t border-gray-200">
        <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <p className="text-sm font-semibold text-gray-900">Credit Info</p>
          </div>
          <p className="text-xs text-gray-600 mb-3">
            Each operation costs credits based on AI processing complexity
          </p>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-600">Text to Image:</span>
              <span className="font-semibold text-gray-900">5 credits</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Enhance:</span>
              <span className="font-semibold text-gray-900">3 credits</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Background:</span>
              <span className="font-semibold text-gray-900">2 credits</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Others:</span>
              <span className="font-semibold text-gray-900">1 credit</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
