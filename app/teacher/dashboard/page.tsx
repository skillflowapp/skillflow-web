'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const TEACHER_MENU_ITEMS: Array<{ label: string; href: string; icon: 'dashboard' | 'create' | 'exams' | 'submissions' | 'results' }> = [
  { label: 'Dashboard', href: '/teacher/dashboard', icon: 'dashboard' },
  { label: 'Create Exam', href: '/teacher/dashboard/create-exam', icon: 'create' },
  { label: 'My Exams', href: '/teacher/dashboard/my-exams', icon: 'exams' },
  { label: 'Manage PDFs', href: '/teacher/dashboard/manage-pdfs', icon: 'exams' },
  { label: 'Submissions', href: '/teacher/dashboard/submissions', icon: 'submissions' },
  { label: 'Results', href: '/teacher/dashboard/results', icon: 'results' },
  { label: 'Profile', href: '/teacher/dashboard/profile', icon: 'dashboard' },
];

export default function TeacherDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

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
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total Exams</h3>
          <p className="text-4xl font-bold text-gray-900">0</p>
        </div>
        <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total Submissions</h3>
          <p className="text-4xl font-bold text-gray-900">0</p>
        </div>
        <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Pending Grading</h3>
          <p className="text-4xl font-bold text-gray-900">0</p>
        </div>
      </div>
      <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
        <p className="text-gray-600">Dashboard content coming soon...</p>
      </div>
    </div>
  );
}
