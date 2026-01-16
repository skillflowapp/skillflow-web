'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { generateExamFromPdf, getExam, ApiError, Exam } from '@/lib/api';
import Link from 'next/link';

// First, let's add API function to get PDFs
async function getPdfs() {
  const token = localStorage.getItem('auth_token');
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pdfs`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) throw new Error('Failed to fetch PDFs');
  return response.json();
}

export default function GenerateQuestionsPage() {
  const router = useRouter();
  const params = useParams();
  const examId = parseInt(params.id as string);

  const [exam, setExam] = useState<Exam | null>(null);
  const [pdfs, setPdfs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [generationError, setGenerationError] = useState('');
  const [pollInterval, setPollInterval] = useState<NodeJS.Timeout | null>(null);
  
  const [formData, setFormData] = useState({
    pdf_upload_id: '',
    ai_prompt: '',
    number_of_questions: 10,
    question_types: 'mcq,short_answer',
  });
  const [pollCount, setPollCount] = useState(0); // Track polling attempts for exponential backoff

  useEffect(() => {
    fetchData();
  }, [examId]);

  // Poll for generation status with exponential backoff
  useEffect(() => {
    if (generating) {
      let currentPollCount = 0;
      const interval = setInterval(async () => {
        try {
          currentPollCount++;
          const response = await getExam(examId);
          setExam(response.exam);
          
          if (response.exam.generation_status === 'completed') {
            setGenerating(false);
            clearInterval(interval);
            setTimeout(() => {
              router.push(`/teacher/dashboard/edit-exam/${examId}`);
            }, 2000);
          } else if (response.exam.generation_status === 'failed') {
            setGenerating(false);
            setGenerationError(response.exam.generation_error || 'Generation failed');
            clearInterval(interval);
          }
        } catch (err) {
          console.error('Error polling exam status:', err);
        }
      }, 5000); // Poll every 5 seconds (increased from 3s to reduce server load)

      setPollInterval(interval);
      return () => clearInterval(interval);
    }
  }, [generating, examId, router]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const [examResponse, pdfsResponse] = await Promise.all([
        getExam(examId),
        getPdfs(),
      ]);
      setExam(examResponse.exam);
      setPdfs(pdfsResponse.pdfs?.data || pdfsResponse.pdfs || []);
    } catch (err) {
      console.error('Error fetching data:', err);
      if (err instanceof ApiError) {
        setError(err.message || 'Failed to load data');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'number_of_questions' ? parseInt(value) : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setGenerationError('');
    setGenerating(true);

    try {
      if (!formData.pdf_upload_id) {
        setError('Please select a PDF');
        setGenerating(false);
        return;
      }

      if (!formData.ai_prompt.trim()) {
        setError('Please enter an AI prompt');
        setGenerating(false);
        return;
      }

      if (formData.number_of_questions < 1 || formData.number_of_questions > 50) {
        setError('Number of questions must be between 1 and 50');
        setGenerating(false);
        return;
      }

      const response = await generateExamFromPdf(examId, {
        pdf_upload_id: parseInt(formData.pdf_upload_id),
        ai_prompt: formData.ai_prompt,
        number_of_questions: formData.number_of_questions,
        question_types: formData.question_types,
      });

      console.log('Generation started:', response);
    } catch (err) {
      console.error('Error generating questions:', err);
      setGenerating(false);
      if (err instanceof ApiError) {
        setError(err.message || 'Failed to generate questions');
      } else {
        setError('An unexpected error occurred');
      }
    }
  };

  if (loading || !exam) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (exam.status !== 'draft') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6">
        <h2 className="text-red-900 font-bold mb-2">Cannot Generate Questions</h2>
        <p className="text-red-800 mb-4">Questions can only be generated for draft exams.</p>
        <Link href="/teacher/dashboard/my-exams">
          <button className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg">
            Back to Exams
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Generate Questions from PDF</h1>
        <p className="text-gray-600 mt-1">
          Exam: <span className="font-semibold">{exam.title}</span>
        </p>
      </div>

      {/* Error Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {generationError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{generationError}</p>
        </div>
      )}

      {/* Generation Status */}
      {exam.generation_status === 'processing' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-center gap-3">
            <div className="animate-spin">⏳</div>
            <div>
              <h3 className="font-bold text-blue-900">Generating Questions...</h3>
              <p className="text-blue-800 text-sm">AI is processing your PDF. This may take a few moments. Please don't close this page.</p>
            </div>
          </div>
        </div>
      )}

      {/* Generation Form */}
      {!generating && exam.generation_status !== 'processing' && (
        <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-8 border border-gray-200">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* PDF Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Select PDF *
              </label>
              <select
                name="pdf_upload_id"
                value={formData.pdf_upload_id}
                onChange={handleChange}
                disabled={generating}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900"
              >
                <option value="">Choose a PDF...</option>
                {pdfs.map((pdf: any) => (
                  <option key={pdf.id} value={pdf.id}>
                    {pdf.filename} {pdf.status === 'processed' ? '✓' : `(${pdf.status})`}
                  </option>
                ))}
              </select>
              <p className="text-gray-600 text-sm mt-1">Select a PDF you've already uploaded</p>
              {pdfs.length === 0 && (
                <p className="text-red-600 text-sm mt-2">
                  No PDFs found. Please <Link href="/teacher/dashboard" className="text-yellow-500 hover:underline">upload a PDF first</Link>.
                </p>
              )}
            </div>

            {/* AI Prompt */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                AI Prompt *
              </label>
              <textarea
                name="ai_prompt"
                value={formData.ai_prompt}
                onChange={handleChange}
                placeholder="e.g., Generate questions about algebra, focusing on linear equations and quadratic functions. Include conceptual understanding and problem-solving."
                rows={4}
                disabled={generating}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900 placeholder-gray-500"
              />
              <p className="text-gray-600 text-sm mt-1">Describe what kind of questions you want the AI to generate</p>
            </div>

            {/* Number of Questions */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Number of Questions *
              </label>
              <input
                type="number"
                name="number_of_questions"
                value={formData.number_of_questions}
                onChange={handleChange}
                min="1"
                max="50"
                disabled={generating}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900"
              />
              <p className="text-gray-600 text-sm mt-1">How many questions to generate (1-50)</p>
            </div>

            {/* Question Types */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Question Types (comma-separated)
              </label>
              <input
                type="text"
                name="question_types"
                value={formData.question_types}
                onChange={handleChange}
                placeholder="mcq, short_answer, essay"
                disabled={generating}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900"
              />
              <p className="text-gray-600 text-sm mt-1">Types: mcq, short_answer, essay</p>
            </div>

            {/* Form Actions */}
            <div className="flex gap-4 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={generating || pdfs.length === 0}
                className="px-6 py-2 bg-purple-500 hover:bg-purple-600 text-white font-bold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generating ? '⏳ Generating...' : '🤖 Start Generation'}
              </button>

              <Link href={`/teacher/dashboard/edit-exam/${examId}`}>
                <button
                  type="button"
                  className="px-6 py-2 border-2 border-gray-300 text-gray-900 font-bold rounded-lg hover:bg-gray-100 transition"
                >
                  ← Back
                </button>
              </Link>
            </div>
          </form>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
        <h3 className="font-semibold text-purple-900 mb-3">🤖 How AI Generation Works</h3>
        <ul className="space-y-2 text-purple-800 text-sm">
          <li>✓ AI reads your PDF and extracts key topics</li>
          <li>✓ Based on your prompt, it generates relevant questions</li>
          <li>✓ Questions are added to your exam as draft</li>
          <li>✓ You can review, edit, or delete any generated questions</li>
          <li>✓ This process typically takes 30-60 seconds</li>
        </ul>
      </div>
    </div>
  );
}
