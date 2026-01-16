'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { resetPasswordWithOTP, ApiError } from '@/lib/api';

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validation
      if (!email) {
        setError('Email is required');
        setLoading(false);
        return;
      }

      if (!otpCode) {
        setError('Please enter the verification code');
        setLoading(false);
        return;
      }

      if (otpCode.length !== 6) {
        setError('Verification code must be 6 digits');
        setLoading(false);
        return;
      }

      if (!password) {
        setError('Please enter a new password');
        setLoading(false);
        return;
      }

      if (password.length < 8) {
        setError('Password must be at least 8 characters');
        setLoading(false);
        return;
      }

      if (password !== confirmPassword) {
        setError('Passwords do not match');
        setLoading(false);
        return;
      }

      // Debug: Log the request payload
      const requestPayload = {
        email,
        otp_code: otpCode,
        new_password: password,
        new_password_confirmation: confirmPassword,
      };
      console.log('🔑 Password Reset Request Payload:', requestPayload);
      console.log('📍 API Endpoint: POST /auth/reset-password-otp');

      const response = await resetPasswordWithOTP(requestPayload);
      console.log('✅ Password Reset Response:', response);

      setSuccess(true);

      setTimeout(() => {
        router.push('/auth/login?message=Password reset successfully. Please login with your new password.');
      }, 2000);
    } catch (err) {
      // Debug: Log detailed error information
      console.error('❌ Password Reset Error:', err);
      console.error('Error Type:', err instanceof ApiError ? 'ApiError' : typeof err);
      
      if (err instanceof ApiError) {
        console.error('API Error Status:', err.status);
        console.error('API Error Message:', err.message);
        console.error('API Error Details:', err.errors);
        setError(`Error (${err.status}): ${err.message}`);
      } else if (err instanceof TypeError) {
        console.error('Network/CORS Error:', err.message);
        setError(`Network Error: ${err.message}`);
      } else if (err instanceof Error) {
        console.error('Error Message:', err.message);
        console.error('Error Stack:', err.stack);
        setError(err.message || 'An error occurred. Please try again.');
      } else {
        console.error('Unknown Error Type:', err);
        setError('An unexpected error occurred. Check browser console for details.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-white flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-yellow-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Reset Password</h1>
          <p className="text-gray-600 mb-6">Enter the code we sent and your new password.</p>

          {success ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <p className="text-green-800 font-medium">
                ✓ Password reset successfully!
              </p>
              <p className="text-green-700 text-sm mt-1">
                Redirecting to login page...
              </p>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-900 mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                disabled={loading || success}
              />
            </div>

            <div>
              <label htmlFor="otp" className="block text-sm font-semibold text-gray-900 mb-2">
                Verification Code
              </label>
              <input
                id="otp"
                type="text"
                placeholder="000000"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 text-center text-2xl tracking-widest focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                disabled={loading || success}
              />
              <p className="text-gray-500 text-xs mt-1">Check your email for the 6-digit code</p>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-900 mb-2">
                New Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                disabled={loading || success}
              />
              <p className="text-gray-500 text-xs mt-1">Minimum 8 characters</p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-900 mb-2">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                disabled={loading || success}
              />
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className={`w-full py-2 px-4 rounded-lg font-semibold transition-all ${
                loading || success
                  ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                  : 'bg-yellow-500 text-white hover:bg-yellow-600 active:scale-95'
              }`}
            >
              {loading ? 'Resetting Password...' : 'Reset Password'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              Back to{' '}
              <Link href="/auth/login" className="text-yellow-600 hover:text-yellow-700 font-semibold">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
