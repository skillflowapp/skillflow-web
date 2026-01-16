'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { getMe, UserProfile, ApiError, uploadProfilePicture, deleteProfilePicture, getImageUrl } from '@/lib/api';
import Link from 'next/link';

export default function StudentProfilePage() {
  const { user, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [imageError, setImageError] = useState(false);
  const router = useRouter();

  // Reset image error state when profile picture changes
  useEffect(() => {
    setImageError(false);
  }, [profile?.profile_picture]);

  const fetchProfile = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await getMe();
      setProfile(response.user);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message || 'Failed to load profile');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleProfilePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    setIsUploading(true);
    setError('');
    setUploadSuccess('');

    try {
      console.log('📸 Uploading profile picture:', file.name);
      const response = await uploadProfilePicture(file);
      setProfile(response.user);
      setUploadSuccess('Profile picture updated successfully!');
      setTimeout(() => setUploadSuccess(''), 3000);
    } catch (err) {
      console.error('Profile picture upload error:', err);
      if (err instanceof ApiError) {
        setError(`Upload failed: ${err.message}`);
      } else {
        setError('Failed to upload profile picture');
      }
    } finally {
      setIsUploading(false);
      // Reset file input
      e.target.value = '';
    }
  };

  const handleDeleteProfilePicture = async () => {
    if (!confirm('Are you sure you want to delete your profile picture?')) return;

    setIsDeleting(true);
    setError('');
    setUploadSuccess('');

    try {
      console.log('🗑️ Deleting profile picture');
      await deleteProfilePicture();
      // Refresh profile
      await fetchProfile();
      setUploadSuccess('Profile picture deleted successfully!');
      setTimeout(() => setUploadSuccess(''), 3000);
    } catch (err) {
      console.error('Profile picture delete error:', err);
      if (err instanceof ApiError) {
        setError(`Delete failed: ${err.message}`);
      } else {
        setError('Failed to delete profile picture');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.push('/auth/login');
      return;
    }

    if (!user.email_verified_at) {
      router.push(`/auth/verify-otp?email=${encodeURIComponent(user.email)}&from=login`);
      return;
    }

    fetchProfile();
  }, [user, authLoading, router]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-yellow-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-yellow-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <p className="text-red-600 font-medium mb-4">{error}</p>
          <Link
            href="/student/dashboard"
            className="inline-block px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-yellow-100 p-4 md:p-8">
      {/* Back Link */}
      <Link
        href="/student/dashboard"
        className="inline-flex items-center gap-2 text-gray-700 hover:text-gray-900 mb-6 font-medium"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Dashboard
      </Link>

      {/* Profile Card */}
      {profile && (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden max-w-2xl mx-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 px-8 py-12">
            <div className="flex flex-col items-center">
              {/* Profile Picture Section */}
              <div className="relative mb-4">
                <div className="w-24 h-24 rounded-full bg-white shadow-lg flex items-center justify-center text-4xl font-bold text-yellow-500 overflow-hidden">
                  {profile.profile_picture && !imageError ? (
                    <img 
                      src={getImageUrl(profile.profile_picture) || ''} 
                      alt={profile.name}
                      className="w-full h-full object-cover"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    getInitials(profile.name)
                  )}
                </div>
                
                {/* Upload/Delete Buttons */}
                <div className="absolute bottom-0 right-0 flex gap-1">
                  <label className="w-8 h-8 bg-blue-500 hover:bg-blue-600 rounded-full flex items-center justify-center cursor-pointer shadow-lg transition text-white">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 5v14m7-7H5" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePictureUpload}
                      disabled={isUploading}
                      className="hidden"
                    />
                  </label>
                  
                  {profile.profile_picture && (
                    <button
                      onClick={handleDeleteProfilePicture}
                      disabled={isDeleting}
                      className="w-8 h-8 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 rounded-full flex items-center justify-center shadow-lg transition text-white"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 13H5v-2h14v2z" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Messages */}
              {isUploading && <p className="text-white text-sm font-medium mb-3">Uploading...</p>}
              {isDeleting && <p className="text-white text-sm font-medium mb-3">Deleting...</p>}

              <h1 className="text-3xl font-bold text-white">{profile.name}</h1>
              <p className="text-yellow-100 text-sm mt-2">{profile.email}</p>
            </div>
          </div>

          {/* Content */}
          <div className="p-8">
            {/* Error/Success Messages */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            )}
            {uploadSuccess && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <p className="text-green-800 text-sm">{uploadSuccess}</p>
              </div>
            )}
            {/* Role Section */}
            <div className="mb-8">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Role Information</h2>
              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600 uppercase">Role</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                      {profile.roles[0]?.display_name || 'User'}
                    </p>
                    <p className="text-sm text-gray-600 mt-2">
                      {profile.roles[0]?.description || 'No description available'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Account Details */}
            <div className="mb-8">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Account Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Email */}
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Email Address</p>
                  <p className="text-gray-900 font-medium mt-2 break-all">{profile.email}</p>
                </div>

                {/* Email Status */}
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Email Status</p>
                  <div className="flex items-center gap-2 mt-2">
                    {profile.email_verified_at ? (
                      <>
                        <div className="w-3 h-3 bg-green-500 rounded-full" />
                        <span className="text-green-600 font-medium">Verified</span>
                      </>
                    ) : (
                      <>
                        <div className="w-3 h-3 bg-red-500 rounded-full" />
                        <span className="text-red-600 font-medium">Not Verified</span>
                      </>
                    )}
                  </div>
                </div>

                {/* User ID */}
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">User ID</p>
                  <p className="text-gray-900 font-mono font-medium mt-2">{profile.id}</p>
                </div>

                {/* Member Since */}
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Member Since</p>
                  <p className="text-gray-900 font-medium mt-2">{formatDate(profile.created_at)}</p>
                </div>

                {/* Last Updated */}
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Last Updated</p>
                  <p className="text-gray-900 font-medium mt-2">{formatDate(profile.updated_at)}</p>
                </div>

                {/* Verified Date */}
                {profile.email_verified_at && (
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Verified On</p>
                    <p className="text-gray-900 font-medium mt-2">{formatDate(profile.email_verified_at)}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Back Button */}
            <Link
              href="/student/dashboard"
              className="inline-block px-6 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition font-medium"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
