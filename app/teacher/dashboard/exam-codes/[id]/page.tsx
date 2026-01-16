'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getExam, generateExamCode, ApiError, Exam } from '@/lib/api';
import Link from 'next/link';

export default function ExamCodesPage() {
  const router = useRouter();
  const params = useParams();
  const examId = parseInt(params.id as string);

  const [exam, setExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);

  const [formData, setFormData] = useState({
    max_attempts: 1,
    expires_at: '',
  });

  useEffect(() => {
    fetchExam();
  }, [examId]);

  const fetchExam = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getExam(examId);
      setExam(response.exam);
    } catch (err) {
      console.error('Error fetching exam:', err);
      if (err instanceof ApiError) {
        setError(err.message || 'Failed to load exam');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'max_attempts' ? parseInt(value) : value,
    });
  };

  const handleGenerateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      setGenerating(true);
      await generateExamCode(examId, {
        max_attempts: formData.max_attempts,
        expires_at: formData.expires_at || undefined,
      });
      await fetchExam();
      setFormData({ max_attempts: 1, expires_at: '' });
    } catch (err) {
      console.error('Error generating code:', err);
      if (err instanceof ApiError) {
        setError(err.message || 'Failed to generate code');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setGenerating(false);
    }
  };

  if (loading || !exam) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Access Codes</h1>
        <p className="text-gray-600 mt-1">Exam: <span className="font-semibold">{exam.title}</span></p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Generate Code Form */}
      <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-8 border border-gray-200">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Generate New Access Code</h2>

        <form onSubmit={handleGenerateCode} className="space-y-6">
          {/* Max Attempts */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Max Attempts
            </label>
            <input
              type="number"
              name="max_attempts"
              value={formData.max_attempts}
              onChange={handleChange}
              min="1"
              max="100"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900"
            />
            <p className="text-gray-600 text-sm mt-1">How many times students can attempt with this code</p>
          </div>

          {/* Expiry Date */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Expiry Date (Optional)
            </label>
            <input
              type="datetime-local"
              name="expires_at"
              value={formData.expires_at}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900"
            />
            <p className="text-gray-600 text-sm mt-1">Leave empty for no expiry</p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={generating}
            className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generating ? '⏳ Generating...' : '🔐 Generate Code'}
          </button>
        </form>
      </div>

      {/* Existing Codes */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Active Codes ({exam.codes?.length || 0})</h2>

        {!exam.codes || exam.codes.length === 0 ? (
          <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-8 border border-gray-200 text-center">
            <p className="text-gray-600">No access codes generated yet.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {exam.codes.map((code) => (
              <div key={code.id} className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Access Code</p>
                    <p className="text-3xl font-bold text-yellow-600 font-mono">{code.code}</p>
                    <div className="flex gap-4 mt-3 text-sm text-gray-600">
                      <span>Attempts: {code.max_attempts}</span>
                      <span>Status: {code.is_active ? '✓ Active' : '✗ Inactive'}</span>
                      {code.expires_at && (
                        <span>Expires: {new Date(code.expires_at).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(code.code);
                      alert('Code copied to clipboard!');
                    }}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition"
                  >
                    📋 Copy Code
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Back Button */}
      <Link href="/teacher/dashboard/my-exams">
        <button className="px-4 py-2 border-2 border-gray-300 text-gray-900 rounded-lg font-medium hover:bg-gray-100 transition">
          ← Back to Exams
        </button>
      </Link>
    </div>
  );
}
