'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { getExams, Exam, ApiError, deleteExam } from '@/lib/api';
import Link from 'next/link';

export default function MyExamsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [exams, setExams] = useState<Exam[]>([]);
  const [examLoading, setExamLoading] = useState(true);
  const [examError, setExamError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user) {
      fetchExams();
    }
  }, [user]);

  const fetchExams = async () => {
    try {
      setExamLoading(true);
      setExamError('');
      const response = await getExams();
      setExams(response.exams.data || []);
    } catch (err) {
      console.error('Error fetching exams:', err);
      if (err instanceof ApiError) {
        setExamError(err.message || 'Failed to load exams');
      } else {
        setExamError('An unexpected error occurred');
      }
    } finally {
      setExamLoading(false);
    }
  };

  const handleDelete = async (examId: number, examTitle: string) => {
    if (!window.confirm(`Are you sure you want to delete "${examTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      setDeleteLoading(examId);
      setDeleteError('');
      await deleteExam(examId);
      setExams(exams.filter(e => e.id !== examId));
    } catch (err) {
      console.error('Error deleting exam:', err);
      if (err instanceof ApiError) {
        setDeleteError(err.message || 'Failed to delete exam');
      } else {
        setDeleteError('An unexpected error occurred');
      }
    } finally {
      setDeleteLoading(null);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Error Messages */}
      {examError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{examError}</p>
        </div>
      )}
      {deleteError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{deleteError}</p>
        </div>
      )}

      {/* Loading State */}
      {examLoading ? (
        <div className="flex items-center justify-center h-96">
          <p className="text-gray-500">Loading exams...</p>
        </div>
      ) : exams.length === 0 ? (
        <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-12 border border-gray-200 text-center">
          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Exams Yet</h3>
          <p className="text-gray-600 mb-6">Start creating your first exam to get started.</p>
          <Link href="/teacher/dashboard/create-exam">
            <button className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-lg transition inline-block">
              Create First Exam
            </button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {exams.map((exam) => (
            <div key={exam.id} className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-6 border border-gray-200 hover:border-yellow-300 transition">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{exam.title}</h3>
                  {exam.description && (
                    <p className="text-gray-600 text-sm mb-3">{exam.description}</p>
                  )}
                  <div className="flex flex-wrap gap-3 items-center">
                    {/* Status Badge */}
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      exam.status === 'published' 
                        ? 'bg-green-100 text-green-800'
                        : exam.status === 'draft'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {exam.status.charAt(0).toUpperCase() + exam.status.slice(1)}
                    </span>

                    {/* Generation Status */}
                    {exam.generation_status && exam.generation_status !== 'idle' && (
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        exam.generation_status === 'processing'
                          ? 'bg-blue-100 text-blue-800'
                          : exam.generation_status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {exam.generation_status === 'processing' && '⏳ Generating...'}
                        {exam.generation_status === 'completed' && '✓ Generated'}
                        {exam.generation_status === 'failed' && '✗ Generation Failed'}
                      </span>
                    )}

                    {/* Stats */}
                    <div className="flex gap-4 text-sm text-gray-600 ml-auto">
                      <span>📝 {exam.questions?.length || 0} Questions</span>
                      <span>⏱️ {exam.duration_minutes} min</span>
                      <span>⭐ {exam.total_marks} marks</span>
                      <span>🎯 Pass: {exam.passing_marks}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
                <Link href={`/teacher/dashboard/edit-exam/${exam.id}`}>
                  <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition">
                    ✏️ Edit
                  </button>
                </Link>

                {exam.status === 'draft' && (
                  <>
                    <Link href={`/teacher/dashboard/generate-questions/${exam.id}`}>
                      <button className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium transition">
                        🤖 Generate Questions
                      </button>
                    </Link>
                    <Link href={`/teacher/dashboard/add-questions/${exam.id}`}>
                      <button className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition">
                        ➕ Add Questions
                      </button>
                    </Link>
                  </>
                )}

                {exam.status === 'draft' && exam.questions && exam.questions.length > 0 && (
                  <Link href={`/teacher/dashboard/preview-exam/${exam.id}`}>
                    <button className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-sm font-medium transition">
                      👁️ Preview
                    </button>
                  </Link>
                )}

                {exam.status === 'published' && (
                  <>
                    <Link href={`/teacher/dashboard/exam-codes/${exam.id}`}>
                      <button className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium transition">
                        🔐 Access Codes
                      </button>
                    </Link>
                    <button className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-lg text-sm font-medium transition">
                      📥 Export PDF
                    </button>
                  </>
                )}

                {exam.status === 'draft' && (
                  <button
                    onClick={() => handleDelete(exam.id, exam.title)}
                    disabled={deleteLoading === exam.id}
                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition disabled:opacity-50"
                  >
                    {deleteLoading === exam.id ? '⏳ Deleting...' : '🗑️ Delete'}
                  </button>
                )}
              </div>

              {/* Generation Error */}
              {exam.generation_status === 'failed' && exam.generation_error && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                  <strong>Generation Error:</strong> {exam.generation_error}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
