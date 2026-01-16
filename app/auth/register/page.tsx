'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { register, ApiError } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<'role' | 'form'>('role');
  const [role, setRole] = useState<'student' | 'teacher' | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleSelect = (selectedRole: 'student' | 'teacher') => {
    setRole(selectedRole);
    setStep('form');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== passwordConfirmation) {
      setError('Passwords do not match');
      return;
    }

    if (!role) {
      setError('Please select a role');
      return;
    }

    setIsLoading(true);

    try {
      const response = await register({
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
        role,
      });

      if (role === 'student') {
        router.push(`/auth/verify-otp?email=${encodeURIComponent(email)}`);
      } else {
        router.push('/auth/login');
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || 'Registration failed');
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
        <div
          className="absolute w-72 h-72 blob-3 rounded-full"
          style={{
            background: 'radial-gradient(circle at 50% 50%, #fbbf24, #f59e0b)',
            top: '40%',
            left: '-5%',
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
            <p className="text-gray-600 text-xs mt-1">
              {step === 'role' ? 'Choose your role' : 'Create your account'}
            </p>
          </div>

          {/* Role Selection Step */}
          {step === 'role' && (
            <div className="space-y-3">
              <button
                onClick={() => handleRoleSelect('student')}
                className="w-full p-4 border-2 border-gray-300 rounded-lg hover:border-yellow-400 hover:bg-yellow-50 transition duration-300 text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 group-hover:bg-blue-200 flex items-center justify-center text-lg">
                    👨‍🎓
                  </div>
                  <div>
                    <p className="font-bold text-sm text-gray-900">Student</p>
                    <p className="text-xs text-gray-600">Learn and improve skills</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => handleRoleSelect('teacher')}
                className="w-full p-4 border-2 border-gray-300 rounded-lg hover:border-yellow-400 hover:bg-yellow-50 transition duration-300 text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 group-hover:bg-green-200 flex items-center justify-center text-lg">
                    👨‍🏫
                  </div>
                  <div>
                    <p className="font-bold text-sm text-gray-900">Teacher</p>
                    <p className="text-xs text-gray-600">Create and share courses</p>
                  </div>
                </div>
              </button>
            </div>
          )}

          {/* Registration Form Step */}
          {step === 'form' && (
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Name */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition text-sm text-gray-900"
                  placeholder="John Doe"
                />
              </div>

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
                  placeholder="Create password"
                />
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Confirm</label>
                <input
                  type="password"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition text-sm text-gray-900"
                  placeholder="Confirm password"
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded-lg text-xs">
                  {error}
                </div>
              )}

              {/* Role Display */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-xs text-gray-700">
                  <span className="font-medium">As:</span> <span className="capitalize font-bold text-yellow-600">{role}</span>
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-2 rounded-lg transition transform duration-300 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {isLoading ? 'Creating...' : 'Create Account'}
              </button>

              {/* Back Button */}
              <button
                type="button"
                onClick={() => {
                  setStep('role');
                  setRole(null);
                }}
                className="w-full border-2 border-gray-300 text-gray-700 font-medium py-2 rounded-lg hover:bg-gray-50 transition text-sm"
              >
                Back
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">
                {step === 'role' ? 'Already have an account?' : 'Already have an account?'}
              </span>
            </div>
          </div>

          {/* Login Link */}
          <Link href="/auth/login">
            <button
              type="button"
              className="w-full border-2 border-gray-900 text-gray-900 font-bold py-3 rounded-lg hover:bg-gray-900 hover:text-white transition duration-300"
            >
              Login
            </button>
          </Link>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Link href="/" className="text-gray-700 hover:text-yellow-600 font-medium transition">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
