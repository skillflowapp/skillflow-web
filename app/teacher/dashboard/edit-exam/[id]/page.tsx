'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  getExam, 
  addQuestionToExam, 
  updateQuestion, 
  deleteQuestion, 
  publishExam,
  ApiError, 
  Exam,
  ExamQuestion 
} from '@/lib/api';
import Link from 'next/link';

export default function EditExamPage() {
  const router = useRouter();
  const params = useParams();
  const examId = parseInt(params.id as string);

  const [exam, setExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [publishLoading, setPublishLoading] = useState(false);
  const [addingQuestion, setAddingQuestion] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<number | null>(null);

  const [questionForm, setQuestionForm] = useState({
    type: 'mcq' as 'mcq' | 'short_answer' | 'essay',
    question_text: '',
    marks: 1,
    options: ['', '', '', ''],
    correct_answer: '',
    model_answer: '',
    explanation: '',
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

  const handleQuestionFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setQuestionForm({
      ...questionForm,
      [name]: name === 'marks' ? parseInt(value) : value,
    });
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...questionForm.options];
    newOptions[index] = value;
    setQuestionForm({
      ...questionForm,
      options: newOptions,
    });
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!questionForm.question_text.trim()) {
      setError('Question text is required');
      return;
    }

    if (questionForm.type === 'mcq') {
      const filledOptions = questionForm.options.filter(o => o.trim());
      if (filledOptions.length < 2) {
        setError('MCQ must have at least 2 options');
        return;
      }
      if (!questionForm.correct_answer) {
        setError('Please select the correct answer for MCQ');
        return;
      }
    } else if (questionForm.type === 'short_answer') {
      if (!questionForm.correct_answer.trim()) {
        setError('Correct answer is required for short answer');
        return;
      }
    }

    try {
      setAddingQuestion(true);
      const response = await addQuestionToExam(examId, {
        type: questionForm.type,
        question_text: questionForm.question_text,
        marks: questionForm.marks,
        options: questionForm.type === 'mcq' 
          ? questionForm.options.filter(o => o.trim())
          : undefined,
        correct_answer: questionForm.correct_answer || undefined,
        model_answer: questionForm.model_answer || undefined,
        explanation: questionForm.explanation || undefined,
      });

      // Reset form and refresh exam
      setQuestionForm({
        type: 'mcq',
        question_text: '',
        marks: 1,
        options: ['', '', '', ''],
        correct_answer: '',
        model_answer: '',
        explanation: '',
      });

      await fetchExam();
    } catch (err) {
      console.error('Error adding question:', err);
      if (err instanceof ApiError) {
        setError(err.message || 'Failed to add question');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setAddingQuestion(false);
    }
  };

  const handleDeleteQuestion = async (questionId: number) => {
    if (!window.confirm('Are you sure you want to delete this question?')) {
      return;
    }

    try {
      await deleteQuestion(examId, questionId);
      await fetchExam();
    } catch (err) {
      console.error('Error deleting question:', err);
      setError('Failed to delete question');
    }
  };

  const handlePublish = async () => {
    if (!exam || exam.questions?.length === 0) {
      setError('Exam must have at least one question');
      return;
    }

    if (!window.confirm('Publish this exam? Students will be able to take it once you generate access codes.')) {
      return;
    }

    try {
      setPublishLoading(true);
      setError('');
      const response = await publishExam(examId);
      console.log('Exam published:', response);
      await fetchExam();
      router.push(`/teacher/dashboard/exam-codes/${examId}`);
    } catch (err) {
      console.error('Error publishing exam:', err);
      if (err instanceof ApiError) {
        setError(err.message || 'Failed to publish exam');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setPublishLoading(false);
    }
  };

  if (loading || !exam) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const totalMarks = exam.questions?.reduce((sum, q) => sum + q.marks, 0) || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{exam.title}</h1>
        <div className="flex gap-4 mt-2">
          <span className="text-gray-600">📝 {exam.questions?.length || 0} Questions</span>
          <span className="text-gray-600">⭐ {totalMarks}/{exam.total_marks} Marks</span>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            exam.status === 'published' 
              ? 'bg-green-100 text-green-800'
              : 'bg-yellow-100 text-yellow-800'
          }`}>
            {exam.status.charAt(0).toUpperCase() + exam.status.slice(1)}
          </span>
        </div>
      </div>

      {/* Error Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Action Buttons */}
      {exam.status === 'draft' && (
        <div className="flex flex-wrap gap-3">
          <Link href={`/teacher/dashboard/generate-questions/${examId}`}>
            <button className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-medium transition">
              🤖 Generate from PDF
            </button>
          </Link>
          
          <button
            onClick={handlePublish}
            disabled={publishLoading || !exam.questions || exam.questions.length === 0}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {publishLoading ? '⏳ Publishing...' : '📢 Publish Exam'}
          </button>

          <Link href="/teacher/dashboard/my-exams">
            <button className="px-4 py-2 border-2 border-gray-300 text-gray-900 rounded-lg font-medium hover:bg-gray-100 transition">
              ← Back
            </button>
          </Link>
        </div>
      )}

      {/* Add Question Form */}
      {exam.status === 'draft' && (
        <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-8 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Question</h2>

          <form onSubmit={handleAddQuestion} className="space-y-6">
            {/* Question Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Question Type *
              </label>
              <select
                name="type"
                value={questionForm.type}
                onChange={handleQuestionFormChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900"
              >
                <option value="mcq">Multiple Choice (MCQ)</option>
                <option value="short_answer">Short Answer</option>
                <option value="essay">Essay</option>
              </select>
            </div>

            {/* Question Text */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Question *
              </label>
              <textarea
                name="question_text"
                value={questionForm.question_text}
                onChange={handleQuestionFormChange}
                placeholder="Enter the question text here"
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900 placeholder-gray-500"
              />
            </div>

            {/* Marks */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Marks *
              </label>
              <input
                type="number"
                name="marks"
                value={questionForm.marks}
                onChange={handleQuestionFormChange}
                min="1"
                max="100"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900"
              />
            </div>

            {/* MCQ Options */}
            {questionForm.type === 'mcq' && (
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Options *
                </label>
                <div className="space-y-2">
                  {questionForm.options.map((option, idx) => (
                    <input
                      key={idx}
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      placeholder={`Option ${idx + 1}`}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900 placeholder-gray-500"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Correct Answer */}
            {(questionForm.type === 'mcq' || questionForm.type === 'short_answer') && (
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Correct Answer *
                </label>
                {questionForm.type === 'mcq' ? (
                  <select
                    value={questionForm.correct_answer}
                    onChange={(e) => setQuestionForm({ ...questionForm, correct_answer: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900"
                  >
                    <option value="">Select correct answer...</option>
                    {questionForm.options.filter(o => o.trim()).map((option, idx) => (
                      <option key={idx} value={option}>{option}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={questionForm.correct_answer}
                    onChange={(e) => setQuestionForm({ ...questionForm, correct_answer: e.target.value })}
                    placeholder="Enter the correct answer"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900 placeholder-gray-500"
                  />
                )}
              </div>
            )}

            {/* Model Answer */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Model/Sample Answer (Optional)
              </label>
              <textarea
                value={questionForm.model_answer}
                onChange={(e) => setQuestionForm({ ...questionForm, model_answer: e.target.value })}
                placeholder="Provide a sample or model answer"
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900 placeholder-gray-500"
              />
            </div>

            {/* Explanation */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Explanation (Optional)
              </label>
              <textarea
                value={questionForm.explanation}
                onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                placeholder="Explain why the answer is correct"
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-gray-900 placeholder-gray-500"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={addingQuestion}
              className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {addingQuestion ? '⏳ Adding...' : '✓ Add Question'}
            </button>
          </form>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Questions ({exam.questions?.length || 0})</h2>

        {!exam.questions || exam.questions.length === 0 ? (
          <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-8 border border-gray-200 text-center">
            <p className="text-gray-600 mb-4">No questions added yet.</p>
            {exam.status === 'draft' && (
              <p className="text-gray-600">Add questions manually or generate them from a PDF.</p>
            )}
          </div>
        ) : (
          exam.questions.map((question, idx) => (
            <div key={question.id} className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-gray-900">
                    Q{idx + 1}. {question.question_text}
                  </h3>
                  <div className="flex gap-3 mt-2 text-sm text-gray-600">
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {question.type === 'mcq' ? 'MCQ' : question.type === 'short_answer' ? 'Short Answer' : 'Essay'}
                    </span>
                    <span>⭐ {question.marks} marks</span>
                  </div>
                </div>

                {exam.status === 'draft' && (
                  <button
                    onClick={() => handleDeleteQuestion(question.id)}
                    className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-sm font-medium transition"
                  >
                    🗑️ Delete
                  </button>
                )}
              </div>

              {/* MCQ Options */}
              {question.type === 'mcq' && question.options && (
                <div className="mt-4 pl-4 border-l-2 border-gray-300">
                  <p className="text-sm font-semibold text-gray-700 mb-2">Options:</p>
                  <ul className="space-y-1 text-sm">
                    {(typeof question.options === 'string' ? JSON.parse(question.options) : question.options).map((opt: string, i: number) => (
                      <li key={i} className={opt === question.correct_answer ? 'text-green-700 font-semibold' : 'text-gray-600'}>
                        {opt === question.correct_answer && '✓ '}{opt}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Correct Answer */}
              {question.correct_answer && (
                <p className="mt-3 text-sm">
                  <span className="font-semibold text-gray-700">Correct Answer: </span>
                  <span className="text-green-700">{question.correct_answer}</span>
                </p>
              )}

              {/* Model Answer */}
              {question.model_answer && (
                <p className="mt-2 text-sm">
                  <span className="font-semibold text-gray-700">Model Answer: </span>
                  <span className="text-gray-600">{question.model_answer}</span>
                </p>
              )}

              {/* Explanation */}
              {question.explanation && (
                <p className="mt-2 text-sm">
                  <span className="font-semibold text-gray-700">Explanation: </span>
                  <span className="text-gray-600">{question.explanation}</span>
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
