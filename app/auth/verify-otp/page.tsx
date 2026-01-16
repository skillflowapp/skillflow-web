'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { verifyEmailOTP, sendEmailOTP, ApiError } from '@/lib/api';

export default function VerifyOTPPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email');
  const fromLogin = searchParams.get('from') === 'login';

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [canResend, setCanResend] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (resendCountdown === 0 && !canResend) {
      setCanResend(true);
    }
  }, [resendCountdown, canResend]);

  if (!email) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-yellow-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-900 font-medium mb-4">Invalid verification link</p>
          <Link href="/auth/register" className="text-yellow-600 hover:text-yellow-700 font-bold">
            Back to Registration
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setIsLoading(true);

    try {
      await verifyEmailOTP({
        email: email,
        otp_code: otp,
      });

      setSuccess('Email verified successfully!');
      setTimeout(() => {
        if (fromLogin) {
          const user = JSON.parse(localStorage.getItem('auth_user') || '{}');
          const userRole = user.roles?.[0]?.name;
          router.push(userRole === 'teacher' ? '/teacher/dashboard' : '/student/dashboard');
        } else {
          router.push('/auth/login');
        }
      }, 2000);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || 'OTP verification failed');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setSuccess('');
    setCanResend(false);
    setResendCountdown(60);

    try {
      await sendEmailOTP(email);
      setSuccess('OTP resent to your email');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || 'Failed to resend OTP');
      }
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
          <div className="flex flex-col items-center mb-4">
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
            <p className="text-gray-600 text-xs mt-1">Verify email</p>
          </div>

          {/* Description */}
          <p className="text-center text-gray-600 text-sm mb-4">
            Code sent to <span className="font-bold text-gray-900 text-xs block">{email}</span>
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* OTP Input */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Code</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                placeholder="000000"
                className="w-full px-4 py-3 text-center text-xl font-bold tracking-widest rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition"
              />
              <p className="text-xs text-gray-500 mt-1">6-digit code from email</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded-lg text-xs">
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-3 py-2 rounded-lg text-xs">
                {success}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || otp.length !== 6}
              className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-2 rounded-lg transition transform duration-300 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {isLoading ? 'Verifying...' : 'Verify'}
            </button>
          </form>

          {/* Resend OTP */}
          <div className="text-center mt-3">
            {canResend ? (
              <button
                onClick={handleResend}
                className="text-yellow-600 hover:text-yellow-700 font-medium transition text-xs"
              >
                Resend OTP
              </button>
            ) : (
              <p className="text-gray-600 text-xs">
                Resend in <span className="font-bold text-yellow-600">{resendCountdown}s</span>
              </p>
            )}
          </div>

          {/* Back Link */}
          <Link href="/auth/register">
            <button
              type="button"
              className="w-full border-2 border-gray-300 text-gray-700 font-medium py-2 rounded-lg hover:bg-gray-50 transition text-sm mt-3"
            >
              Back
            </button>
          </Link>

          {/* Home Link */}
          <Link href="/">
            <button
              type="button"
              className="w-full text-gray-700 hover:text-yellow-600 font-medium transition text-xs mt-2"
            >
              ← Home
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
