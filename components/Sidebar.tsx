'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

interface SidebarItem {
  label: string;
  href: string;
  icon: string;
}

interface SidebarProps {
  items: SidebarItem[];
  title: string;
  isMobileOpen?: boolean;
  onMobileToggle?: (open: boolean) => void;
}

export default function Sidebar({ items, title, isMobileOpen = false, onMobileToggle }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  const renderIcon = (iconType: string) => {
    switch (iconType) {
      case 'dashboard':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
          </svg>
        );
      case 'create':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z" />
            <path d="M20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
          </svg>
        );
      case 'exams':
      case 'exam-list':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-5.04-6.71l-2.75 3.54-2.16-2.66c-.44-.53-1.25-.53-1.69 0-.44.54-.44 1.41 0 1.95l3.02 3.71c.44.53 1.25.53 1.69 0l4.15-5.07c.44-.53.44-1.41 0-1.95-.44-.54-1.25-.54-1.69 0z" />
          </svg>
        );
      case 'submissions':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
          </svg>
        );
      case 'results':
      case 'results-list':
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2V17zm4 0h-2V7h2V17zm4 0h-2v-4h2V17z" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => onMobileToggle?.(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed md:fixed top-0 left-0 h-screen bg-yellow-50 bg-opacity-95 backdrop-blur-sm border-r border-yellow-200 shadow-lg transition-all duration-300 ease-in-out flex flex-col z-50 ${
          isCollapsed ? 'md:w-20' : 'md:w-64'
        } ${isMobileOpen ? 'w-64' : '-translate-x-full md:translate-x-0'}`}
      >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 relative">
              <Image
                src="/skillflow-icon.png"
                alt="Skill Flow"
                fill
                className="object-contain"
              />
            </div>
            <h1 className="text-lg font-bold text-gray-900">
              Skill<span className="text-yellow-500">Flow</span>
            </h1>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-700"
          aria-label="Toggle sidebar"
        >
          {isCollapsed ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          )}
        </button>
      </div>

      {/* Menu Items */}
      <nav className="px-2 py-6 space-y-2 flex-1">
        {items.map((item) => {
          // Check if current path matches the item's href
          // For exact match on dashboard root, or startsWith for sub-routes
          const isActive = item.href === pathname || 
            (item.href !== '/teacher/dashboard' && item.href !== '/student/dashboard' && pathname.startsWith(item.href));
          
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => onMobileToggle?.(false)}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition duration-200 ${
                isActive
                  ? 'bg-yellow-100 text-yellow-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {renderIcon(item.icon)}
              {!isCollapsed && <span className="text-sm font-medium">{item.label}</span>}
            </Link>
          );
        })}
      </nav>
      </div>
    </>
  );
}
