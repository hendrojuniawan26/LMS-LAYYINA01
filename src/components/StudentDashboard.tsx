import React, { useState } from "react";
import { compressImage } from "../utils/imageCompressor";
import { User, Course, Enrollment, Attendance, Submission, QuizAttempt, Note, QuestionQA, Reminder } from "../types";
import { BookOpen, Award, FileText, CheckCircle2, MessageCircle, FileCheck, Star, Users, Video, Calendar, ArrowRight, Download, Save, Send, Trash, Edit, Check, HelpCircle, GraduationCap, RefreshCw, X } from "lucide-react";

interface StudentDashboardProps {
  user: User;
  courses: Course[];
  enrollments: Enrollment[];
  attendances: Attendance[];
  submissions: Submission[];
  quizAttempts: QuizAttempt[];
  notes: Note[];
  questionsQA: QuestionQA[];
  rankings: any[];
  reminders: Reminder[];
  onEnroll: (courseId: string, courseTitle: string, price: number) => Promise<void>;
  onUploadProof: (enrollmentId: string, proofUrl: string) => Promise<void>;
  onMarkAttendance: (courseId: string, sessionId: string, sessionTitle: string, status: 'hadir' | 'izin' | 'sakit') => Promise<void>;
  onSubmitTask: (courseId: string, sessionId: string, sessionTitle: string, taskUrl: string, fileName: string) => Promise<void>;
  onSubmitQuizAttempt: (courseId: string, sessionId: string, sessionTitle: string, score: number) => Promise<void>;
  onSaveNote: (note: any) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  onAskQuestion: (courseId: string, courseTitle: string, sessionId: string, sessionTitle: string, questionText: string, ustadzId: string) => Promise<void>;
  onUpdateUser: (id: string, userObj: any) => Promise<{ success: boolean; user?: User; message?: string }>;
}

export default function StudentDashboard({
  user,
  courses,
  enrollments,
  attendances,
  submissions,
  quizAttempts,
  notes,
  questionsQA,
  rankings,
  reminders,
  onEnroll,
  onUploadProof,
  onMarkAttendance,
  onSubmitTask,
  onSubmitQuizAttempt,
  onSaveNote,
  onDeleteNote,
  onAskQuestion,
  onUpdateUser
}: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'classes' | 'learning' | 'qa' | 'notes' | 'profile'>('dashboard');
  
  // Selection of active course for learning
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  // States for homework file upload simulation
  const [homeworkFile, setHomeworkFile] = useState<string>('');
  const [homeworkPdfBase64, setHomeworkPdfBase64] = useState<string>('');
  
  // States for interactive quiz in sessions
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // Note editor states
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  // Ask question states
  const [qaCourseId, setQaCourseId] = useState('');
  const [qaQuestion, setQaQuestion] = useState('');

  // Enroll and payment states
  const [showReceiptModal, setShowReceiptModal] = useState<string | null>(null); // holds enrollment id

  // Edit Profile States
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [profileName, setProfileName] = useState(user.name || '');
  const [profileArabic, setProfileArabic] = useState(user.nameArabic || '');
  const [profileEmail, setProfileEmail] = useState(user.email || '');
  const [profilePassword, setProfilePassword] = useState('');
  const [profileBio, setProfileBio] = useState(user.bio || '');
  const [profilePic, setProfilePic] = useState(user.profilePic || '');
  const [profileWhatsapp, setProfileWhatsapp] = useState(user.whatsapp || '');
  const [showCertModalCourse, setShowCertModalCourse] = useState<Course | null>(null);

  const handleUpdateStudentProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      name: profileName,
      nameArabic: profileArabic,
      email: profileEmail,
      bio: profileBio,
      profilePic: profilePic,
      whatsapp: profileWhatsapp
    };
    if (profilePassword) {
      payload.password = profilePassword;
    }
    const res = await onUpdateUser(user.id, payload);
    if (res.success) {
      alert("Profil Anda berhasil diperbarui!");
      setProfilePassword('');
      setShowEditProfileModal(false);
    }
  };

  // Helper getters
  const myEnrollments = enrollments.filter(e => e.studentId === user.id);
  const isEnrolled = (courseId: string) => myEnrollments.some(e => e.courseId === courseId);
  const getEnrollmentStatus = (courseId: string) => {
    const enr = myEnrollments.find(e => e.courseId === courseId);
    return enr ? enr.paymentStatus : 'none';
  };
  const getEnrollment = (courseId: string) => myEnrollments.find(e => e.courseId === courseId);

  const activeCourse = courses.find(c => c.id === selectedCourseId);
  const activeSession = activeCourse?.sessions.find(s => s.id === selectedSessionId) || activeCourse?.sessions[0];

  // Calculations for dashboard stats
  const countEnrolledClasses = myEnrollments.filter(e => e.paymentStatus === 'paid').length;
  const countAttended = attendances.filter(a => a.studentId === user.id && a.status === 'hadir').length;
  const countCompletedQuiz = quizAttempts.filter(q => q.studentId === user.id).length;
  const countUploadedSubmissions = submissions.filter(s => s.studentId === user.id).length;
  const countCompletedTasks = countCompletedQuiz + countUploadedSubmissions;
  const countPersonalNotes = notes.filter(n => n.studentId === user.id).length;
  const countFilesAndNotes = countUploadedSubmissions + countPersonalNotes;

  const handleEnrollClick = async (course: Course) => {
    await onEnroll(course.id, course.title, course.price);
  };

  const handleUploadReceiptSubmit = async (e: React.FormEvent, enrollmentId: string) => {
    e.preventDefault();
    await onUploadProof(enrollmentId, "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=300&h=400&q=80"); // simulated image URL
    setShowReceiptModal(null);
  };

  const handleAttendanceClick = async (status: 'hadir' | 'izin' | 'sakit') => {
    if (!activeCourse || !activeSession) return;
    await onMarkAttendance(activeCourse.id, activeSession.id, activeSession.title, status);
  };

  const handleHomeworkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse || !activeSession || !homeworkFile) return;
    await onSubmitTask(activeCourse.id, activeSession.id, activeSession.title, homeworkPdfBase64 || "#", homeworkFile);
    setHomeworkFile('');
    setHomeworkPdfBase64('');
    alert("Masya Allah! Berkas tugas PDF berhasil dikumpulkan ke ustadz pembina.");
  };

  const handleQuizAnswerSelect = (questionId: string, optionIdx: number) => {
    setQuizAnswers(prev => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleQuizSubmit = async () => {
    if (!activeSession || !activeCourse) return;
    let correctCount = 0;
    activeSession.quiz.forEach(q => {
      if (quizAnswers[q.id] === q.answerIndex) {
        correctCount++;
      }
    });
    const finalScore = Math.round((correctCount / activeSession.quiz.length) * 100);
    setQuizScore(finalScore);
    setQuizSubmitted(true);
    await onSubmitQuizAttempt(activeCourse.id, activeSession.id, activeSession.title, finalScore);
  };

  const handleSaveNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse || !activeSession || !noteTitle || !noteContent) return;
    await onSaveNote({
      id: editingNoteId || undefined,
      studentId: user.id,
      courseId: activeCourse.id,
      courseTitle: activeCourse.title,
      sessionId: activeSession.id,
      sessionTitle: activeSession.title,
      title: noteTitle,
      content: noteContent
    });
    setNoteTitle('');
    setNoteContent('');
    setEditingNoteId(null);
  };

  const handleAskQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaCourseId || !qaQuestion) return;
    const course = courses.find(c => c.id === qaCourseId);
    if (!course) return;
    await onAskQuestion(course.id, course.title, "", "Pertanyaan Umum", qaQuestion, course.instructorId);
    setQaQuestion('');
    setQaCourseId('');
    alert("Alhamdulillah! Pertanyaan Anda dikirimkan ke Ustadz. Anda akan mendapat pengingat otomatis jika ustadz menjawab.");
  };

  const hasPassedCourse = (courseId: string) => {
    // A course is passed if all sessions have a quiz attempt score >= 75
    const course = courses.find(c => c.id === courseId);
    if (!course) return false;
    const sessionIds = course.sessions.map(s => s.id);
    if (sessionIds.length === 0) return false;

    // Check if there is an attempt for all sessionIds with score >= 75
    const passesAll = sessionIds.every(sid => {
      const attempts = quizAttempts.filter(q => q.studentId === user.id && q.sessionId === sid);
      return attempts.some(att => att.score >= 75);
    });
    return passesAll;
  };

  const getCompletedCourseCertificates = () => {
    return courses.filter(c => hasPassedCourse(c.id));
  };

  const getCertificateItems = () => {
    const items: Array<{ course: Course; enrollment?: Enrollment }> = [];
    courses.forEach(course => {
      const enr = enrollments.find(e => e.studentId === user.id && e.courseId === course.id && e.paymentStatus === 'paid');
      const isCompleted = hasPassedCourse(course.id);
      const hasUploadedCert = enr && !!enr.certificateUrl;
      if (isCompleted || hasUploadedCert) {
        items.push({ course, enrollment: enr });
      }
    });
    return items;
  };

  return (
    <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-24 md:pb-28" id="santri-dashboard-container">
      
      {/* Bottom Floating Navigation Dock (Sticky/Fixed at bottom for Mobile & Desktop) */}
      <div className="fixed bottom-0 md:bottom-4 left-0 md:left-1/2 md:-translate-x-1/2 w-full md:max-w-2xl bg-white/95 backdrop-blur-md border-t md:border border-slate-200/80 shadow-[0_-10px_30px_-5px_rgba(0,0,0,0.1)] md:shadow-xl md:rounded-2xl z-40 px-2 py-2 flex justify-around items-center transition-all">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center py-1.5 px-2.5 text-[9px] sm:text-[10px] font-bold rounded-xl transition-all cursor-pointer grow shrink-0 ${
            activeTab === 'dashboard'
              ? 'text-emerald-900 font-black scale-105'
              : 'text-slate-500 hover:text-emerald-800'
          }`}
          id="tab-student-home"
        >
          <BookOpen className={`h-5 w-5 mb-1 transition-transform ${activeTab === 'dashboard' ? 'text-emerald-800 scale-110 font-bold' : 'text-slate-400'}`} />
          <span>Dasbor</span>
        </button>

        <button
          onClick={() => { setActiveTab('classes'); setSelectedCourseId(null); }}
          className={`flex flex-col items-center justify-center py-1.5 px-2.5 text-[9px] sm:text-[10px] font-bold rounded-xl transition-all cursor-pointer grow shrink-0 ${
            activeTab === 'classes'
              ? 'text-emerald-900 font-black scale-105'
              : 'text-slate-500 hover:text-emerald-800'
          }`}
          id="tab-student-catalog"
        >
          <GraduationCap className={`h-5 w-5 mb-1 transition-transform ${activeTab === 'classes' ? 'text-emerald-800 scale-110 font-bold' : 'text-slate-400'}`} />
          <span>Katalog</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('learning');
            if (!selectedCourseId) {
              const paidEnroll = myEnrollments.find(e => e.paymentStatus === "paid");
              if (paidEnroll) {
                setSelectedCourseId(paidEnroll.courseId);
                const crs = courses.find(c => c.id === paidEnroll.courseId);
                if (crs && crs.sessions.length > 0) {
                  setSelectedSessionId(crs.sessions[0].id);
                }
              }
            }
          }}
          className={`flex flex-col items-center justify-center py-1.5 px-2.5 text-[9px] sm:text-[10px] font-bold rounded-xl transition-all cursor-pointer grow shrink-0 ${
            activeTab === 'learning'
              ? 'text-emerald-900 font-black scale-105'
              : 'text-slate-500 hover:text-emerald-800'
          }`}
          id="tab-student-classroom"
        >
          <Video className={`h-5 w-5 mb-1 transition-transform ${activeTab === 'learning' ? 'text-emerald-800 scale-110 font-bold' : 'text-slate-400'}`} />
          <span>Belajar</span>
        </button>

        <button
          onClick={() => setActiveTab('qa')}
          className={`flex flex-col items-center justify-center py-1.5 px-2.5 text-[9px] sm:text-[10px] font-bold rounded-xl transition-all cursor-pointer grow shrink-0 ${
            activeTab === 'qa'
              ? 'text-emerald-900 font-black scale-105'
              : 'text-slate-500 hover:text-emerald-800'
          }`}
          id="tab-student-qa"
        >
          <MessageCircle className={`h-5 w-5 mb-1 transition-transform ${activeTab === 'qa' ? 'text-emerald-800 scale-110 font-bold' : 'text-slate-400'}`} />
          <span>Tanya</span>
        </button>

        <button
          onClick={() => setActiveTab('notes')}
          className={`flex flex-col items-center justify-center py-1.5 px-2.5 text-[9px] sm:text-[10px] font-bold rounded-xl transition-all cursor-pointer grow shrink-0 ${
            activeTab === 'notes'
              ? 'text-emerald-900 font-black scale-105'
              : 'text-slate-500 hover:text-emerald-800'
          }`}
          id="tab-student-notes"
        >
          <FileText className={`h-5 w-5 mb-1 transition-transform ${activeTab === 'notes' ? 'text-emerald-800 scale-110 font-bold' : 'text-slate-400'}`} />
          <span>Catatan</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center justify-center py-1.5 px-2.5 text-[9px] sm:text-[10px] font-bold rounded-xl transition-all cursor-pointer grow shrink-0 ${
            activeTab === 'profile'
              ? 'text-emerald-900 font-black scale-105'
              : 'text-slate-500 hover:text-emerald-800'
          }`}
          id="tab-student-profile"
        >
          <Award className={`h-5 w-5 mb-1 transition-transform ${activeTab === 'profile' ? 'text-emerald-800 scale-110 font-bold' : 'text-slate-400'}`} />
          <span>Profil</span>
        </button>
      </div>

      {/* VIEW 1: Main Dashboard (Dasbor Ringkasan) */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8 animate-fadeIn">
          {/* Greeting Box */}
          <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-300">Selamat Belajar</span>
              <h1 className="text-2xl sm:text-3xl font-black mt-1">Marhaban, {user.name}</h1>
              <p className="text-emerald-100 text-xs sm:text-sm mt-1.5 max-w-xl">
                Alhamdulillah, hari ini Anda telah terdaftar sebagai santri aktif di Portal Khalifah. Mari raih keberkahan dengan mempelajari syariat Islam secara terukur dan sanad yang jelas.
              </p>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-center sm:text-right min-w-[150px]">
              <span className="text-[10px] text-emerald-200 block uppercase font-bold tracking-wider">NIS Santri</span>
              <span className="text-lg font-black tracking-wider block font-mono">{user.nis || "SR-2026-XXXX"}</span>
            </div>
          </div>

          {/* Core Stats Overview */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="card-polished flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 hover:border-emerald-200 transition-all">
              <div className="bg-emerald-50 text-emerald-700 p-3.5 rounded-xl border border-emerald-100 shrink-0">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Kelas Diikuti</span>
                <span className="text-xl font-black text-slate-800 block mt-0.5">{countEnrolledClasses} Kelas</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Sanad terdaftar</span>
              </div>
            </div>

            <div className="card-polished flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 hover:border-amber-200 transition-all">
              <div className="bg-amber-50 text-amber-700 p-3.5 rounded-xl border border-amber-100 shrink-0">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Tugas Selesai</span>
                <span className="text-xl font-black text-slate-800 block mt-0.5">{countCompletedTasks} Tugas</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">{countCompletedQuiz} Kuis | {countUploadedSubmissions} Submisi</span>
              </div>
            </div>

            <div className="card-polished flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 hover:border-teal-200 transition-all">
              <div className="bg-teal-50 text-teal-700 p-3.5 rounded-xl border border-teal-100 shrink-0">
                <Calendar className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Kehadiran Sesi</span>
                <span className="text-xl font-black text-slate-800 block mt-0.5">{countAttended} Hadir</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Sesi santri aktif</span>
              </div>
            </div>

            <div className="card-polished flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 hover:border-indigo-200 transition-all">
              <div className="bg-indigo-50 text-indigo-700 p-3.5 rounded-xl border border-indigo-100 shrink-0">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Berkas & Catatan</span>
                <span className="text-xl font-black text-slate-800 block mt-0.5">{countFilesAndNotes} Berkas</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">{countUploadedSubmissions} File | {countPersonalNotes} Catatan</span>
              </div>
            </div>
          </div>

          {/* Quick Schedule Reminders and Leaderboard */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Automatic Reminder Section */}
            <div className="lg:col-span-2 card-polished space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                  <Calendar className="h-4.5 w-4.5 text-emerald-800" /> Pengingat Otomatis & Jadwal Kelas
                </h3>
                <span className="text-[10px] text-slate-400 font-bold font-mono">Real-time Scheduler</span>
              </div>

              {reminders.filter(r => r.userId === user.id).length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-10">Tidak ada agenda atau tenggat waktu dekat.</p>
              ) : (
                <div className="space-y-3.5">
                  {reminders.filter(r => r.userId === user.id).slice(0, 3).map((r) => (
                    <div key={r.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors flex items-start gap-3">
                      <div className="mt-0.5">
                        {r.type === 'session' ? (
                          <span className="h-2 w-2 rounded-full bg-emerald-600 block ring-4 ring-emerald-50" />
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-amber-600 block ring-4 ring-amber-50" />
                        )}
                      </div>
                      <div className="flex-1">
                        <span className="font-bold text-xs text-slate-900 leading-tight block">{r.title}</span>
                        <p className="text-xs text-slate-600 mt-1">{r.description}</p>
                        <span className="text-[10px] text-slate-400 block mt-2 font-bold font-mono">
                          Target: {new Date(r.targetDate).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Leaderboard / Ranking */}
            <div className="lg:col-span-1 card-polished space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                  <Users className="h-4.5 w-4.5 text-emerald-800" /> Klasemen Poin Santri
                </h3>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-full">Top Santri</span>
              </div>

              {rankings.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-10">Belum ada peringkat.</p>
              ) : (
                <div className="space-y-3">
                  {rankings.slice(0, 5).map((rank, idx) => {
                    const isMe = rank.studentId === user.id;
                    return (
                      <div key={rank.studentId} className={`p-2.5 rounded-xl flex items-center justify-between text-xs transition-all ${
                        isMe ? 'bg-emerald-50/60 border border-emerald-100 shadow-sm' : 'hover:bg-slate-50'
                      }`}>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono font-black text-slate-400 w-4 text-center">{idx + 1}</span>
                          <img
                            src={rank.profilePic || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80"}
                            alt={rank.studentName}
                            className="h-8 w-8 rounded-full object-cover border border-slate-200"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <span className={`font-bold block ${isMe ? 'text-emerald-950' : 'text-slate-800'}`}>{rank.studentName}</span>
                            <span className="text-[9px] text-slate-400 block font-mono">NIS: {rank.nis}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-black text-emerald-800 block text-xs">{rank.totalPoints} Pts</span>
                          <span className="text-[9px] text-slate-400 block">Absen: {rank.attendanceCount}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* VIEW 2: Course Catalog (Katalog Kelas) */}
      {activeTab === 'classes' && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Katalog Program Studi Islam</h2>
            <p className="text-xs text-gray-500 mt-1">
              Temukan berbagai pilihan materi kajian mendalam dan beli akses secara terintegrasi dengan mengunggah bukti administrasi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => {
              const payStatus = getEnrollmentStatus(course.id);
              const enroll = getEnrollment(course.id);
              
              return (
                <div key={course.id} className="bg-white rounded-2xl border border-slate-200 hover:border-emerald-300 hover:shadow-xl hover:shadow-slate-100/50 transition-all duration-300 overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="h-44 w-full relative">
                      <img
                        src={course.image}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 right-3 bg-emerald-950/80 backdrop-blur-md text-emerald-100 text-[10px] font-bold px-2.5 py-1 rounded-lg">
                        {course.category}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-extrabold text-slate-800 text-base leading-snug">{course.title}</h3>
                      <p className="text-xs text-emerald-800 mt-1 font-semibold">Ustadz: {course.instructorName}</p>
                      <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">{course.description}</p>
                    </div>
                  </div>

                  <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex flex-col gap-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-bold">{course.sessions.length} Sesi Pertemuan</span>
                      <span className="font-mono font-black text-emerald-900 text-sm">
                        {course.price === 0 ? "Gratis" : `Rp ${course.price.toLocaleString("id-ID")}`}
                      </span>
                    </div>

                    {/* Integrated Payment Actions */}
                    {payStatus === 'none' ? (
                      <button
                        onClick={() => handleEnrollClick(course)}
                        className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2.5 px-4 rounded-xl text-center shadow-md shadow-emerald-100 transition-colors"
                      >
                        Beli Akses Materi
                      </button>
                    ) : payStatus === 'unpaid' && enroll ? (
                      <button
                        onClick={() => setShowReceiptModal(enroll.id)}
                        className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl text-center transition-colors flex items-center justify-center gap-1.5"
                      >
                        <FileCheck className="h-4 w-4" /> Unggah Bukti Administrasi
                      </button>
                    ) : payStatus === 'pending' ? (
                      <button
                        disabled
                        className="w-full bg-slate-100 text-slate-400 font-bold text-xs py-2.5 px-4 rounded-xl text-center cursor-not-allowed flex items-center justify-center gap-1"
                      >
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Menunggu Verifikasi Admin
                      </button>
                    ) : payStatus === 'paid' ? (
                      <button
                        onClick={() => {
                          setSelectedCourseId(course.id);
                          if (course.sessions.length > 0) {
                            setSelectedSessionId(course.sessions[0].id);
                          }
                          setActiveTab('learning');
                        }}
                        className="w-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-emerald-800 font-extrabold text-xs py-2.5 px-4 rounded-xl text-center transition-all flex items-center justify-center gap-1.5"
                      >
                        Masuk Kelas Pembelajaran <ArrowRight className="h-3.5 w-3.5 animate-pulse" />
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Simulated Upload Receipt Modal */}
          {showReceiptModal && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
              <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 border border-slate-100">
                <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">Selesaikan Administrasi</h3>
                    <p className="text-xs text-slate-400 mt-1">Harap transfer sesuai biaya yang ditentukan dan unggah struk.</p>
                  </div>
                  <button onClick={() => setShowReceiptModal(null)} className="text-slate-400 hover:text-slate-600 font-bold">X</button>
                </div>

                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-xs text-emerald-950 space-y-2">
                  <span className="font-bold block text-emerald-900">Rekening Transfer Khalifah:</span>
                  <p className="font-mono text-sm font-black text-emerald-800">Bank Syariah Indonesia (BSI) - 7722-1133-44</p>
                  <p className="font-bold">a.n. MAJELIS NUR MUHAMMAD</p>
                </div>

                <form onSubmit={(e) => handleUploadReceiptSubmit(e, showReceiptModal)} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Bukti Transfer (Simulasi Kamera/File)</label>
                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center cursor-pointer bg-slate-50 hover:bg-slate-100/50 transition-colors">
                      <span className="text-xs text-slate-600 font-bold block">📸 Klik untuk simulasikan memotret/mengambil berkas bukti transfer</span>
                      <span className="text-[10px] text-slate-400 block mt-1">(Kami akan mengenerasi struk bukti bayar fiktif secara otomatis)</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-md transition-colors"
                  >
                    Kirim Bukti Pembayaran
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: Learning Material Dashboard (Materi Belajar) */}
      {activeTab === 'learning' && (
        <div className="space-y-6 animate-fadeIn">
          {!selectedCourseId ? (
            <div className="bg-white border rounded-2xl p-12 text-center text-gray-400 space-y-3">
              <GraduationCap className="h-16 w-16 text-gray-300 mx-auto" />
              <p className="font-extrabold text-gray-600 text-lg">Belum ada kelas aktif yang dipilih.</p>
              <p className="text-xs max-w-sm mx-auto">Sila kunjungi menu "Katalog Kelas", beli akses, dan lunasi biaya administrasi untuk memulai pembelajaran disini.</p>
              <button
                onClick={() => setActiveTab('classes')}
                className="bg-emerald-700 text-white font-bold text-xs py-2.5 px-6 rounded-xl mt-3 hover:bg-emerald-800 transition-colors"
              >
                Cari Kelas Studi Islam
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              
              {/* Left Column: Sesi List (Sidebar) */}
              <div className="lg:col-span-1 bg-white border border-gray-100 shadow-sm rounded-2xl p-4 h-fit space-y-4">
                <div>
                  <span className="text-[9px] uppercase font-bold tracking-widest text-emerald-800">Kelas Aktif Anda:</span>
                  <h3 className="font-extrabold text-sm text-gray-950 leading-snug mt-1">{activeCourse?.title}</h3>
                  <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Oleh: {activeCourse?.instructorName}</p>
                </div>

                <div className="border-t pt-4 space-y-2">
                  {activeCourse?.sessions.map((ses) => {
                    const isSelected = ses.id === selectedSessionId;
                    const hasAttended = attendances.some(a => a.studentId === user.id && a.sessionId === ses.id && a.status === 'hadir');
                    const quizAttempt = quizAttempts.find(q => q.studentId === user.id && q.sessionId === ses.id);
                    
                    return (
                      <button
                        key={ses.id}
                        onClick={() => {
                          setSelectedSessionId(ses.id);
                          setQuizAnswers({});
                          setQuizSubmitted(false);
                          setQuizScore(null);
                        }}
                        className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-start gap-2.5 ${
                          isSelected
                            ? 'bg-emerald-50 border-emerald-200 shadow-sm'
                            : 'bg-white hover:bg-gray-50 border-gray-100'
                        }`}
                      >
                        <div className="mt-0.5">
                          {hasAttended ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <span className="h-4 w-4 rounded-full border border-gray-300 block" />
                          )}
                        </div>
                        <div className="flex-1">
                          <span className={`font-bold block leading-tight ${isSelected ? 'text-emerald-950' : 'text-gray-900'}`}>
                            {ses.title.split(":")[0]}
                          </span>
                          <span className="text-[10px] text-gray-500 block line-clamp-1 mt-0.5">{ses.title.split(":")[1] || ses.title}</span>
                          {quizAttempt && (
                            <span className="text-[9px] font-bold bg-indigo-50 text-indigo-700 py-0.5 px-1.5 rounded inline-block mt-1 font-mono">
                              Kuis: {quizAttempt.score}/100
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right/Middle Column: Video Player, Text Description, Tasks, Attendance, and Interactive Quiz */}
              <div className="lg:col-span-3 space-y-6">
                
                {/* Active Session Card */}
                {activeSession && (
                  <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden p-5 sm:p-6 space-y-6">
                    
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 gap-3">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase bg-emerald-50 text-emerald-700 border border-emerald-100 rounded px-2.5 py-1">
                          Sesi Pertemuan Ke-{activeSession.order}
                        </span>
                        <h2 className="text-lg sm:text-xl font-extrabold text-gray-950 mt-2">{activeSession.title}</h2>
                      </div>
                      
                      {/* Attendance / Absen Action */}
                      <div>
                        {attendances.some(a => a.studentId === user.id && a.sessionId === activeSession.id && a.status === 'hadir') ? (
                          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 border border-emerald-200">
                            <Check className="h-4 w-4" /> Sudah Hadir (Absensi Ok)
                          </span>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleAttendanceClick('hadir')}
                              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-1.5 px-3.5 rounded-lg transition-colors shadow-sm"
                            >
                              Tandai Kehadiran (Absen)
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Simulated Video Player */}
                    <div className="bg-black aspect-video rounded-xl overflow-hidden relative border shadow-sm">
                      <iframe
                        src={activeSession.videoUrl}
                        title={activeSession.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>

                    {/* Text Explanation */}
                    <div className="space-y-2">
                      <h3 className="font-extrabold text-sm text-gray-950 uppercase tracking-wide border-l-4 border-emerald-700 pl-2">
                        Penjelasan Materi Sesi
                      </h3>
                      <p className="text-xs text-gray-600 leading-relaxed bg-gray-50/50 border border-gray-100 rounded-xl p-4">
                        {activeSession.description}
                      </p>
                    </div>

                    {/* Downloadable Task & Task Upload */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                      
                      {/* Download attachment */}
                      <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-3.5">
                        <div>
                          <span className="font-bold text-xs text-gray-900 block">Attachment Tugas Sesi</span>
                          <p className="text-[11px] text-gray-400 mt-0.5">Unduh file latihan ini untuk dikerjakan secara mandiri.</p>
                        </div>
                        {activeSession.taskAttachmentName ? (
                          <a
                            href={activeSession.taskAttachmentUrl}
                            onClick={(e) => { e.preventDefault(); alert(`Simulasi mengunduh berkas tugas: ${activeSession.taskAttachmentName}`); }}
                            className="bg-white border hover:bg-gray-100/50 text-emerald-800 text-xs font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors border-emerald-100"
                          >
                            <Download className="h-4 w-4" /> {activeSession.taskAttachmentName}
                          </a>
                        ) : (
                          <p className="text-xs text-gray-400">Tidak ada lampiran tugas untuk pertemuan ini.</p>
                        )}
                      </div>

                      {/* Upload Task Area */}
                      <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-3">
                        <div>
                          <span className="font-bold text-xs text-gray-900 block">Kumpulkan Tugas Sesi</span>
                          <p className="text-[11px] text-gray-400 mt-0.5">Unggah berkas PDF jawaban Anda di bawah ini.</p>
                        </div>

                        {submissions.some(s => s.studentId === user.id && s.sessionId === activeSession.id) ? (
                          <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-lg text-center text-xs">
                            <span className="font-bold text-emerald-900 block">✓ Tugas Berhasil Diunggah</span>
                            {submissions.find(s => s.studentId === user.id && s.sessionId === activeSession.id)?.grade !== undefined ? (
                              <span className="font-extrabold text-[11px] text-indigo-700 block mt-1">
                                Nilai: {submissions.find(s => s.studentId === user.id && s.sessionId === activeSession.id)?.grade}/100
                              </span>
                            ) : (
                              <span className="text-[10px] text-gray-400 block mt-0.5 font-medium">Menunggu penilaian ustadz...</span>
                            )}
                          </div>
                        ) : (
                          <form onSubmit={handleHomeworkSubmit} className="space-y-3">
                            <div className="border-2 border-dashed border-emerald-200 hover:border-emerald-400 bg-white p-4 rounded-xl text-center transition-all relative">
                              <input
                                type="file"
                                accept="application/pdf"
                                required
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    if (file.type !== "application/pdf") {
                                      alert("Hanya berkas PDF yang diperbolehkan!");
                                      e.target.value = ""; // reset
                                      return;
                                    }
                                    setHomeworkFile(file.name);
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      if (typeof reader.result === 'string') {
                                        setHomeworkPdfBase64(reader.result);
                                      }
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                              />
                              <div className="space-y-1.5 pointer-events-none">
                                <FileText className="h-8 w-8 text-emerald-600 mx-auto animate-pulse" />
                                <div className="text-xs font-bold text-slate-700">
                                  {homeworkFile ? (
                                    <span className="text-emerald-800 break-all">{homeworkFile}</span>
                                  ) : (
                                    <span>Pilih atau seret file PDF Anda</span>
                                  )}
                                </div>
                                <p className="text-[10px] text-slate-400">Format berkas berupa .pdf</p>
                              </div>
                            </div>
                            <button
                              type="submit"
                              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2.5 rounded-xl shadow transition-colors cursor-pointer"
                            >
                              Kirim Tugas (PDF)
                            </button>
                          </form>
                        )}
                      </div>

                    </div>

                    {/* Interactive Quiz Panel */}
                    <div className="border-t border-gray-100 pt-6 space-y-4">
                      <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 flex items-center gap-3">
                        <HelpCircle className="h-6 w-6 text-amber-600" />
                        <div>
                          <span className="font-bold text-xs text-amber-900 block">Kuis Pemahaman Interaktif</span>
                          <p className="text-[11px] text-amber-800">Uji langsung pemahaman Anda seputar materi di atas dengan menyelesaikan kuis singkat berikut ini.</p>
                        </div>
                      </div>

                      {quizAttempts.some(q => q.studentId === user.id && q.sessionId === activeSession.id) ? (
                        <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-xl text-center space-y-1.5">
                          <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
                          <h4 className="font-bold text-sm text-gray-900">Anda Telah Menyelesaikan Kuis Sesi Ini</h4>
                          <span className="text-xs text-gray-600 font-semibold block">
                            Skor Terbaik Anda: <strong className="font-mono text-base text-indigo-700 font-black">{quizAttempts.find(q => q.studentId === user.id && q.sessionId === activeSession.id)?.score}/100</strong>
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {activeSession.quiz.map((q, idx) => (
                            <div key={q.id} className="bg-white border border-gray-100 rounded-xl p-4 space-y-3.5 shadow-sm">
                              <span className="font-bold text-xs text-gray-800 leading-snug block">
                                Soal {idx + 1}: {q.question}
                              </span>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {q.options.map((opt, optIdx) => {
                                  const isSelected = quizAnswers[q.id] === optIdx;
                                  return (
                                    <button
                                      key={optIdx}
                                      type="button"
                                      disabled={quizSubmitted}
                                      onClick={() => handleQuizAnswerSelect(q.id, optIdx)}
                                      className={`text-left p-2.5 rounded-lg border text-xs transition-colors font-medium flex items-center justify-between ${
                                        isSelected
                                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold'
                                          : 'bg-white hover:bg-gray-50 border-gray-100 text-gray-700'
                                      }`}
                                    >
                                      <span>{opt}</span>
                                      {isSelected && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}

                          <div className="flex items-center justify-between pt-2">
                            <span className="text-xs text-gray-400 font-medium">Harap jawab semua soal sebelum menekan tombol Kirim.</span>
                            <button
                              type="button"
                              onClick={handleQuizSubmit}
                              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2 px-6 rounded-lg shadow-sm transition-colors"
                            >
                              Kirim Jawaban Kuis
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Session Note Taking Widget */}
                    <div className="border-t border-gray-100 pt-6">
                      <div className="bg-white border border-emerald-50 shadow-sm rounded-xl p-5 space-y-4">
                        <h4 className="font-extrabold text-sm text-emerald-950 flex items-center gap-1.5">
                          ✍ Catat Intisari Pembelajaran Sesi Ini
                        </h4>

                        <form onSubmit={handleSaveNoteSubmit} className="space-y-3">
                          <input
                            type="text"
                            required
                            value={noteTitle}
                            onChange={(e) => setNoteTitle(e.target.value)}
                            placeholder="Judul Catatan (misal: Rangkuman Tempat Keluar Huruf Lisan)"
                            className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:outline-emerald-600"
                          />
                          <textarea
                            required
                            value={noteContent}
                            onChange={(e) => setNoteContent(e.target.value)}
                            placeholder="Tulis ringkasan atau detail penjelasan ustadz selama menonton video..."
                            rows={3}
                            className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:outline-emerald-600"
                          />
                          <button
                            type="submit"
                            className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold py-1.5 px-4 rounded-lg flex items-center gap-1 transition-colors"
                          >
                            <Save className="h-3.5 w-3.5" /> Simpan Catatan Sesi
                          </button>
                        </form>
                      </div>
                    </div>

                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      )}

      {/* VIEW 4: Q&A (Tanya Jawab Ustadz) */}
      {activeTab === 'qa' && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Tanya Jawab kepada Ustadz</h2>
            <p className="text-xs text-gray-500 mt-1">Konsultasikan pertanyaan fikih, tajwid, atau bahasa Arab Anda langsung kepada ustadz pembina.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Form Column */}
            <div className="lg:col-span-1 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm h-fit space-y-4">
              <h3 className="font-extrabold text-sm text-gray-950 flex items-center gap-1.5 border-b pb-2">
                <MessageCircle className="h-4.5 w-4.5 text-emerald-800" /> Ajukan Pertanyaan Baru
              </h3>

              <form onSubmit={handleAskQuestionSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Pilih Kelas Rujukan</label>
                  <select
                    required
                    value={qaCourseId}
                    onChange={(e) => setQaCourseId(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:outline-emerald-600"
                  >
                    <option value="">-- Pilih Kelas --</option>
                    {courses.filter(c => isEnrolled(c.id)).map(c => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Pertanyaan Anda</label>
                  <textarea
                    required
                    value={qaQuestion}
                    onChange={(e) => setQaQuestion(e.target.value)}
                    placeholder="Tuliskan pertanyaan Anda secara santun, padat, dan jelas..."
                    rows={4}
                    className="w-full border border-gray-200 rounded-lg p-2.5 text-xs focus:outline-emerald-600"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2 px-4 rounded-xl transition-colors shadow-sm"
                >
                  Kirim Pertanyaan
                </button>
              </form>
            </div>

            {/* List Column */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-extrabold text-sm text-gray-900">Riwayat Tanya Jawab Anda</h3>

              {questionsQA.filter(q => q.studentId === user.id).length === 0 ? (
                <div className="bg-white border rounded-2xl p-10 text-center text-gray-400">
                  Belum ada pertanyaan diajukan. Pertanyaan Anda dan jawaban ustadz akan tampil di kolom ini.
                </div>
              ) : (
                <div className="space-y-4">
                  {questionsQA.filter(q => q.studentId === user.id).map((qa) => {
                    const isAnswered = !!qa.answerText;
                    return (
                      <div key={qa.id} className="bg-white border border-gray-100 shadow-sm rounded-xl p-5 space-y-3">
                        <div className="flex justify-between items-center border-b pb-2">
                          <span className="text-[10px] text-gray-400 font-semibold block">
                            Rujukan Kelas: <strong className="text-emerald-800">{qa.courseTitle}</strong>
                          </span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            isAnswered ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}>
                            {isAnswered ? "Dijawab" : "Menunggu Jawaban"}
                          </span>
                        </div>

                        {/* Question */}
                        <div className="text-xs text-gray-800 bg-gray-50/50 rounded-xl p-3.5 border border-gray-100">
                          <span className="text-[9px] uppercase font-bold text-emerald-800 block mb-0.5">Pertanyaan Anda:</span>
                          "{qa.questionText}"
                        </div>

                        {/* Answer */}
                        {isAnswered ? (
                          <div className="text-xs text-gray-800 bg-emerald-50/20 rounded-xl p-3.5 border border-emerald-50">
                            <span className="text-[9px] uppercase font-bold text-emerald-800 block mb-0.5">Jawaban {qa.answeredBy}:</span>
                            "{qa.answerText}"
                            <span className="text-[9px] text-gray-400 block text-right mt-2 font-semibold">Dijawab pada: {new Date(qa.answeredAt!).toLocaleDateString("id-ID")}</span>
                          </div>
                        ) : (
                          <p className="text-[10px] text-gray-400 italic">Ustadz pengampu sedang menelaah pertanyaan Anda...</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* VIEW 5: Notes Journal (Catatan Belajar) */}
      {activeTab === 'notes' && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Jurnal Catatan Belajar Santri</h2>
            <p className="text-xs text-gray-500 mt-1">Mengelola kumpulan catatan ringkas, materi intisari, dan mutiara hikmah yang Anda catat selama perkuliahan.</p>
          </div>

          {notes.filter(n => n.studentId === user.id).length === 0 ? (
            <div className="bg-white border rounded-2xl p-12 text-center text-gray-400 space-y-2">
              <FileText className="h-12 w-12 text-gray-300 mx-auto" />
              <p className="font-bold text-gray-500">Belum ada catatan yang tersimpan.</p>
              <p className="text-xs max-w-sm mx-auto">Catatan yang Anda ketik saat menyimak video pembelajaran di kelas aktif akan tersimpan rapi di halaman ini.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {notes.filter(n => n.studentId === user.id).map((note) => (
                <div key={note.id} className="bg-white border border-gray-100 shadow-sm rounded-xl p-5 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] bg-emerald-50 border border-emerald-100 font-bold text-emerald-800 rounded px-2.5 py-0.5">
                        {note.sessionTitle.split(":")[0]}
                      </span>
                      <button
                        onClick={() => onDeleteNote(note.id)}
                        className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors"
                        title="Hapus Catatan"
                      >
                        <Trash className="h-4 w-4" />
                      </button>
                    </div>
                    <h3 className="font-extrabold text-sm text-gray-900 mt-3">{note.title}</h3>
                    <p className="text-xs text-gray-600 mt-2 whitespace-pre-wrap">{note.content}</p>
                  </div>

                  <div className="border-t pt-3 flex justify-between items-center text-[10px] text-gray-400 font-semibold">
                    <span>Materi: {note.courseTitle}</span>
                    <span>Diperbarui: {new Date(note.updatedAt).toLocaleDateString("id-ID")}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 6: User Profile & Certificate (Profil & Sertifikat) */}
      {activeTab === 'profile' && (
        <div className="space-y-6 animate-fadeIn">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* User Info Card */}
            <div className="lg:col-span-1 bg-white border border-gray-100 shadow-sm rounded-2xl p-6 text-center space-y-4">
              <img
                src={user.profilePic || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80"}
                alt={user.name}
                className="h-24 w-24 rounded-full mx-auto object-cover border-4 border-emerald-50 shadow-sm"
                referrerPolicy="no-referrer"
              />
              <div>
                <h3 className="font-black text-gray-950 text-lg leading-tight">{user.name}</h3>
                {user.nameArabic && (
                  <p className="text-sm font-semibold text-emerald-800 mt-1 font-mono tracking-wide" dir="rtl">
                    {user.nameArabic}
                  </p>
                )}
                <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-100 inline-block mt-1.5">
                  NIS: {user.nis || "N/A"}
                </span>
              </div>
              <p className="text-xs text-gray-500 italic">"{user.bio || 'Santri aktif yang selalu bersemangat thalabul ilmi.'}"</p>
              
              <div className="border-t pt-4 text-left text-xs text-gray-600 space-y-2">
                <p>📧 Email: <span className="font-semibold">{user.email}</span></p>
                <p>🕌 Bergabung: <span className="font-semibold">{new Date(user.joinedAt).toLocaleDateString("id-ID", { year: 'numeric', month: 'long', day: 'numeric' })}</span></p>
              </div>

              <button
                onClick={() => {
                  setProfileName(user.name || '');
                  setProfileArabic(user.nameArabic || '');
                  setProfileEmail(user.email || '');
                  setProfileBio(user.bio || '');
                  setProfilePassword('');
                  setShowEditProfileModal(true);
                }}
                className="w-full mt-2 bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 text-emerald-900 font-bold text-xs py-2 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5"
              >
                <Edit className="h-4 w-4 text-emerald-800" /> Edit Profil & Password
              </button>
            </div>

            {/* Certificates & Achievements */}
            <div className="lg:col-span-2 bg-white border border-gray-100 shadow-sm rounded-2xl p-6 space-y-5">
              <h3 className="font-extrabold text-sm text-gray-900 border-b pb-2 flex items-center gap-1.5">
                <Award className="h-5 w-5 text-amber-500 animate-bounce" /> Sertifikat Kelulusan Program Studi
              </h3>
              <p className="text-xs text-gray-500 leading-normal">
                Sertifikat kelulusan formal berlogo Pesantren Virtual Nur Muhammad Banjaran akan terbit otomatis saat Anda berhasil menyelesaikan seluruh rangkaian materi kelas dan lulus kuis pemahaman di setiap pertemuan dengan nilai &gt;= 75. Admin juga dapat mengunggah sertifikat kelulusan khusus berformat PDF untuk Anda unduh secara langsung.
              </p>

              {getCertificateItems().length === 0 ? (
                <div className="border-2 border-dashed border-gray-100 p-8 rounded-2xl text-center text-gray-400 space-y-2">
                  <Award className="h-10 w-10 text-gray-300 mx-auto" />
                  <p className="font-bold text-gray-500">Belum Ada Sertifikat Kelulusan</p>
                  <p className="text-xs max-w-xs mx-auto">Selesaikan seluruh tugas, absensi, dan capai skor kuis &gt;= 75 di tiap pertemuan kelas Anda untuk mencetak sertifikat resmi.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {getCertificateItems().map(({ course, enrollment }) => (
                    <div key={course.id} className="border border-amber-100 rounded-xl p-5 bg-amber-50/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm animate-fadeIn">
                      <div className="flex-1">
                        <span className="text-[9px] uppercase font-bold text-amber-800 tracking-wider block">Sertifikat Resmi Terbit</span>
                        <h4 className="font-extrabold text-sm text-gray-950 mt-1">{course.title}</h4>
                        <p className="text-[10px] text-gray-500 mt-1">
                          Diberikan kepada <span className="font-bold text-emerald-950">{user.name}</span> atas keaktifan, ketekunan, dan kelulusan program studi.
                        </p>
                        {enrollment?.certificateUrl && (
                          <span className="inline-flex items-center gap-1 mt-2 text-[10px] text-emerald-800 font-bold bg-emerald-50 border border-emerald-100 rounded-full px-2 py-0.5">
                            📄 Sertifikat PDF Diunggah oleh Admin
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0">
                        {enrollment?.certificateUrl ? (
                          <a
                            href={enrollment.certificateUrl}
                            download={enrollment.certificateFileName || `Sertifikat_${course.title}.pdf`}
                            className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow transition-all flex items-center justify-center gap-1.5 shrink-0"
                          >
                            Unduh PDF Resmi (Ustadz)
                          </a>
                        ) : (
                          <span className="text-xs font-semibold text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
                            Menunggu Upload Admin
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fadeIn" id="student-edit-profile-modal">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-scaleIn border border-slate-100">
            <div className="bg-emerald-900 px-6 py-4 flex justify-between items-center text-white">
              <div>
                <h3 className="font-extrabold text-sm">Edit Profil & Biodata</h3>
                <p className="text-[10px] text-emerald-100">Lengkapi data pribadi Anda secara aman.</p>
              </div>
              <button
                onClick={() => setShowEditProfileModal(false)}
                className="text-white hover:text-emerald-200 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateStudentProfile} className="p-6 space-y-4">
              {/* Profile Picture Upload Section */}
              <div className="flex flex-col sm:flex-row items-center gap-5 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="relative">
                  <img
                    src={profilePic || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80"}
                    alt="Foto Profil"
                    className="w-20 h-20 rounded-full object-cover border-2 border-emerald-600 shadow-md"
                    referrerPolicy="no-referrer"
                  />
                  {profilePic && (
                    <button
                      type="button"
                      onClick={() => setProfilePic('')}
                      className="absolute -top-1 -right-1 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 shadow transition-all cursor-pointer"
                      title="Hapus Foto"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
                <div className="flex-1 space-y-1 text-center sm:text-left">
                  <span className="font-bold text-xs text-slate-800 block">Foto Profil Anda</span>
                  <p className="text-[11px] text-slate-500 mb-2">Unggah file foto baru untuk memperbarui foto profil Anda.</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try {
                          const compressed = await compressImage(file, 250, 250, 0.7);
                          setProfilePic(compressed);
                        } catch (err) {
                          console.error("Compression failed, using fallback reader", err);
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            if (typeof reader.result === 'string') {
                              setProfilePic(reader.result);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }
                    }}
                    className="block w-full text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-emerald-600 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Nama (Tulisan Arab)</label>
                  <input
                    type="text"
                    value={profileArabic}
                    onChange={(e) => setProfileArabic(e.target.value)}
                    placeholder="مثال: محمد أحمد"
                    dir="rtl"
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm text-slate-800 focus:outline-emerald-600 font-bold text-right"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Alamat Email</label>
                  <input
                    type="email"
                    required
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Nomor WhatsApp</label>
                  <input
                    type="text"
                    value={profileWhatsapp}
                    onChange={(e) => setProfileWhatsapp(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-emerald-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Kata Sandi Baru (Kosongkan jika tidak ingin diubah)</label>
                <input
                  type="password"
                  value={profilePassword}
                  onChange={(e) => setProfilePassword(e.target.value)}
                  placeholder="Masukkan kata sandi baru..."
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-emerald-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Biografi Singkat / Semboyan Hidup</label>
                <textarea
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  rows={2}
                  placeholder="Tulis biografi singkat Anda..."
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-850 focus:outline-emerald-600 leading-relaxed"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditProfileModal(false)}
                  className="w-1/3 border border-slate-200 hover:bg-slate-50 text-slate-700 font-black py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-2/3 bg-emerald-800 hover:bg-emerald-950 text-white font-black py-2.5 rounded-xl text-xs shadow transition-colors cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCertModalCourse && (() => {
        const enr = enrollments.find(e => e.studentId === user.id && e.courseId === showCertModalCourse.id);
        const issueDate = enr?.paidAt || enr?.requestedAt || new Date().toISOString();
        const formattedDate = new Date(issueDate).toLocaleDateString("id-ID", {
          year: 'numeric', month: 'long', day: 'numeric'
        });

        // Calculate average quiz score for predicate
        const sessionIds = showCertModalCourse.sessions.map(s => s.id);
        const attempts = quizAttempts.filter(q => q.studentId === user.id && sessionIds.includes(q.sessionId));
        const maxScores = sessionIds.map(sid => {
          const sAttempts = attempts.filter(a => a.sessionId === sid);
          return sAttempts.length > 0 ? Math.max(...sAttempts.map(a => a.score)) : 0;
        });
        const validMaxScores = maxScores.filter(s => s > 0);
        const averageScore = validMaxScores.length > 0 ? validMaxScores.reduce((a, b) => a + b, 0) / validMaxScores.length : 85;

        let predicate = "Lulus (Jayyid)";
        if (averageScore >= 90) predicate = "Istimewa (Mumtaz)";
        else if (averageScore >= 80) predicate = "Sangat Baik (Jayyid Jiddan)";
        else if (averageScore >= 75) predicate = "Baik (Jayyid)";

        return (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <style>{`
              @media print {
                body * {
                  visibility: hidden !important;
                }
                #print-certificate-area, #print-certificate-area * {
                  visibility: visible !important;
                }
                #print-certificate-area {
                  position: fixed !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 100vw !important;
                  height: 100vh !important;
                  border: none !important;
                  box-shadow: none !important;
                  background-color: white !important;
                  padding: 2rem !important;
                  margin: 0 !important;
                  transform: scale(1.0) !important;
                  z-index: 99999 !important;
                }
                .no-print {
                  display: none !important;
                }
              }
            `}</style>
            
            <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-slate-200 flex flex-col gap-6 animate-fadeIn no-print">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
                  <Award className="h-5 w-5 text-amber-500" /> PRATINJAU SERTIFIKAT RESMI
                </h3>
                <button
                  onClick={() => setShowCertModalCourse(null)}
                  className="text-slate-400 hover:text-slate-600 p-1 bg-slate-100 hover:bg-slate-200 rounded-full cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Certificate Landscape Container */}
              <div
                id="print-certificate-area"
                className="relative bg-gradient-to-br from-amber-50/60 via-white to-amber-50/40 border-[16px] border-emerald-900 rounded-xl p-8 sm:p-12 shadow-inner text-center overflow-hidden"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {/* Background watermarks or vector ornaments */}
                <div className="absolute top-4 left-4 right-4 bottom-4 border-2 border-amber-600 pointer-events-none opacity-80"></div>
                <div className="absolute top-6 left-6 right-6 bottom-6 border border-emerald-800/40 pointer-events-none"></div>

                {/* Header */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-950 flex items-center justify-center border-4 border-amber-600 shadow-md mb-2">
                    <span className="text-amber-500 font-black text-xs tracking-tighter">NUR</span>
                  </div>
                  <h2 className="text-emerald-900 text-sm sm:text-base font-black tracking-widest uppercase font-serif">
                    Pesantren Virtual Nur Muhammad Banjaran
                  </h2>
                  <p className="text-[9px] text-emerald-800 font-extrabold tracking-wider uppercase">
                    Cimahi - Jawa Barat, Indonesia
                  </p>
                  <div className="w-40 h-[2px] bg-amber-600 my-3"></div>
                </div>

                {/* Body */}
                <div className="relative z-10 mt-4 space-y-4">
                  <h1 className="font-serif text-amber-700 text-2xl sm:text-3xl font-bold tracking-wide uppercase italic">
                    Sertifikat Kelulusan
                  </h1>
                  <p className="text-[10px] text-slate-500 tracking-wider uppercase font-bold">
                    Nomor: SPK-NUR-MUHAMMAD/{new Date(issueDate).getFullYear()}/{Math.floor(Math.random() * 1000).toString().padStart(3, '0')}
                  </p>

                  <p className="text-xs text-slate-600 max-w-lg mx-auto font-medium italic mt-4">
                    Dengan memuji syukur kepada Allah Subhanahu wa Ta'ala, Pesantren Virtual Nur Muhammad Banjaran menyatakan bahwa:
                  </p>

                  <div className="my-6">
                    <span className="block font-black text-xl sm:text-2xl text-emerald-950 tracking-wide underline decoration-amber-500 decoration-2 underline-offset-4">
                      {user.name}
                    </span>
                    {user.nameArabic && (
                      <span className="block font-serif text-lg sm:text-xl text-emerald-800 mt-2 font-semibold tracking-wide" dir="rtl">
                        {user.nameArabic}
                      </span>
                    )}
                    <span className="block text-[10px] text-slate-400 font-bold font-mono mt-1">NIS: {user.nis || "SR-2026-0000"}</span>
                  </div>

                  <p className="text-xs text-slate-600 max-w-lg mx-auto font-medium">
                    Telah dinyatakan <span className="font-extrabold text-emerald-900 uppercase">LULUS</span> dengan predikat <span className="font-extrabold text-amber-700">{predicate}</span> pada program pengajaran/kursus online:
                  </p>

                  <h3 className="text-emerald-950 font-black text-base sm:text-lg tracking-wide uppercase my-4">
                    "{showCertModalCourse.title}"
                  </h3>

                  <p className="text-[11px] text-slate-500 max-w-md mx-auto">
                    Atas keaktifan dalam menyelesaikan seluruh rangkaian materi kajian, tugas terstruktur, absensi kehadiran penuh, serta ujian pemahaman di Pesantren Virtual Nur Muhammad Banjaran.
                  </p>
                </div>

                {/* Signatures & Stamp */}
                <div className="relative z-10 mt-10 grid grid-cols-2 gap-4 max-w-2xl mx-auto pt-6 border-t border-slate-100">
                  {/* Left: Instructor */}
                  <div className="text-center">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Ustadz Pengampu</p>
                    <div className="h-16 flex items-end justify-center">
                      <span className="font-serif italic text-emerald-800 font-extrabold text-sm border-b border-dashed border-slate-300 pb-1 px-4">
                        {showCertModalCourse.instructorName || "Ustadz Pembina"}
                      </span>
                    </div>
                    <p className="text-[10px] font-black text-slate-700 mt-1">{showCertModalCourse.instructorName || "Ustadz Pembina"}</p>
                  </div>

                  {/* Right: Principal */}
                  <div className="text-center relative">
                    {/* Stamp illustration absolute positioned on top of principal signature */}
                    <div className="absolute right-12 bottom-2 w-20 h-20 border-4 border-emerald-700/30 rounded-full flex items-center justify-center rotate-12 pointer-events-none select-none">
                      <span className="text-[8px] text-emerald-700/40 font-black uppercase tracking-tight text-center leading-none">
                        PESANTREN<br/>NUR MUHAMMAD<br/>★ STAMP ★
                      </span>
                    </div>
                    
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pimpinan Pesantren Virtual</p>
                    <div className="h-16 flex items-end justify-center">
                      <span className="font-serif italic text-emerald-800 font-extrabold text-sm border-b border-dashed border-slate-300 pb-1 px-4">
                        KH. M. Syarif Hidayatullah
                      </span>
                    </div>
                    <p className="text-[10px] font-black text-slate-700 mt-1">KH. M. Syarif Hidayatullah</p>
                  </div>
                </div>

                {/* Date of Issue */}
                <p className="text-[10px] text-slate-400 font-bold font-mono mt-8 text-right">
                  Diterbitkan di Banjaran: {formattedDate}
                </p>
              </div>

              {/* Action buttons inside modal */}
              <div className="flex justify-end gap-3 border-t pt-3">
                <button
                  onClick={() => window.print()}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold text-xs py-2 px-4 rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Award className="h-4 w-4" /> Cetak Sertifikat Resmi
                </button>
                <button
                  onClick={() => setShowCertModalCourse(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs py-2 px-4 rounded-xl transition-colors cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
