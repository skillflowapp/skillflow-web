'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { usePathname } from 'next/navigation';
import { getImageUrl } from '@/lib/api';

export default function ProfileDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();
  const pathname = usePathname();

  // Reset image error state when user changes
  useEffect(() => {
    setImageError(false);
  }, [user?.profile_picture]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const isTeacher = pathname.includes('/teacher/');
  const profileUrl = isTeacher ? '/teacher/dashboard/profile' : '/student/dashboard/profile';

  return (
    <div ref={dropdownRef} className="relative">
      {/* Avatar Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 transition text-white font-semibold text-sm shadow-md relative z-50 overflow-hidden"
        aria-label="Open profile menu"
      >
        {user?.profile_picture && !imageError ? (
          <img
            src={getImageUrl(user.profile_picture) || ''}
            alt={user.name}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          getInitials(user?.name || 'User')
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-50">
          {/* Menu Items */}
          <div className="py-2">
            <Link
              href={profileUrl}
              className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-yellow-50 transition text-sm"
              onClick={() => setIsOpen(false)}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
              <span>My Profile</span>
            </Link>

            <div className="border-t border-gray-200 my-2" />

            <button
              onClick={() => {
                setIsOpen(false);
                logout();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition text-sm font-medium"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17 12h-5v5h5v-5zM16.1 4.1L14 2l-7.3 7.3-.9 4.5 4.5-.9L16.1 4.1zM19 3l-1 1 2 2 1-1V3z" />
                <path d="M15.41 16.59L10.83 12 15.41 7.41 14 6 8.59 11.41 8 12l.59.59L14 18l1.41-1.41z" />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
