'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getPdfs, uploadPdf, deletePdf, ApiError, PdfUpload } from '@/lib/api';
import Link from 'next/link';

export default function ManagePdfsPage() {
  const { user, isLoading } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [pdfs, setPdfs] = useState<PdfUpload[]>([]);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [pdfError, setPdfError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [pollInterval, setPollInterval] = useState<NodeJS.Timeout | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (user) {
      fetchPdfs();
    }
  }, [user]);

  // Poll for PDF processing status
  useEffect(() => {
    const processingPdfs = pdfs.filter(p => p.status === 'pending');
    if (processingPdfs.length > 0) {
      const interval = setInterval(() => {
        fetchPdfs();
      }, 5000); // Poll every 5 seconds (reduced from 3s to lower server load)

      setPollInterval(interval);
      return () => clearInterval(interval);
    }
  }, [pdfs]);

  const fetchPdfs = async () => {
    try {
      setPdfLoading(true);
      setPdfError('');
      const response = await getPdfs();
      setPdfs(response.pdfs.data || []);
    } catch (err) {
      console.error('Error fetching PDFs:', err);
      if (err instanceof ApiError) {
        setPdfError(err.message || 'Failed to load PDFs');
      } else {
        setPdfError('An unexpected error occurred');
      }
    } finally {
      setPdfLoading(false);
    }
  };

  const handleUpload = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setUploadError('Please upload a PDF file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size must be less than 10MB');
      return;
    }

    try {
      setUploading(true);
      setUploadError('');
      setUploadSuccess('');

      const response = await uploadPdf(file);
      console.log('PDF uploaded:', response);

      setUploadSuccess(`"${file.name}" uploaded successfully! Processing will begin shortly.`);
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Refresh PDFs list
      await fetchPdfs();

      // Clear success message after 5 seconds
      setTimeout(() => {
        setUploadSuccess('');
      }, 5000);
    } catch (err) {
      console.error('Error uploading PDF:', err);
      if (err instanceof ApiError) {
        setUploadError(err.message || 'Failed to upload PDF');
      } else {
        setUploadError('An unexpected error occurred');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (pdfId: number, filename: string) => {
    if (!window.confirm(`Are you sure you want to delete "${filename}"? This action cannot be undone.`)) {
      return;
    }

    try {
      setDeleteLoading(pdfId);
      setDeleteError('');

      await deletePdf(pdfId);
      console.log('PDF deleted successfully');

      // Remove from list
      setPdfs(pdfs.filter(p => p.id !== pdfId));

      // Show success message
      setUploadSuccess(`"${filename}" deleted successfully`);
      setTimeout(() => {
        setUploadSuccess('');
      }, 3000);
    } catch (err) {
      console.error('Error deleting PDF:', err);
      if (err instanceof ApiError) {
        setDeleteError(err.message || 'Failed to delete PDF');
      } else {
        setDeleteError('An unexpected error occurred');
      }
    } finally {
      setDeleteLoading(null);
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
      handleUpload(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      handleUpload(files[0]);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Success Message */}
      {uploadSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-700">✓ {uploadSuccess}</p>
        </div>
      )}

      {/* Error Messages */}
      {uploadError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">✗ {uploadError}</p>
        </div>
      )}

      {deleteError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">✗ {deleteError}</p>
        </div>
      )}

      {pdfError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">✗ {pdfError}</p>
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
        <h3 className="text-xl font-bold text-gray-900 mb-2">Upload PDF</h3>
        <p className="text-gray-600 mb-6">
          Drag and drop your PDF here, or click to select
        </p>

        <label className="inline-block">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
          <span className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg transition cursor-pointer inline-block disabled:opacity-50">
            {uploading ? '⏳ Uploading...' : '📁 Choose PDF'}
          </span>
        </label>

        <p className="text-gray-500 text-sm mt-4">
          PDF up to 10MB • Processing takes 30-60 seconds
        </p>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="font-semibold text-blue-900 mb-3">💡 How It Works</h3>
        <ol className="space-y-2 text-blue-800 text-sm list-decimal list-inside">
          <li>Upload a PDF (textbook chapter, past paper, notes, etc.)</li>
          <li>System extracts text using OCR technology</li>
          <li>Processing typically takes 30-60 seconds</li>
          <li>When ready, you can use it to generate exam questions with AI</li>
          <li>AI reads your PDF and creates questions based on your prompt</li>
        </ol>
      </div>

      {/* PDFs List */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Your PDFs ({pdfs.length})
        </h2>

        {pdfLoading ? (
          <div className="flex items-center justify-center h-40">
            <p className="text-gray-500">Loading PDFs...</p>
          </div>
        ) : pdfs.length === 0 ? (
          <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-12 border border-gray-200 text-center">
            <p className="text-gray-600 mb-4">No PDFs uploaded yet.</p>
            <p className="text-gray-600 text-sm">Upload a PDF to get started with AI question generation.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {pdfs.map((pdf) => (
              <div key={pdf.id} className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">📄</span>
                      <div>
                        <h3 className="font-bold text-gray-900">{pdf.filename}</h3>
                        <p className="text-sm text-gray-600">
                          Uploaded {new Date(pdf.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center gap-3 mt-4 flex-wrap">
                      {pdf.status === 'pending' && (
                        <span className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                          <span className="inline-block w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                          Processing...
                        </span>
                      )}

                      {pdf.status === 'processed' && (
                        <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                          <span>✓</span>
                          Ready to Use
                        </span>
                      )}

                      {pdf.status === 'failed' && (
                        <span className="inline-flex items-center gap-2 px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                          <span>✗</span>
                          Processing Failed
                        </span>
                      )}

                      {/* Pages Count */}
                      {pdf.pages > 0 && (
                        <span className="text-sm text-gray-600">
                          📖 {pdf.pages} page{pdf.pages !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    {/* Error Message */}
                    {pdf.status === 'failed' && pdf.error_message && (
                      <p className="mt-3 text-sm text-red-700 bg-red-50 px-3 py-2 rounded">
                        {pdf.error_message}
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 flex-shrink-0">
                    {pdf.status === 'processed' && (
                      <Link href={`/teacher/dashboard/generate-questions?pdf_id=${pdf.id}`}>
                        <button className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition whitespace-nowrap">
                          Use in Exam →
                        </button>
                      </Link>
                    )}
                    <button
                      onClick={() => handleDelete(pdf.id, pdf.filename)}
                      disabled={deleteLoading === pdf.id}
                      className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition whitespace-nowrap disabled:opacity-50"
                    >
                      {deleteLoading === pdf.id ? '🗑️...' : '🗑️ Delete'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Workflow Guide */}
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
        <h3 className="font-semibold text-purple-900 mb-3">🎯 Next Steps</h3>
        <div className="space-y-3 text-purple-800 text-sm">
          <p className="font-semibold">After uploading a PDF:</p>
          <ol className="list-decimal list-inside space-y-1 ml-2">
            <li>PDF will be processed automatically</li>
            <li>Once status shows "Ready to Use", click "Use in Exam" or go to your exams</li>
            <li>Create a new exam or edit an existing one</li>
            <li>Click "Generate from PDF" button</li>
            <li>Select this PDF and describe the questions you want</li>
            <li>AI will generate questions instantly</li>
            <li>Review, edit, and publish your exam</li>
          </ol>
        </div>
      </div>

      {/* Quick Links */}
      <div className="flex gap-4">
        <Link href="/teacher/dashboard/create-exam">
          <button className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg transition">
            ➕ Create New Exam
          </button>
        </Link>
        <Link href="/teacher/dashboard/my-exams">
          <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg transition">
            📚 View My Exams
          </button>
        </Link>
      </div>
    </div>
  );
}
