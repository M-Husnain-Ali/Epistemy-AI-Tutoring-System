export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  user_type: 'tutor' | 'student';
  profile_picture?: string;
  bio?: string;
  calendly_link?: string;
  specialties?: string;
  hourly_rate?: string;
  years_experience?: string;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  user: User;
  tokens: {
    access_token: string;
  };
  message: string;
}

export interface Session {
  id: number;
  title: string;
  transcript: string;
  video_file?: string;
  status: 'processing' | 'ai_completed' | 'under_review' | 'completed' | 'failed';
  is_shared: boolean;
  shared_at?: string;
  topics?: {
    main_topic?: string;
    main_subject?: string;
    subtopics: string[];
    complexity_level?: string;
    prerequisites?: string[];
    session_focus?: string;
  };
  summary?: string;
  progress_evaluation?: string;
  quiz_questions?: QuizQuestion[];
  ai_quiz_questions?: QuizQuestion[];
  feedback?: string;
  tutor: User;
  student?: User;
  files: SessionFile[];
  created_at: string;
  updated_at: string;
  has_ai_outputs: boolean;
  quiz_attempt?: {
    attempted: boolean;
    score?: number;
    completed_at?: string;
  };
}

export interface QuizQuestion {
  question: string;
  type: 'multiple_choice' | 'short_answer';
  options?: string[];
  correct_answer?: string;
  explanation?: string;
  sample_answer?: string;
}

export interface SessionFile {
  id: number;
  file: string;
  file_type: string;
  uploaded_at: string;
}

export interface QuizAttempt {
  id: number;
  session: Session;
  student: User;
  answers: any[];
  score?: number;
  completed_at: string;
}

export interface Payment {
  id: number;
  session: number;
  session_title: string;
  student: User;
  tutor: User;
  amount: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  payment_method: string;
  transaction_id?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  is_paid: boolean;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
} 