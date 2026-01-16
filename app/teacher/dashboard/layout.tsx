'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import ProfileDropdown from '@/components/ProfileDropdown';

const TEACHER_MENU_ITEMS: Array<{ label: string; href: string; icon: 'dashboard' | 'create' | 'exams' | 'submissions' | 'results' }> = [
  { label: 'Dashboard', href: '/teacher/dashboard', icon: 'dashboard' },
  { label: 'Create Exam', href: '/teacher/dashboard/create-exam', icon: 'create' },
  { label: 'My Exams', href: '/teacher/dashboard/my-exams', icon: 'exams' },
  { label: 'Manage PDFs', href: '/teacher/dashboard/manage-pdfs', icon: 'submissions' },
  { label: 'Profile', href: '/teacher/dashboard/profile', icon: 'dashboard' },
];

export default function TeacherDashboardLayout({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      <div className="flex h-screen">
        {/* Sidebar */}
        <Sidebar
          items={TEACHER_MENU_ITEMS}
          title="Dashboard"
          isMobileOpen={isMobileMenuOpen}
          onMobileToggle={setIsMobileMenuOpen}
        />

        {/* Main Content */}
        <div className="flex-1 md:ml-64 flex flex-col overflow-hidden">
          {/* Top Bar */}
          <div className="bg-white bg-opacity-95 backdrop-blur-sm border-b border-gray-200 px-4 md:px-8 py-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition text-gray-700"
                aria-label="Toggle menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                Skill<span className="text-yellow-500">Flow</span>
              </h2>
            </div>
            <ProfileDropdown />
          </div>

          {/* Content Area */}
          <div className="overflow-auto p-4 md:p-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}