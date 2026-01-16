'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createExam, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';

export default function CreateExamPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration_minutes: 60,
    total_marks: 100,
    passing_marks: 40,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'duration_minutes' || name === 'total_marks' || name === 'passing_marks' 
        ? parseInt(value) 
        : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validation
      if (!formData.title.trim()) {
        setError('Exam title is required');
        setLoading(false);
        return;
      }

      if (formData.duration_minutes < 5 || formData.duration_minutes > 480) {
        setError('Duration must be between 5 and 480 minutes');
        setLoading(false);
        return;
      }

      if (formData.total_marks < 1) {
        setError('Total marks must be at least 1');
        setLoading(false);
        return;
      }

      if (formData.passing_marks >= formData.total_marks) {
        setError('Passing marks must be less than total marks');
        setLoading(false);
        return;
      }

      const response = await createExam(formData);
      console.log('Exam created successfully:', response);

      // Redirect to edit exam page to add questions
      router.push(`/teacher/dashboard/edit-exam/${response.exam.id}`);
    } catch (err) {
      console.error('Error creating exam:', err);
      if (err instanceof ApiError) {
        setError(err.message || 'Failed to create exam');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Create Exam Form */}
      <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-8 border border-gray-200">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Exam Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Mathematics Final Exam"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900 placeholder-gray-500"
              disabled={loading}
            />
            <p className="text-gray-600 text-sm mt-1">Give your exam a descriptive title</p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Optional: Describe the exam, topics covered, instructions, etc."
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900 placeholder-gray-500"
              disabled={loading}
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Duration (minutes) *
            </label>
            <input
              type="number"
              name="duration_minutes"
              value={formData.duration_minutes}
              onChange={handleChange}
              min="5"
              max="480"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900"
              disabled={loading}
            />
            <p className="text-gray-600 text-sm mt-1">Exam duration in minutes (5-480)</p>
          </div>

          {/* Total Marks */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Total Marks *
            </label>
            <input
              type="number"
              name="total_marks"
              value={formData.total_marks}
              onChange={handleChange}
              min="1"
              max="1000"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900"
              disabled={loading}
            />
            <p className="text-gray-600 text-sm mt-1">Maximum marks for this exam</p>
          </div>

          {/* Passing Marks */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Passing Marks *
            </label>
            <input
              type="number"
              name="passing_marks"
              value={formData.passing_marks}
              onChange={handleChange}
              min="0"
              max={formData.total_marks - 1}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900"
              disabled={loading}
            />
            <p className="text-gray-600 text-sm mt-1">Marks required to pass</p>
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-6 border-t border-gray-200">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '⏳ Creating...' : '✓ Create Exam'}
            </button>

            <Link href="/teacher/dashboard/my-exams">
              <button
                type="button"
                className="px-6 py-2 border-2 border-gray-300 text-gray-900 font-bold rounded-lg hover:bg-gray-100 transition"
              >
                ← Cancel
              </button>
            </Link>
          </div>
        </form>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="font-semibold text-blue-900 mb-3">💡 What happens next?</h3>
        <ul className="space-y-2 text-blue-800 text-sm">
          <li>✓ Your exam will be created in draft status</li>
          <li>✓ You can add questions manually or generate them from PDF using AI</li>
          <li>✓ Preview your exam before publishing</li>
          <li>✓ Publish and generate access codes for students</li>
          <li>✓ Monitor submissions and grade student answers</li>
        </ul>
      </div>
    </div>
  );
}
