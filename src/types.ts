export type UserRole = 'admin' | 'ustadz' | 'santri';

export interface User {
  id: string;
  email: string;
  name: string;
  nameArabic?: string; // For Arabic name representation
  role: UserRole;
  profilePic?: string;
  bio?: string;
  specialty?: string; // For Ustadz, e.g. "Fiqih, Tafsir"
  nis?: string;       // For Santri (Nomor Induk Santri)
  whatsapp?: string;  // Nomor WhatsApp
  angkatan?: string;  // Angkatan (Batch)
  tahunAjaran?: string; // Tahun Ajaran
  joinedAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answerIndex: number; // 0-based index of correct option
}

export interface Session {
  id: string;
  courseId: string;
  title: string;
  order: number;
  videoUrl: string; // YouTube or placeholder
  description: string;
  taskAttachmentName?: string;
  taskAttachmentUrl?: string;
  deadlineOffsetDays: number; // For assignment deadline calculation
  quiz: QuizQuestion[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number; // in Rupiah (IDR), 0 means free
  instructorId: string; // Ustadz User ID
  instructorName: string;
  image: string;
  status: 'published' | 'draft';
  sessions: Session[];
  paymentAccount?: string; // e.g. "Bank Syariah Indonesia (BSI) - 7722-1133-44 a.n. MAJELIS NUR MUHAMMAD"
}

export interface Enrollment {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  price: number;
  paymentStatus: 'unpaid' | 'pending' | 'paid';
  paymentProofUrl?: string; // simulated upload
  requestedAt: string;
  paidAt?: string;
  certificateUrl?: string;       // PDF Base64 or path uploaded by admin
  certificateFileName?: string;  // Name of PDF
  certificateUploadedAt?: string; // Upload date
}

export interface Attendance {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  sessionId: string;
  sessionTitle: string;
  status: 'hadir' | 'izin' | 'sakit' | 'alfa';
  markedAt: string;
}

export interface Submission {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  sessionId: string;
  sessionTitle: string;
  taskUrl: string;
  fileName: string;
  grade?: number; // 0 - 100
  feedback?: string;
  submittedAt: string;
}

export interface QuizAttempt {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  sessionId: string;
  sessionTitle: string;
  score: number; // 0 - 100
  attemptedAt: string;
}

export interface Note {
  id: string;
  studentId: string;
  courseId: string;
  courseTitle: string;
  sessionId: string;
  sessionTitle: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface QuestionQA {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  sessionId?: string;
  sessionTitle?: string;
  questionText: string;
  ustadzId: string;
  answerText?: string;
  answeredBy?: string; // Ustadz name
  askedAt: string;
  answeredAt?: string;
}

export interface Reminder {
  id: string;
  userId: string; // Target user or 'all'
  title: string;
  description: string;
  type: 'session' | 'deadline' | 'payment' | 'general';
  targetDate: string; // ISO string when it triggers or is scheduled for
  read: boolean;
  createdAt: string;
}
