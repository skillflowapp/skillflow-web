'use client';

import { useState } from 'react';
import Link from 'next/link';

async function uploadPdf(file: File) {
  const token = localStorage.getItem('auth_token');
  const formData = new FormData();
  formData.append('pdf', file);

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pdfs/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to upload PDF');
  }

  return response.json();
}

export default function UploadPdfPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const handleFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const response = await uploadPdf(file);
      setSuccess('PDF uploaded successfully! Processing will begin shortly.');
      console.log('Upload response:', response);

      setTimeout(() => {
        setSuccess('');
      }, 5000);
    } catch (err) {
      console.error('Upload error:', err);
      setError((err as Error).message || 'Failed to upload PDF');
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Upload PDF</h1>
        <p className="text-gray-600 mt-1">Upload PDF files to generate exam questions using AI</p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-700">{success}</p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-xl p-12 text-center transition ${
          dragActive
            ? 'border-yellow-500 bg-yellow-50'
            : 'border-gray-300 bg-white bg-opacity-90 backdrop-blur-sm'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="text-5xl mb-4">📄</div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Upload Your PDF</h3>
        <p className="text-gray-600 mb-6">
          Drag and drop your PDF here, or click to select a file
        </p>

        <label className="inline-block">
          <input
            type="file"
            accept=".pdf"
            onChange={handleChange}
            disabled={loading}
            className="hidden"
          />
          <span className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg transition cursor-pointer inline-block disabled:opacity-50">
            {loading ? '⏳ Uploading...' : '📁 Choose File'}
          </span>
        </label>

        <p className="text-gray-500 text-sm mt-4">
          Maximum file size: 10MB
        </p>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="font-semibold text-blue-900 mb-3">📋 What happens after upload?</h3>
        <ul className="space-y-2 text-blue-800 text-sm">
          <li>✓ System extracts text from your PDF using OCR</li>
          <li>✓ AI analyzes the content and key topics</li>
          <li>✓ You can use this PDF to generate exam questions</li>
          <li>✓ Processing typically takes 30-60 seconds</li>
          <li>✓ You'll be notified when processing is complete</li>
        </ul>
      </div>

      {/* Next Steps */}
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
        <h3 className="font-semibold text-purple-900 mb-3">📚 Next Steps</h3>
        <ol className="space-y-2 text-purple-800 text-sm list-decimal list-inside">
          <li>Upload your PDF (textbook, notes, or past paper)</li>
          <li>Create a new exam in your dashboard</li>
          <li>Use "Generate Questions" to create questions from this PDF</li>
          <li>Review and edit generated questions</li>
          <li>Publish your exam and generate access codes</li>
          <li>Share codes with students</li>
        </ol>
      </div>

      {/* Back Link */}
      <div className="flex gap-3">
        <Link href="/teacher/dashboard/create-exam">
          <button className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg transition">
            ➕ Create Exam
          </button>
        </Link>
        <Link href="/teacher/dashboard/my-exams">
          <button className="px-4 py-2 border-2 border-gray-300 text-gray-900 font-bold rounded-lg hover:bg-gray-100 transition">
            📚 My Exams
          </button>
        </Link>
      </div>
    </div>
  );
}
