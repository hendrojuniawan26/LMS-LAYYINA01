import React, { useState } from "react";
import { compressImage } from "../utils/imageCompressor";
import { User, Course, Submission, QuestionQA, Attendance, QuizAttempt, Session, QuizQuestion } from "../types";
import { BookOpen, CheckSquare, MessageCircle, ClipboardCheck, Award, MessageSquare, Download, Check, RefreshCw, Send, Users, Pencil, Plus, X, Video, FileText, HelpCircle } from "lucide-react";

interface TeacherDashboardProps {
  user: User;
  courses: Course[];
  submissions: Submission[];
  questionsQA: QuestionQA[];
  attendances: Attendance[];
  quizAttempts: QuizAttempt[];
  onGradeSubmission: (id: string, grade: number, feedback: string) => Promise<void>;
  onAnswerQuestion: (id: string, answerText: string) => Promise<void>;
  onUpdateCourse: (id: string, course: any) => Promise<void>;
  onUpdateUser: (id: string, userObj: any) => Promise<{ success: boolean; user?: User; message?: string }>;
}

export default function TeacherDashboard({
  user,
  courses,
  submissions,
  questionsQA,
  attendances,
  quizAttempts,
  onGradeSubmission,
  onAnswerQuestion,
  onUpdateCourse,
  onUpdateUser
}: TeacherDashboardProps) {
  const [activeTab, setActiveTab] = useState<'tasks' | 'qa' | 'materials' | 'scores' | 'profile'>('tasks');
  
  // Grading state
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [gradeValue, setGradeValue] = useState<string>('85');
  const [feedbackValue, setFeedbackValue] = useState<string>('');

  // QA State
  const [answeringId, setAnsweringId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState<string>('');

  // Course Session Editor State
  const myCourses = courses.filter(c => c.instructorId === user.id);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(myCourses[0]?.id || '');

  // Edit Profile State
  const [profileName, setProfileName] = useState(user.name || '');
  const [profileEmail, setProfileEmail] = useState(user.email || '');
  const [profileArabic, setProfileArabic] = useState(user.nameArabic || '');
  const [profilePassword, setProfilePassword] = useState('');
  const [profileSpecialty, setProfileSpecialty] = useState(user.specialty || '');
  const [profileBio, setProfileBio] = useState(user.bio || '');
  const [profilePic, setProfilePic] = useState(user.profilePic || '');
  const [profileWhatsapp, setProfileWhatsapp] = useState(user.whatsapp || '');

  const handleUpdateMyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      name: profileName,
      email: profileEmail,
      nameArabic: profileArabic,
      specialty: profileSpecialty,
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
    }
  };
  
  const [editingSession, setEditingSession] = useState<any | null>(null); // holds Session or { id: 'new' }
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionDescription, setSessionDescription] = useState('');
  const [sessionVideoUrl, setSessionVideoUrl] = useState('');
  const [sessionTaskName, setSessionTaskName] = useState('');
  const [sessionTaskUrl, setSessionTaskUrl] = useState('');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  const handleAddQuizQuestion = () => {
    setQuizQuestions([
      ...quizQuestions,
      {
        id: `q_${Math.random().toString(36).substring(2, 9)}`,
        question: "",
        options: ["Wajib", "Sunnah", "Haram", "Makruh"],
        answerIndex: 0
      }
    ]);
  };

  const handleRemoveQuizQuestion = (index: number) => {
    if (quizQuestions.length <= 1) {
      alert("Minimal harus ada satu pertanyaan kuis.");
      return;
    }
    setQuizQuestions(quizQuestions.filter((_, idx) => idx !== index));
  };

  const handleUpdateQuizQuestion = (index: number, field: string, value: any) => {
    const updated = [...quizQuestions];
    if (field === 'question') {
      updated[index].question = value;
    } else if (field === 'answerIndex') {
      updated[index].answerIndex = value;
    }
    setQuizQuestions(updated);
  };

  const handleUpdateQuizOption = (qIdx: number, optIdx: number, value: string) => {
    const updated = [...quizQuestions];
    updated[qIdx].options[optIdx] = value;
    setQuizQuestions(updated);
  };

  const myCourseIds = myCourses.map(c => c.id);

  const mySubmissions = submissions.filter(s => myCourseIds.includes(s.courseId));
  const myPendingSubmissions = mySubmissions.filter(s => s.grade === undefined || s.grade === null);
  
  const myQuestionsQA = questionsQA.filter(q => q.ustadzId === user.id);
  const myPendingQuestions = myQuestionsQA.filter(q => !q.answerText);

  const handleGradingSubmit = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!gradeValue) return;
    await onGradeSubmission(id, Number(gradeValue), feedbackValue);
    setGradingId(null);
    setFeedbackValue('');
  };

  const handleAnswerSubmit = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!answerText) return;
    await onAnswerQuestion(id, answerText);
    setAnsweringId(null);
    setAnswerText('');
  };

  const handleSaveSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const course = courses.find(c => c.id === selectedCourseId);
    if (!course) return;

    // Validate questions
    for (let i = 0; i < quizQuestions.length; i++) {
      if (!quizQuestions[i].question.trim()) {
        alert(`Pertanyaan Kuis #${i + 1} tidak boleh kosong.`);
        return;
      }
      for (let j = 0; j < 4; j++) {
        if (!quizQuestions[i].options[j]?.trim()) {
          alert(`Opsi ${String.fromCharCode(65 + j)} pada Pertanyaan Kuis #${i + 1} tidak boleh kosong.`);
          return;
        }
      }
    }

    let updatedSessions = [...course.sessions];

    if (editingSession?.id === 'new') {
      const newSession: Session = {
        id: `ses_${Math.random().toString(36).substring(2, 9)}`,
        courseId: course.id,
        title: sessionTitle,
        order: course.sessions.length + 1,
        videoUrl: sessionVideoUrl || "https://www.youtube.com/embed/SOfv6M8AxeQ",
        description: sessionDescription,
        taskAttachmentName: sessionTaskName || `tugas_${sessionTitle.toLowerCase().replace(/[^a-z0-9]/g, "_")}.pdf`,
        taskAttachmentUrl: sessionTaskUrl || "#",
        deadlineOffsetDays: 7,
        quiz: quizQuestions
      };
      updatedSessions.push(newSession);
      alert("Pertemuan sesi baru berhasil ditambahkan!");
    } else {
      updatedSessions = course.sessions.map(s => {
        if (s.id === editingSession.id) {
          return {
            ...s,
            title: sessionTitle,
            videoUrl: sessionVideoUrl,
            description: sessionDescription,
            taskAttachmentName: sessionTaskName,
            taskAttachmentUrl: sessionTaskUrl,
            quiz: quizQuestions
          };
        }
        return s;
      });
      alert("Detail pertemuan sesi berhasil disimpan!");
    }

    await onUpdateCourse(course.id, { sessions: updatedSessions });
    setEditingSession(null);
  };

  return (
    <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" id="teacher-dashboard-container">
      
      {/* Teacher Title Banner */}
      <div className="bg-gradient-to-r from-teal-800 to-emerald-950 rounded-2xl p-6 sm:p-8 text-white shadow-lg mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Portal Pengajaran Ustadz</h1>
        <p className="text-emerald-100 mt-2 text-sm max-w-2xl">
          Ahlan wa sahlan, <span className="font-bold text-white">{user.name}</span>. Selamat mengajar! Gunakan portal ini untuk membimbing santri, menjawab pertanyaan keilmuan, dan menilai tugas pembelajaran.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 mb-8 overflow-x-auto gap-2 pb-2">
        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex items-center gap-2 py-2 px-4 font-bold text-xs rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'tasks'
              ? 'bg-emerald-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          id="tab-teacher-grading"
        >
          <CheckSquare className="h-4 w-4" /> Penilaian Tugas
          {myPendingSubmissions.length > 0 && (
            <span className="ml-1.5 px-2 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full animate-pulse">
              {myPendingSubmissions.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('qa')}
          className={`flex items-center gap-2 py-2 px-4 font-bold text-xs rounded-xl transition-all relative whitespace-nowrap ${
            activeTab === 'qa'
              ? 'bg-emerald-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          id="tab-teacher-qa"
        >
          <MessageSquare className="h-4 w-4" /> Tanya Jawab Santri
          {myPendingQuestions.length > 0 && (
            <span className="ml-1.5 px-2 py-0.5 bg-amber-500 text-white text-[10px] font-bold rounded-full animate-pulse">
              {myPendingQuestions.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('materials')}
          className={`flex items-center gap-2 py-2 px-4 font-bold text-xs rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'materials'
              ? 'bg-emerald-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          id="tab-teacher-materials"
        >
          <BookOpen className="h-4 w-4" /> Sesi Kelas Pengampu ({myCourses.length})
        </button>
        <button
          onClick={() => setActiveTab('scores')}
          className={`flex items-center gap-2 py-2 px-4 font-bold text-xs rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'scores'
              ? 'bg-emerald-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          id="tab-teacher-reports"
        >
          <ClipboardCheck className="h-4 w-4" /> Kehadiran & Nilai Kuis
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 py-2 px-4 font-bold text-xs rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'profile'
              ? 'bg-emerald-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          id="tab-teacher-profile"
        >
          <Pencil className="h-4 w-4" /> Edit Profil Saya
        </button>
      </div>

      {/* Tab 1: Grading (Penilaian Tugas) */}
      {activeTab === 'tasks' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Penilaian Tugas Tugas Santri</h2>
            <p className="text-xs text-gray-500 mt-1">Review hasil pekerjaan, masukkan nilai (skala 0-100), dan berikan bimbingan evaluatif.</p>
          </div>

          {mySubmissions.length === 0 ? (
            <div className="bg-white border rounded-xl p-8 text-center text-gray-400 space-y-2">
              <CheckSquare className="h-12 w-12 text-gray-300 mx-auto" />
              <p className="font-semibold text-gray-500">Belum ada tugas yang dikumpulkan.</p>
              <p className="text-xs">Tugas-tugas yang diunggah oleh santri yang mendaftar kelas Anda akan tampil di sini.</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      <th className="p-4">Santri</th>
                      <th className="p-4">Pertemuan / Kelas</th>
                      <th className="p-4">Nama File Jawaban</th>
                      <th className="p-4">Tanggal Unggah</th>
                      <th className="p-4">Nilai</th>
                      <th className="p-4">Aksi / Koreksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {mySubmissions.map((sub) => {
                      const isGraded = sub.grade !== undefined && sub.grade !== null;
                      return (
                        <React.Fragment key={sub.id}>
                          <tr className="hover:bg-gray-50/50">
                            <td className="p-4 font-bold text-gray-900">{sub.studentName}</td>
                            <td className="p-4">
                              <span className="font-semibold text-gray-800 block text-xs">{sub.sessionTitle}</span>
                              <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-semibold inline-block mt-0.5">
                                {courses.find(c => c.id === sub.courseId)?.title}
                              </span>
                            </td>
                            <td className="p-4">
                              {sub.taskUrl && sub.taskUrl.startsWith("data:") ? (
                                <a
                                  href={sub.taskUrl}
                                  download={sub.fileName}
                                  className="text-emerald-800 hover:text-emerald-950 font-bold bg-emerald-50 hover:bg-emerald-100 px-2 py-1.5 rounded-lg border border-emerald-200 inline-flex items-center gap-1.5 transition-all text-xs"
                                >
                                  <Download className="h-3.5 w-3.5 text-emerald-800" /> Unduh PDF ({sub.fileName})
                                </a>
                              ) : (
                                <a
                                  href={sub.taskUrl}
                                  onClick={(e) => { e.preventDefault(); alert(`Simulasi mengunduh file tugas: ${sub.fileName}`); }}
                                  className="text-emerald-700 hover:underline flex items-center gap-1 text-xs font-semibold"
                                >
                                  <Download className="h-3.5 w-3.5" /> {sub.fileName}
                                </a>
                              )}
                            </td>
                            <td className="p-4 text-xs text-gray-500">
                              {new Date(sub.submittedAt).toLocaleDateString("id-ID", {
                                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                              })}
                            </td>
                            <td className="p-4">
                              {isGraded ? (
                                <span className={`font-bold font-mono text-xs px-2.5 py-1 rounded-full ${
                                  Number(sub.grade) >= 80 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                                }`}>
                                  Score: {sub.grade}
                                </span>
                              ) : (
                                <span className="text-xs bg-red-50 text-red-600 border border-red-100 px-2 py-0.5 rounded font-semibold animate-pulse">
                                  Belum Dinilai
                                </span>
                              )}
                            </td>
                            <td className="p-4">
                              <button
                                onClick={() => {
                                  if (gradingId === sub.id) {
                                    setGradingId(null);
                                  } else {
                                    setGradingId(sub.id);
                                    setGradeValue(String(sub.grade || 85));
                                    setFeedbackValue(sub.feedback || '');
                                  }
                                }}
                                className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-emerald-800 text-xs font-bold py-1.5 px-3 rounded-lg transition-colors"
                              >
                                {isGraded ? "Edit Nilai" : "Beri Nilai"}
                              </button>
                            </td>
                          </tr>

                          {/* Grading Form Row */}
                          {gradingId === sub.id && (
                            <tr>
                              <td colSpan={6} className="bg-emerald-50/40 p-4">
                                <form onSubmit={(e) => handleGradingSubmit(e, sub.id)} className="max-w-xl bg-white p-5 rounded-xl border border-emerald-100 shadow-sm space-y-3 animate-fadeIn">
                                  <h4 className="font-bold text-xs text-emerald-950 uppercase tracking-wider">Form Penilaian & Umpan Balik</h4>
                                  <div className="grid grid-cols-4 gap-4 items-center">
                                    <div className="col-span-1">
                                      <label className="block text-xs font-semibold text-gray-700 mb-1">Nilai (0-100)</label>
                                      <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        required
                                        value={gradeValue}
                                        onChange={(e) => setGradeValue(e.target.value)}
                                        className="w-full border border-gray-200 rounded-lg p-1.5 text-center text-sm font-bold font-mono focus:outline-emerald-600"
                                      />
                                    </div>
                                    <div className="col-span-3">
                                      <label className="block text-xs font-semibold text-gray-700 mb-1">Umpan Balik Pembelajaran (Feedback)</label>
                                      <input
                                        type="text"
                                        required
                                        value={feedbackValue}
                                        onChange={(e) => setFeedbackValue(e.target.value)}
                                        placeholder="Tulis pujian atau catatan koreksi..."
                                        className="w-full border border-gray-200 rounded-lg p-1.5 text-sm focus:outline-emerald-600"
                                      />
                                    </div>
                                  </div>
                                  <div className="flex justify-end gap-2 pt-2">
                                    <button
                                      type="button"
                                      onClick={() => setGradingId(null)}
                                      className="text-xs text-gray-500 font-semibold px-3 py-1.5 hover:bg-gray-100 rounded-lg"
                                    >
                                      Batal
                                    </button>
                                    <button
                                      type="submit"
                                      className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-1.5 rounded-lg flex items-center gap-1"
                                      id={`btn-save-grade-${sub.id}`}
                                    >
                                      <Check className="h-3 w-3" /> Simpan Nilai
                                    </button>
                                  </div>
                                </form>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Q&A (Tanya Jawab Santri) */}
      {activeTab === 'qa' && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Kolom Tanya Jawab Ustadz</h2>
            <p className="text-xs text-gray-500 mt-1">Daftar pertanyaan yang diajukan oleh santri seputar materi keagamaan yang Anda bimbing.</p>
          </div>

          {myQuestionsQA.length === 0 ? (
            <div className="bg-white border rounded-xl p-8 text-center text-gray-400 space-y-2">
              <MessageSquare className="h-12 w-12 text-gray-300 mx-auto" />
              <p className="font-semibold text-gray-500">Belum ada pertanyaan masuk.</p>
              <p className="text-xs">Pertanyaan fikih atau tajwid dari santri bimbingan Anda akan otomatis muncul di menu ini.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myQuestionsQA.map((qa) => {
                const isAnswered = !!qa.answerText;
                return (
                  <div key={qa.id} className="bg-white border border-gray-100 shadow-sm rounded-xl p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-bold text-gray-900 block text-sm">{qa.studentName}</span>
                        <span className="text-[10px] text-gray-400 mt-0.5 block flex items-center gap-1">
                          Bertanya seputar: <strong className="text-emerald-800">{qa.courseTitle}</strong>
                        </span>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isAnswered ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-amber-50 text-amber-700 border border-amber-100 animate-pulse"
                      }`}>
                        {isAnswered ? "Sudah Dijawab" : "Butuh Jawaban"}
                      </span>
                    </div>

                    {/* Question Bubble */}
                    <div className="bg-gray-50 rounded-xl p-4 text-xs text-gray-700 border border-gray-100 relative">
                      <span className="font-bold text-emerald-800 text-[10px] block mb-1 uppercase tracking-wider">Pertanyaan Santri:</span>
                      "{qa.questionText}"
                    </div>

                    {/* Answer Area */}
                    {isAnswered ? (
                      <div className="bg-emerald-50/30 rounded-xl p-4 text-xs text-gray-800 border border-emerald-50">
                        <span className="font-bold text-emerald-800 text-[10px] block mb-1 uppercase tracking-wider">Jawaban Anda:</span>
                        "{qa.answerText}"
                        <span className="text-[10px] text-gray-400 block mt-2 text-right">Dijawab pada: {new Date(qa.answeredAt!).toLocaleDateString("id-ID")}</span>
                      </div>
                    ) : (
                      <div>
                        {answeringId === qa.id ? (
                          <form onSubmit={(e) => handleAnswerSubmit(e, qa.id)} className="space-y-3 mt-3 animate-fadeIn">
                            <textarea
                              required
                              value={answerText}
                              onChange={(e) => setAnswerText(e.target.value)}
                              rows={3}
                              placeholder="Tuliskan dalil dan penjelasan secara ilmiah dan bijaksana..."
                              className="w-full border border-gray-200 rounded-lg p-2.5 text-xs focus:outline-emerald-600"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setAnsweringId(null)}
                                className="text-xs text-gray-500 px-3 py-1 hover:bg-gray-100 rounded-lg"
                              >
                                Batal
                              </button>
                              <button
                                type="submit"
                                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold py-1 px-4 rounded-lg flex items-center gap-1 shadow-sm"
                                id={`btn-submit-answer-${qa.id}`}
                              >
                                <Send className="h-3.5 w-3.5" /> Kirim Jawaban
                              </button>
                            </div>
                          </form>
                        ) : (
                          <button
                            onClick={() => { setAnsweringId(qa.id); setAnswerText(''); }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-1.5 px-4 rounded-lg transition-colors flex items-center gap-1"
                            id={`btn-open-answer-${qa.id}`}
                          >
                            <MessageCircle className="h-3.5 w-3.5" /> Berikan Jawaban Ustadz
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Materials Review (Sesi Kelas Pengampu) */}
      {activeTab === 'materials' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Portal Kurikulum & Penyiapan Materi</h2>
              <p className="text-xs text-slate-500 mt-1">
                Gunakan menu ini untuk menyisipkan video pengajaran, mengunggah soal kuis evaluasi, dan menyiapkan tugas tiap pertemuan.
              </p>
            </div>
          </div>

          {myCourses.length === 0 ? (
            <div className="bg-white border rounded-xl p-8 text-center text-gray-400 space-y-2">
              <BookOpen className="h-12 w-12 text-gray-300 mx-auto" />
              <p className="font-semibold text-gray-500">Anda tidak mengampu kelas aktif saat ini.</p>
              <p className="text-xs">Hubungi Admin Pesantren Virtual Nur Muhammad Banjaran untuk mendaftarkan Anda sebagai Pengampu.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Course selector pills */}
              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">Pilih Kelas Pengampu:</label>
                <div className="flex gap-2 flex-wrap bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                  {myCourses.map(c => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setSelectedCourseId(c.id);
                        setEditingSession(null);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${selectedCourseId === c.id ? 'bg-emerald-900 text-white shadow' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'}`}
                    >
                      {c.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Course Sesi Timeline */}
              {(() => {
                const currentCourse = courses.find(c => c.id === selectedCourseId);
                if (!currentCourse) return null;

                return (
                  <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-4 gap-4">
                      <div>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-200 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
                          {currentCourse.category}
                        </span>
                        <h3 className="font-black text-slate-950 text-lg mt-2">{currentCourse.title}</h3>
                        <p className="text-xs text-slate-500 mt-1">{currentCourse.description}</p>
                      </div>

                      <button
                        onClick={() => {
                          setEditingSession({ id: 'new' });
                          setSessionTitle(`Pertemuan ${currentCourse.sessions.length + 1}: `);
                          setSessionDescription('');
                          setSessionVideoUrl('https://www.youtube.com/embed/SOfv6M8AxeQ');
                          setSessionTaskName('');
                          setSessionTaskUrl('#');
                          setQuizQuestions([
                            {
                              id: `q_${Math.random().toString(36).substring(2, 9)}`,
                              question: "Apakah hukum dasar bahasan ini?",
                              options: ["Wajib", "Sunnah", "Haram", "Makruh"],
                              answerIndex: 0
                            }
                          ]);
                        }}
                        className="bg-emerald-800 hover:bg-emerald-950 text-white text-xs font-black py-2.5 px-4 rounded-xl flex items-center gap-1.5 shadow transition-all cursor-pointer self-start"
                      >
                        <Plus className="h-4 w-4" /> Tambah Sesi Pertemuan
                      </button>
                    </div>

                    {currentCourse.sessions.length === 0 ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center text-slate-400">
                        <p className="font-bold">Belum ada sesi pertemuan kajian.</p>
                        <p className="text-xs">Klik tombol di atas untuk meluncurkan pertemuan pertama.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {currentCourse.sessions.map((ses) => {
                          const q = ses.quiz?.[0];
                          return (
                            <div key={ses.id} className="border border-slate-200 rounded-xl p-5 bg-slate-50/30 hover:bg-slate-50/70 transition-all flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                              <div className="space-y-3 flex-1">
                                <div>
                                  <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider font-mono">Sesi Ke-{ses.order}</span>
                                  <h4 className="font-extrabold text-sm text-slate-900 mt-0.5">{ses.title}</h4>
                                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{ses.description}</p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                  {/* Video */}
                                  <div className="bg-white border border-slate-200 p-2.5 rounded-xl flex items-center gap-2">
                                    <Video className="h-4 w-4 text-red-600 shrink-0" />
                                    <div className="truncate">
                                      <span className="font-bold block text-[10px] text-slate-400 uppercase tracking-wide">Video Pengajaran:</span>
                                      <span className="font-mono text-[11px] text-slate-700 truncate block">{ses.videoUrl}</span>
                                    </div>
                                  </div>

                                  {/* Task */}
                                  <div className="bg-white border border-slate-200 p-2.5 rounded-xl flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-blue-600 shrink-0" />
                                    <div className="truncate">
                                      <span className="font-bold block text-[10px] text-slate-400 uppercase tracking-wide">Tugas Santri:</span>
                                      <span className="font-semibold text-[11px] text-slate-700 truncate block">{ses.taskAttachmentName || "Tidak ada tugas"}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Quiz Preview */}
                                {q && (
                                  <div className="bg-emerald-50/50 border border-emerald-100 p-3 rounded-xl space-y-2">
                                    <div className="flex items-center gap-1.5 text-emerald-900 font-extrabold text-xs">
                                      <HelpCircle className="h-4 w-4 text-emerald-700" />
                                      <span>Soal Kuis Pemahaman Santri:</span>
                                    </div>
                                    <p className="text-xs font-semibold text-slate-800">Q: "{q.question}"</p>
                                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 font-medium">
                                      {q.options.map((opt, idx) => (
                                        <div key={idx} className={`p-1.5 rounded-lg border ${idx === q.answerIndex ? 'bg-emerald-100/60 border-emerald-200 text-emerald-950 font-bold' : 'bg-white border-slate-200'}`}>
                                          {String.fromCharCode(65 + idx)}. {opt} {idx === q.answerIndex && "✓"}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>

                              <button
                                onClick={() => {
                                  setEditingSession(ses);
                                  setSessionTitle(ses.title);
                                  setSessionDescription(ses.description);
                                  setSessionVideoUrl(ses.videoUrl || "https://www.youtube.com/embed/SOfv6M8AxeQ");
                                  setSessionTaskName(ses.taskAttachmentName || "");
                                  setSessionTaskUrl(ses.taskAttachmentUrl || "");
                                  
                                  const initialQuiz = (ses.quiz && ses.quiz.length > 0) ? ses.quiz : [
                                    {
                                      id: `q_${Math.random().toString(36).substring(2, 9)}`,
                                      question: "Apakah hukum dasar bahasan ini?",
                                      options: ["Wajib", "Sunnah", "Haram", "Makruh"],
                                      answerIndex: 0
                                    }
                                  ];
                                  setQuizQuestions(initialQuiz);
                                }}
                                className="px-3.5 py-2 border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 text-slate-700 hover:text-emerald-950 text-xs font-black rounded-xl bg-white shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer self-start"
                              >
                                <Pencil className="h-3.5 w-3.5 text-emerald-800" /> Edit Sesi & Kuis
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {/* Session Editor Modal Form */}
          {editingSession && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 overflow-y-auto max-h-[90vh] animate-fadeIn">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                  <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-emerald-800" /> {editingSession.id === 'new' ? 'TAMBAH PERTEMUAN BARU' : 'EDIT SESI PERTEMUAN & KUIS'}
                  </h3>
                  <button onClick={() => setEditingSession(null)} className="text-slate-400 hover:text-slate-600 p-1 bg-slate-100 rounded-full">
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveSession} className="space-y-4 text-left">
                  {/* Title */}
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Judul Pertemuan Sesi</label>
                    <input
                      type="text"
                      required
                      value={sessionTitle}
                      onChange={(e) => setSessionTitle(e.target.value)}
                      placeholder="Contoh: Pertemuan 1: Thaharah & Macam Air"
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Deskripsi Sesi / Penjelasan Materi</label>
                    <textarea
                      required
                      value={sessionDescription}
                      onChange={(e) => setSessionDescription(e.target.value)}
                      rows={3}
                      placeholder="Uraikan intisari kajian atau materi ringkas pada sesi ini..."
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 focus:outline-emerald-600 leading-relaxed"
                    />
                  </div>

                  {/* Video URL */}
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Video Pembelajaran (YouTube Embed URL)</label>
                    <input
                      type="text"
                      required
                      value={sessionVideoUrl}
                      onChange={(e) => setSessionVideoUrl(e.target.value)}
                      placeholder="Contoh: https://www.youtube.com/embed/SOfv6M8AxeQ"
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 font-mono focus:outline-emerald-600"
                    />
                    <span className="text-[9px] text-slate-400 block mt-0.5">Wajib menggunakan format URL Youtube embed (contoh: /embed/ID_VIDEO).</span>
                  </div>

                  {/* Task Section */}
                  <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Nama File Tugas Santri</label>
                      <input
                        type="text"
                        required
                        value={sessionTaskName}
                        onChange={(e) => setSessionTaskName(e.target.value)}
                        placeholder="Contoh: lembar_tugas_pertemuan_1.pdf"
                        className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">URL Penugasan</label>
                      <input
                        type="text"
                        required
                        value={sessionTaskUrl}
                        onChange={(e) => setSessionTaskUrl(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-600 focus:outline-emerald-600"
                      />
                    </div>
                  </div>                   {/* Quiz Section */}
                  <div className="border-t border-slate-100 pt-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <HelpCircle className="h-4 w-4 text-emerald-800" />
                        <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">KUIS EVALUASI (PILIHAN GANDA)</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddQuizQuestion}
                        className="flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1.5 rounded-lg transition-all"
                      >
                        <Plus className="h-3.5 w-3.5" /> Tambah Pertanyaan Kuis
                      </button>
                    </div>

                    <div className="space-y-4">
                      {quizQuestions.map((q, qIdx) => (
                        <div key={q.id || qIdx} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 relative">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-extrabold text-emerald-950 uppercase tracking-wider bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">Pertanyaan #{qIdx + 1}</span>
                            {quizQuestions.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveQuizQuestion(qIdx)}
                                className="text-[10px] font-bold text-red-600 bg-red-50 hover:bg-red-100 px-2 py-1 rounded transition-colors"
                              >
                                Hapus Soal
                              </button>
                            )}
                          </div>

                          <div>
                            <label className="block text-[9px] font-extrabold text-slate-400 uppercase mb-1">Pertanyaan Kuis</label>
                            <input
                              type="text"
                              required
                              value={q.question}
                              onChange={(e) => handleUpdateQuizQuestion(qIdx, 'question', e.target.value)}
                              placeholder="Tuliskan butir soal pertanyaan kuis..."
                              className="w-full border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 bg-white focus:outline-emerald-600"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            {q.options.map((opt, optIdx) => (
                              <div key={optIdx}>
                                <label className="block text-[9px] font-extrabold text-slate-400 mb-0.5">Opsi {String.fromCharCode(65 + optIdx)}</label>
                                <input
                                  type="text"
                                  required
                                  value={opt}
                                  onChange={(e) => handleUpdateQuizOption(qIdx, optIdx, e.target.value)}
                                  className="w-full border border-slate-200 rounded-lg p-1.5 text-xs bg-white focus:outline-emerald-600"
                                />
                              </div>
                            ))}
                          </div>

                          <div>
                            <label className="block text-[9px] font-extrabold text-slate-400 uppercase mb-1">Opsi Jawaban yang Benar</label>
                            <select
                              value={q.answerIndex}
                              onChange={(e) => handleUpdateQuizQuestion(qIdx, 'answerIndex', Number(e.target.value))}
                              className="w-full border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 bg-white focus:outline-emerald-600"
                            >
                              <option value={0}>Opsi A</option>
                              <option value={1}>Opsi B</option>
                              <option value={2}>Opsi C</option>
                              <option value={3}>Opsi D</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Submit button */}
                  <button
                    type="submit"
                    className="w-full mt-4 bg-emerald-800 hover:bg-emerald-950 text-white font-black py-2.5 px-4 rounded-xl shadow-md transition-all text-xs cursor-pointer"
                  >
                    Simpan Sesi Pertemuan & Kurikulum
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Scores & Attendance */}
      {activeTab === 'scores' && (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Absensi & Riwayat Nilai Kuis Santri</h2>
            <p className="text-xs text-gray-500 mt-1">Audit keaktifan daftar hadir santri serta pencapaian skor kuis interaktif setelah materi selesai.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Box Attendance */}
            <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm text-gray-950 flex items-center gap-1.5 border-b pb-2">
                <Users className="h-4 w-4 text-emerald-800" /> Log Absensi / Kehadiran Santri
              </h3>
              {attendances.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-6">Belum ada santri yang menandai absensi kehadiran.</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {attendances.map((att) => (
                    <div key={att.id} className="border border-gray-50 rounded-lg p-3 flex justify-between items-center text-xs hover:bg-gray-50">
                      <div>
                        <span className="font-bold text-gray-900 block">{att.studentName}</span>
                        <span className="text-gray-500 block text-[10px] mt-0.5">{att.sessionTitle}</span>
                      </div>
                      <span className={`font-bold px-2.5 py-1 rounded text-[10px] ${
                        att.status === 'hadir' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {att.status.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Box Quiz Achievements */}
            <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm text-gray-950 flex items-center gap-1.5 border-b pb-2">
                <Award className="h-4 w-4 text-indigo-800" /> Hasil Kuis Pemahaman Santri
              </h3>
              {quizAttempts.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-6">Belum ada pengerjaan kuis kuis yang terekam.</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {quizAttempts.map((attempt) => (
                    <div key={attempt.id} className="border border-gray-50 rounded-lg p-3 flex justify-between items-center text-xs hover:bg-gray-50">
                      <div>
                        <span className="font-bold text-gray-900 block">{attempt.studentName}</span>
                        <span className="text-gray-500 block text-[10px] mt-0.5">{attempt.sessionTitle}</span>
                      </div>
                      <span className={`font-mono font-bold text-xs px-2.5 py-1 rounded-full ${
                        attempt.score >= 80 ? "bg-indigo-50 text-indigo-700" : "bg-amber-50 text-amber-700"
                      }`}>
                        Skor: {attempt.score}/100
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Tab 5: Edit Profile */}
      {activeTab === 'profile' && (
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto animate-fadeIn" id="teacher-profile-form-container">
          <div className="border-b border-slate-100 pb-4 mb-6">
            <h2 className="text-xl font-bold text-slate-900">Edit Profil Anda</h2>
            <p className="text-xs text-slate-500 mt-1">Perbarui biodata pribadi, penulisan nama dalam tulisan Arab, serta kata sandi akun Ustadz Anda.</p>
          </div>

          <form onSubmit={handleUpdateMyProfile} className="space-y-5">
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
                <span className="font-bold text-xs text-slate-800 block">Ganti Foto Profil Anda</span>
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
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Nama Lengkap (Latin)</label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-emerald-600 font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Nama dalam Tulisan Arab</label>
                <input
                  type="text"
                  value={profileArabic}
                  onChange={(e) => setProfileArabic(e.target.value)}
                  placeholder="مثال: الأستاذ محمد"
                  dir="rtl"
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-sm text-slate-800 focus:outline-emerald-600 font-semibold text-right"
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
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Spesialisasi / Bidang Keahlian</label>
              <input
                type="text"
                value={profileSpecialty}
                onChange={(e) => setProfileSpecialty(e.target.value)}
                placeholder="Contoh: Tafsir, Fiqih Syafii, Tarikh Islam"
                className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-emerald-600 font-medium"
              />
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Biografi Singkat</label>
              <textarea
                value={profileBio}
                onChange={(e) => setProfileBio(e.target.value)}
                rows={3}
                placeholder="Uraikan biografi singkat Anda untuk santri..."
                className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-emerald-600 leading-relaxed"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-800 hover:bg-emerald-950 text-white font-black py-3 px-4 rounded-xl shadow-md transition-all text-xs cursor-pointer"
            >
              Simpan Perubahan Profil Saya
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
