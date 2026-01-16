'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { login, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function LoginPage() {
  const router = useRouter();
  const { login: setAuth } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await login({ email, password });
      setAuth(response.user, response.token);

      // Check if email is verified
      if (!response.user.email_verified_at) {
        // Redirect to OTP verification if email not verified
        router.push(`/auth/verify-otp?email=${encodeURIComponent(email)}&from=login`);
      } else {
        // Redirect to dashboard if email is verified
        const userRole = response.user.roles[0]?.name;
        router.push(userRole === 'teacher' ? '/teacher/dashboard' : '/student/dashboard');
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || 'Login failed. Please try again.');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-yellow-100 overflow-hidden relative flex items-center justify-center">
      {/* Animated Blob Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute w-96 h-96 blob rounded-full"
          style={{
            background: 'radial-gradient(circle at 30% 30%, #fcd34d, #fbbf24)',
            top: '-10%',
            right: '-5%',
          }}
        />
        <div
          className="absolute w-80 h-80 blob-2 rounded-full"
          style={{
            background: 'radial-gradient(circle at 40% 40%, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.3))',
            bottom: '5%',
            left: '-10%',
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-sm px-4">
        <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-2xl shadow-xl p-5">
          {/* Header */}
          <div className="flex flex-col items-center mb-5">
            <div className="w-10 h-10 relative mb-2">
              <Image
                src="/skillflow-icon.png"
                alt="Skill Flow"
                fill
                className="object-contain"
              />
            </div>
            <h1 className="text-xl font-bold text-gray-900">
              Skill<span className="text-yellow-500">Flow</span>
            </h1>
            <p className="text-gray-600 text-xs mt-1">Welcome back!</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition text-sm text-gray-900"
                placeholder="john@example.com"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition text-sm text-gray-900"
                placeholder="Enter password"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded-lg text-xs">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-2 rounded-lg transition transform duration-300 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>

            {/* Forgot Password Link */}
            <div className="text-center">
              <Link href="/auth/forgot-password" className="text-yellow-600 hover:text-yellow-700 font-semibold text-xs">
                Forgot Password?
              </Link>
            </div>
          </form>

          {/* Divider */}
          <div className="relative my-3">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-2 bg-white text-gray-500">New here?</span>
            </div>
          </div>

          {/* Sign Up Link */}
          <Link href="/auth/register">
            <button
              type="button"
              className="w-full border-2 border-gray-900 text-gray-900 font-bold py-2 rounded-lg hover:bg-gray-900 hover:text-white transition duration-300 text-sm"
            >
              Create Account
            </button>
          </Link>

          {/* Back to Home */}
          <Link href="/">
            <button
              type="button"
              className="w-full text-gray-700 hover:text-yellow-600 font-medium transition text-xs mt-3"
            >
              ← Home
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
