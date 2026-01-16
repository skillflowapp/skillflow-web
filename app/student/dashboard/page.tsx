'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import ProfileDropdown from '@/components/ProfileDropdown';

const STUDENT_MENU_ITEMS: Array<{ label: string; href: string; icon: 'dashboard' | 'exam-list' | 'results-list' }> = [
  { label: 'Dashboard', href: '/student/dashboard', icon: 'dashboard' },
  { label: 'Exams', href: '/student/dashboard/exams', icon: 'exam-list' },
  { label: 'My Results', href: '/student/dashboard/my-results', icon: 'results-list' },
  { label: 'Profile', href: '/student/dashboard/profile', icon: 'dashboard' },
];

export default function StudentDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
    // If user is not email verified, redirect to OTP verification
    if (!isLoading && user && !user.email_verified_at) {
      router.push(`/auth/verify-otp?email=${encodeURIComponent(user.email)}&from=login`);
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-yellow-100 flex items-center justify-center">
        <p className="text-gray-900 font-medium">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-yellow-100">
      <div className="flex h-screen">
        {/* Sidebar */}
        <Sidebar 
          items={STUDENT_MENU_ITEMS} 
          title="Dashboard"
          isMobileOpen={isMobileMenuOpen}
          onMobileToggle={setIsMobileMenuOpen}
        />

        {/* Main Content */}
        <div className="flex-1 md:ml-64 flex flex-col overflow-hidden">
          {/* Top Bar with Logout */}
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
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
                  <h3 className="text-sm font-medium text-gray-600 mb-2">Exams Taken</h3>
                  <p className="text-4xl font-bold text-gray-900">0</p>
                </div>
                <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
                  <h3 className="text-sm font-medium text-gray-600 mb-2">Average Score</h3>
                  <p className="text-4xl font-bold text-gray-900">0%</p>
                </div>
                <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
                  <h3 className="text-sm font-medium text-gray-600 mb-2">Pending Exams</h3>
                  <p className="text-4xl font-bold text-gray-900">0</p>
                </div>
              </div>
              <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
                <p className="text-gray-600">Dashboard content coming soon...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
