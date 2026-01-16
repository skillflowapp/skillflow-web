const API_URL = process.env.NEXT_PUBLIC_API_URL;
// Extract the base URL without /api suffix for storage URLs
const STORAGE_BASE_URL = API_URL?.replace(/\/api\/?$/, '') || '';

console.log('🌐 [API] Configured API URL:', API_URL);
console.log('🌐 [API] Storage Base URL:', STORAGE_BASE_URL);
console.log('🌐 [API] Environment:', process.env.NEXT_PUBLIC_NODE_ENV || 'development');
console.log('🌐 [API] NEXT_PUBLIC_API_URL env var:', process.env.NEXT_PUBLIC_API_URL);

// Test if we're in browser
if (typeof window !== 'undefined') {
  console.log('🌐 [API] Running in browser');
  console.log('🌐 [API] Window location:', window.location.origin);
}

/**
 * Helper function to get the full URL for media files stored in backend
 * @param imagePath - Image path from backend (could be relative or absolute)
 * @returns Full URL to the image
 */
export function getImageUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;

  // If it's already a full URL (starts with http), return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // If it's a relative path starting with /, prepend the storage base URL
  if (imagePath.startsWith('/')) {
    return `${STORAGE_BASE_URL}${imagePath}`;
  }

  // Otherwise, assume it's a relative path from storage (e.g., profile-pictures/filename.jpg)
  return `${STORAGE_BASE_URL}/storage/${imagePath}`;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  role: 'student' | 'teacher';
}

export interface OTPVerification {
  email: string;
  otp_code: string;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  profile_picture: string | null;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
  roles: Array<{
    id: number;
    name: string;
    display_name: string;
    description: string;
    created_at: string;
    updated_at: string;
    pivot: {
      user_id: number;
      role_id: number;
    };
  }>;
}

export interface AuthResponse {
  message: string;
  token: string;
  token_type: string;
  user: {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    roles: Array<{ name: string }>;
    profile_picture: string | null;
  };
}

export interface ProfileResponse {
  message?: string;
  user: {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    profile_picture: string | null;
    roles: Array<{ 
      id?: number;
      name: string;
      display_name?: string;
      description?: string;
      created_at?: string;
      updated_at?: string;
      pivot?: {
        user_id: number;
        role_id: number;
      };
    }>;
    created_at?: string;
    updated_at?: string;
  };
}

export interface ProfilePictureResponse {
  message: string;
  profile_picture: string;
  profile_picture_url: string;
  user: ProfileResponse['user'];
}

export interface RegisterResponse {
  message: string;
  user: {
    id: number;
    name: string;
    email: string;
    roles: Array<{ name: string }>;
  };
}

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data.message || 'An error occurred',
      data.errors
    );
  }

  return data;
}

export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  return handleResponse<AuthResponse>(response);
}

export async function register(credentials: RegisterCredentials): Promise<RegisterResponse> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  return handleResponse<RegisterResponse>(response);
}

export async function sendEmailOTP(email: string): Promise<{ message: string }> {
  const response = await fetch(`${API_URL}/auth/send-email-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });

  return handleResponse<{ message: string }>(response);
}

export async function verifyEmailOTP(data: OTPVerification): Promise<{ message: string }> {
  const response = await fetch(`${API_URL}/auth/verify-email-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  return handleResponse<{ message: string }>(response);
}

export async function logout(): Promise<{ message: string }> {
  const token = localStorage.getItem('auth_token');
  const response = await fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  return handleResponse<{ message: string }>(response);
}

export async function getMe(): Promise<ProfileResponse> {
  const token = localStorage.getItem('auth_token');
  const response = await fetch(`${API_URL}/auth/me`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  return handleResponse<ProfileResponse>(response);
}

export async function sendPasswordResetOTP(email: string): Promise<{ message: string }> {
  const response = await fetch(`${API_URL}/auth/send-password-reset-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });

  return handleResponse<{ message: string }>(response);
}

export interface PasswordResetData {
  email: string;
  otp_code: string;
  new_password: string;
  new_password_confirmation: string;
}

export async function resetPasswordWithOTP(data: PasswordResetData): Promise<{ message: string }> {
  console.log('🔐 [API] Sending password reset request to:', `${API_URL}/auth/reset-password-otp`);
  console.log('🔐 [API] Request data:', data);
  
  try {
    const response = await fetch(`${API_URL}/auth/reset-password-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    console.log('🔐 [API] Response status:', response.status);
    console.log('🔐 [API] Response headers:', {
      'content-type': response.headers.get('content-type'),
      'access-control-allow-origin': response.headers.get('access-control-allow-origin'),
    });

    return handleResponse<{ message: string }>(response);
  } catch (fetchError) {
    console.error('🔐 [API] Fetch error:', fetchError);
    throw fetchError;
  }
}

export async function uploadProfilePicture(file: File): Promise<ProfilePictureResponse> {
  const token = localStorage.getItem('auth_token');
  const formData = new FormData();
  formData.append('profile_picture', file);

  console.log('📸 [API] Uploading profile picture:', file.name);

  try {
    const response = await fetch(`${API_URL}/auth/profile-picture`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    console.log('📸 [API] Upload response status:', response.status);

    return handleResponse<ProfilePictureResponse>(response);
  } catch (fetchError) {
    console.error('📸 [API] Upload error:', fetchError);
    throw fetchError;
  }
}

export async function deleteProfilePicture(): Promise<ProfileResponse> {
  const token = localStorage.getItem('auth_token');

  console.log('🗑️ [API] Deleting profile picture');

  try {
    const response = await fetch(`${API_URL}/auth/profile-picture`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('🗑️ [API] Delete response status:', response.status);

    return handleResponse<ProfileResponse>(response);
  } catch (fetchError) {
    console.error('🗑️ [API] Delete error:', fetchError);
    throw fetchError;
  }
}

export { ApiError };

// ========== PDF UPLOAD APIS ==========

export interface PdfUpload {
  id: number;
  user_id: number;
  filename: string;
  storage_path: string;
  status: 'pending' | 'processed' | 'failed';
  pages: number;
  extracted_text?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface GetPdfsResponse {
  pdfs: {
    data: PdfUpload[];
    current_page: number;
    from: number;
    to: number;
    total: number;
    per_page: number;
    last_page: number;
  };
}

export interface UploadPdfResponse {
  message: string;
  pdf: PdfUpload;
}

// Upload PDF
export async function uploadPdf(file: File): Promise<UploadPdfResponse> {
  const token = localStorage.getItem('auth_token');
  const formData = new FormData();
  formData.append('pdf', file);

  console.log('📄 [API] Uploading PDF:', file.name, 'Size:', file.size);

  try {
    const response = await fetch(`${API_URL}/pdfs/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    console.log('📄 [API] Upload response status:', response.status);

    return handleResponse<UploadPdfResponse>(response);
  } catch (fetchError) {
    console.error('📄 [API] Upload error:', fetchError);
    throw fetchError;
  }
}

// Get all PDFs
export async function getPdfs(): Promise<GetPdfsResponse> {
  const token = localStorage.getItem('auth_token');

  console.log('📚 [API] Fetching PDFs');

  try {
    const response = await fetch(`${API_URL}/pdfs`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('📚 [API] Get PDFs response status:', response.status);

    return handleResponse<GetPdfsResponse>(response);
  } catch (fetchError) {
    console.error('📚 [API] Get PDFs error:', fetchError);
    throw fetchError;
  }
}

// Get single PDF
export async function getPdf(pdfId: number): Promise<{ pdf: PdfUpload }> {
  const token = localStorage.getItem('auth_token');

  console.log('📄 [API] Fetching PDF:', pdfId);

  try {
    const response = await fetch(`${API_URL}/pdfs/${pdfId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('📄 [API] Get PDF response status:', response.status);

    return handleResponse<{ pdf: PdfUpload }>(response);
  } catch (fetchError) {
    console.error('📄 [API] Get PDF error:', fetchError);
    throw fetchError;
  }
}

// Delete PDF
export async function deletePdf(pdfId: number): Promise<{ message: string }> {
  const token = localStorage.getItem('auth_token');

  console.log('🗑️ [API] Deleting PDF:', pdfId);

  try {
    const response = await fetch(`${API_URL}/pdfs/${pdfId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('🗑️ [API] Delete PDF response status:', response.status);

    return handleResponse<{ message: string }>(response);
  } catch (fetchError) {
    console.error('🗑️ [API] Delete PDF error:', fetchError);
    throw fetchError;
  }
}

// ========== EXAM APIS ==========

export interface ExamQuestion {
  id: number;
  exam_id: number;
  question_number: number;
  type: 'mcq' | 'short_answer' | 'essay';
  question_text: string;
  marks: number;
  order: number;
  options?: string | null; // JSON string for MCQ options
  correct_answer?: string | null;
  model_answer?: string | null;
  explanation?: string | null;
}

export interface ExamCode {
  id: number;
  exam_id: number;
  code: string;
  max_attempts: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface Exam {
  id: number;
  teacher_id: number;
  title: string;
  description: string | null;
  duration_minutes: number;
  total_marks: number;
  passing_marks: number;
  status: 'draft' | 'published' | 'archived';
  generation_status?: 'idle' | 'processing' | 'completed' | 'failed';
  generation_error?: string | null;
  pdf_upload_id: number | null;
  show_answers_after: boolean;
  ai_prompt: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  pdfUpload?: any;
  questions?: ExamQuestion[];
  codes?: ExamCode[];
  sessions?: any[];
}

export interface CreateExamRequest {
  title: string;
  description?: string;
  duration_minutes: number;
  total_marks: number;
  passing_marks: number;
  pdf_upload_id?: number;
  show_answers_after?: boolean;
  ai_prompt?: Record<string, any>;
}

export interface CreateExamResponse {
  message: string;
  exam: Exam;
}

export interface GetExamsResponse {
  exams: {
    data: Exam[];
    current_page: number;
    from: number;
    to: number;
    total: number;
    per_page: number;
    last_page: number;
  };
}

export interface AddQuestionRequest {
  type: 'mcq' | 'short_answer' | 'essay';
  question_text: string;
  marks: number;
  options?: Array<{ text: string; isCorrect: boolean }>;
  correct_answer?: string;
  model_answer?: string;
  explanation?: string;
}

export interface AddQuestionResponse {
  message: string;
  question: ExamQuestion;
}

export interface GenerateFromPdfRequest {
  pdf_upload_id: number;
  ai_prompt: string;
  number_of_questions?: number;
  question_types?: string; // 'mcq,short_answer,essay'
}

export interface GenerateFromPdfResponse {
  message: string;
  exam: {
    id: number;
    title: string;
    generation_status: string;
  };
  status: string;
}

// Create exam
export async function createExam(data: CreateExamRequest): Promise<CreateExamResponse> {
  const token = localStorage.getItem('auth_token');
  
  console.log('📝 [API] Creating exam:', data);

  try {
    const response = await fetch(`${API_URL}/exams`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    console.log('📝 [API] Create exam response status:', response.status);

    return handleResponse<CreateExamResponse>(response);
  } catch (fetchError) {
    console.error('📝 [API] Create exam error:', fetchError);
    throw fetchError;
  }
}

// Get all exams
export async function getExams(): Promise<GetExamsResponse> {
  const token = localStorage.getItem('auth_token');

  console.log('📚 [API] Fetching exams');

  try {
    const response = await fetch(`${API_URL}/exams`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('📚 [API] Get exams response status:', response.status);

    return handleResponse<GetExamsResponse>(response);
  } catch (fetchError) {
    console.error('📚 [API] Get exams error:', fetchError);
    throw fetchError;
  }
}

// Get single exam
export async function getExam(examId: number): Promise<{ exam: Exam }> {
  const token = localStorage.getItem('auth_token');

  console.log('📖 [API] Fetching exam:', examId);

  try {
    const response = await fetch(`${API_URL}/exams/${examId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('📖 [API] Get exam response status:', response.status);

    return handleResponse<{ exam: Exam }>(response);
  } catch (fetchError) {
    console.error('📖 [API] Get exam error:', fetchError);
    throw fetchError;
  }
}

// Update exam
export async function updateExam(examId: number, data: Partial<CreateExamRequest>): Promise<{ message: string; exam: Exam }> {
  const token = localStorage.getItem('auth_token');

  console.log('✏️ [API] Updating exam:', examId, data);

  try {
    const response = await fetch(`${API_URL}/exams/${examId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    console.log('✏️ [API] Update exam response status:', response.status);

    return handleResponse<{ message: string; exam: Exam }>(response);
  } catch (fetchError) {
    console.error('✏️ [API] Update exam error:', fetchError);
    throw fetchError;
  }
}

// Delete exam
export async function deleteExam(examId: number): Promise<{ message: string }> {
  const token = localStorage.getItem('auth_token');

  console.log('🗑️ [API] Deleting exam:', examId);

  try {
    const response = await fetch(`${API_URL}/exams/${examId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('🗑️ [API] Delete exam response status:', response.status);

    return handleResponse<{ message: string }>(response);
  } catch (fetchError) {
    console.error('🗑️ [API] Delete exam error:', fetchError);
    throw fetchError;
  }
}

// Add question to exam
export async function addQuestionToExam(examId: number, data: AddQuestionRequest): Promise<AddQuestionResponse> {
  const token = localStorage.getItem('auth_token');

  console.log('❓ [API] Adding question to exam:', examId, data);

  try {
    const response = await fetch(`${API_URL}/exams/${examId}/questions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    console.log('❓ [API] Add question response status:', response.status);

    return handleResponse<AddQuestionResponse>(response);
  } catch (fetchError) {
    console.error('❓ [API] Add question error:', fetchError);
    throw fetchError;
  }
}

// Update question
export async function updateQuestion(examId: number, questionId: number, data: Partial<AddQuestionRequest>): Promise<{ message: string; question: ExamQuestion }> {
  const token = localStorage.getItem('auth_token');

  console.log('✏️ [API] Updating question:', examId, questionId, data);

  try {
    const response = await fetch(`${API_URL}/exams/${examId}/questions/${questionId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    console.log('✏️ [API] Update question response status:', response.status);

    return handleResponse<{ message: string; question: ExamQuestion }>(response);
  } catch (fetchError) {
    console.error('✏️ [API] Update question error:', fetchError);
    throw fetchError;
  }
}

// Delete question
export async function deleteQuestion(examId: number, questionId: number): Promise<{ message: string }> {
  const token = localStorage.getItem('auth_token');

  console.log('🗑️ [API] Deleting question:', examId, questionId);

  try {
    const response = await fetch(`${API_URL}/exams/${examId}/questions/${questionId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('🗑️ [API] Delete question response status:', response.status);

    return handleResponse<{ message: string }>(response);
  } catch (fetchError) {
    console.error('🗑️ [API] Delete question error:', fetchError);
    throw fetchError;
  }
}

// Generate exam from PDF
export async function generateExamFromPdf(examId: number, data: GenerateFromPdfRequest): Promise<GenerateFromPdfResponse> {
  const token = localStorage.getItem('auth_token');

  console.log('🤖 [API] Generating exam from PDF:', examId, data);

  try {
    const response = await fetch(`${API_URL}/exams/${examId}/generate-from-pdf`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    console.log('🤖 [API] Generate from PDF response status:', response.status);

    return handleResponse<GenerateFromPdfResponse>(response);
  } catch (fetchError) {
    console.error('🤖 [API] Generate from PDF error:', fetchError);
    throw fetchError;
  }
}

// Publish exam
export async function publishExam(examId: number): Promise<{ message: string; exam: Exam }> {
  const token = localStorage.getItem('auth_token');

  console.log('📢 [API] Publishing exam:', examId);

  try {
    const response = await fetch(`${API_URL}/exams/${examId}/publish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('📢 [API] Publish exam response status:', response.status);

    return handleResponse<{ message: string; exam: Exam }>(response);
  } catch (fetchError) {
    console.error('📢 [API] Publish exam error:', fetchError);
    throw fetchError;
  }
}

// Generate exam code
export async function generateExamCode(examId: number, data?: { max_attempts?: number; expires_at?: string }): Promise<{ message: string; code: string; exam_code: ExamCode }> {
  const token = localStorage.getItem('auth_token');

  console.log('🔐 [API] Generating exam code:', examId, data);

  try {
    const response = await fetch(`${API_URL}/exams/${examId}/generate-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data || {}),
    });

    console.log('🔐 [API] Generate code response status:', response.status);

    return handleResponse<{ message: string; code: string; exam_code: ExamCode }>(response);
  } catch (fetchError) {
    console.error('🔐 [API] Generate code error:', fetchError);
    throw fetchError;
  }
}

// Export exam as PDF
export async function exportExamPdf(examId: number, schoolName?: string): Promise<Blob> {
  const token = localStorage.getItem('auth_token');

  console.log('📄 [API] Exporting exam PDF:', examId);

  try {
    const queryParams = schoolName ? `?school_name=${encodeURIComponent(schoolName)}` : '';
    const response = await fetch(`${API_URL}/exams/${examId}/export${queryParams}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('📄 [API] Export PDF response status:', response.status);

    if (!response.ok) {
      throw new ApiError(response.status, 'Failed to export exam as PDF');
    }

    return await response.blob();
  } catch (fetchError) {
    console.error('📄 [API] Export PDF error:', fetchError);
    throw fetchError;
  }
}
