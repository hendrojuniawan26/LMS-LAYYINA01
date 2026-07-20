import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import QuranLogo from "./components/QuranLogo";
import { User, Course, Enrollment, Attendance, Submission, QuizAttempt, Note, QuestionQA, Reminder } from "./types";
import Navbar from "./components/Navbar";
import StudentDashboard from "./components/StudentDashboard";
import TeacherDashboard from "./components/TeacherDashboard";
import AdminDashboard from "./components/AdminDashboard";
import TestimonialsSlider from "./components/TestimonialsSlider";
import { BookOpen, UserCheck, ShieldAlert, GraduationCap, Lock, Mail, UserPlus, LogIn, Sparkles, CheckCircle, XCircle, AlertCircle, Eye, EyeOff, X, KeyRound, Sun, Moon } from "lucide-react";
import {
  initializeClientDB,
  getLocalDB,
  clientAuthLogin,
  clientAuthRegister,
  clientEnroll,
  clientUploadProof,
  clientMarkAttendance,
  clientSubmitTask,
  clientSubmitQuizAttempt,
  clientSaveNote,
  clientDeleteNote,
  clientAskQuestion,
  clientMarkReminderAsRead,
  clientAddUser,
  clientDeleteUser,
  clientUpdateUser,
  clientAddCourse,
  clientUpdateCourse,
  clientApproveEnrollment,
  clientUpdateEnrollment,
  clientDeleteEnrollment,
  clientGradeSubmission,
  clientAnswerQuestion,
  clientGetRankings
} from "./utils/clientDb";

export default function App() {
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");

  // Register form state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regWhatsapp, setRegWhatsapp] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Forgot password state
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Dynamic DB state loaded from APIs
  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [questionsQA, setQuestionsQA] = useState<QuestionQA[]>([]);
  const [rankings, setRankings] = useState<any[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  // Local/client mode compatibility flag
  const [isLocalMode, setIsLocalMode] = useState(false);

  // Dark mode state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("theme");
    return saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
  });

  // Toggle dark mode classes on root HTML
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode]);

  // Initialize client DB on startup
  useEffect(() => {
    initializeClientDB();
  }, []);

  const loadFromLocalStorage = () => {
    const db = getLocalDB();
    setCourses(db.courses);
    setEnrollments(db.enrollments);
    setAttendances(db.attendances);
    setSubmissions(db.submissions);
    setQuizAttempts(db.quizAttempts);
    setNotes(db.notes);
    setQuestionsQA(db.questionsQA);
    setReminders(db.reminders);
    setUsers(db.users);
    setRankings(clientGetRankings());
  };

  const fetchJson = async (url: string) => {
    const r = await fetch(url);
    if (!r.ok) {
      throw new Error(`HTTP ${r.status}`);
    }
    const contentType = r.headers.get("content-type");
    if (contentType && contentType.includes("text/html")) {
      throw new Error(`HTML response received instead of JSON for ${url}`);
    }
    return r.json();
  };

  // Refresh helper
  const fetchData = async () => {
    await initializeClientDB();

    if (isLocalMode) {
      loadFromLocalStorage();
      return;
    }

    try {
      const [
        resCourses,
        resEnrollments,
        resAttendance,
        resSubmissions,
        resQuiz,
        resNotes,
        resQA,
        resRankings,
        resReminders,
        resUsers
      ] = await Promise.all([
        fetchJson("/api/courses"),
        fetchJson("/api/enrollments"),
        fetchJson("/api/attendance"),
        fetchJson("/api/submissions"),
        fetchJson("/api/quiz-attempts"),
        fetchJson("/api/notes"),
        fetchJson("/api/qa"),
        fetchJson("/api/ranking"),
        fetchJson("/api/reminders"),
        fetchJson("/api/users")
      ]);

      setCourses(resCourses);
      setEnrollments(resEnrollments);
      setAttendances(resAttendance);
      setSubmissions(resSubmissions);
      setQuizAttempts(resQuiz);
      setNotes(resNotes);
      setQuestionsQA(resQA);
      setRankings(resRankings);
      setReminders(resReminders);
      setUsers(resUsers);
    } catch (err) {
      console.warn("Backend API offline or static hosting detected. Running in client-side LocalStorage fallback database mode.", err);
      setIsLocalMode(true);
      loadFromLocalStorage();
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, isLocalMode]);

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    if (isLocalMode) {
      try {
        const data = clientAuthLogin(loginEmail, loginPassword);
        setUser(data.user);
        setToken(data.token);
      } catch (err: any) {
        setAuthError(err.message || "Login gagal");
      }
      return;
    }
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.message || "Login gagal");
        return;
      }
      setUser(data.user);
      setToken(data.token);
    } catch (err) {
      setAuthError("Gagal menghubungi server");
    }
  };

  // Handle Demo Shortcut logins
  const handleShortcutLogin = (role: 'santri' | 'ustadz' | 'admin') => {
    setAuthError("");
    setAuthSuccess("");
    if (role === 'santri') {
      setLoginEmail("santri.budi@kursus.id");
      setLoginPassword("santri123");
    } else if (role === 'ustadz') {
      setLoginEmail("ustadz.ahmad@kursus.id");
      setLoginPassword("ustadz123");
    } else if (role === 'admin') {
      setLoginEmail("admin@kursus.id");
      setLoginPassword("admin123");
    }
  };

  // Handle Registration
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    if (isLocalMode) {
      try {
        const data = clientAuthRegister(regName, regEmail, regPassword, regWhatsapp);
        setAuthSuccess("Pendaftaran santri berhasil! Silakan masuk dengan akun baru.");
        setIsRegistering(false);
        setLoginEmail(regEmail);
        setLoginPassword(regPassword);
      } catch (err: any) {
        setAuthError(err.message || "Pendaftaran gagal");
      }
      return;
    }
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: regName, email: regEmail, password: regPassword, whatsapp: regWhatsapp })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.message || "Pendaftaran gagal");
        return;
      }
      setAuthSuccess("Pendaftaran santri berhasil! Silakan masuk dengan akun baru.");
      setIsRegistering(false);
      setLoginEmail(regEmail);
      setLoginPassword(regPassword);
    } catch (err) {
      setAuthError("Gagal menghubungi server");
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setLoginPassword("");
  };

  // API operations matching each dashboard's triggers
  const handleEnroll = async (courseId: string, courseTitle: string, price: number) => {
    if (!user) return;
    if (isLocalMode) {
      clientEnroll(user.id, user.name, courseId, courseTitle, price);
      await fetchData();
      return;
    }
    try {
      await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: user.id,
          studentName: user.name,
          courseId,
          courseTitle,
          price
        })
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUploadProof = async (enrollmentId: string, proofUrl: string) => {
    if (isLocalMode) {
      clientUploadProof(enrollmentId, proofUrl);
      await fetchData();
      return;
    }
    try {
      await fetch(`/api/enrollments/${enrollmentId}/upload-proof`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentProofUrl: proofUrl })
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAttendance = async (courseId: string, sessionId: string, sessionTitle: string, status: 'hadir' | 'izin' | 'sakit') => {
    if (!user) return;
    if (isLocalMode) {
      clientMarkAttendance(user.id, user.name, courseId, sessionId, sessionTitle, status);
      await fetchData();
      return;
    }
    try {
      await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: user.id,
          studentName: user.name,
          courseId,
          sessionId,
          sessionTitle,
          status
        })
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitTask = async (courseId: string, sessionId: string, sessionTitle: string, taskUrl: string, fileName: string) => {
    if (!user) return;
    if (isLocalMode) {
      clientSubmitTask(user.id, user.name, courseId, sessionId, sessionTitle, taskUrl, fileName);
      await fetchData();
      return;
    }
    try {
      await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: user.id,
          studentName: user.name,
          courseId,
          sessionId,
          sessionTitle,
          taskUrl,
          fileName
        })
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitQuizAttempt = async (courseId: string, sessionId: string, sessionTitle: string, score: number) => {
    if (!user) return;
    if (isLocalMode) {
      clientSubmitQuizAttempt(user.id, user.name, courseId, sessionId, sessionTitle, score);
      await fetchData();
      return;
    }
    try {
      await fetch("/api/quiz-attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: user.id,
          studentName: user.name,
          courseId,
          sessionId,
          sessionTitle,
          score
        })
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveNote = async (noteObj: any) => {
    if (isLocalMode) {
      clientSaveNote(noteObj);
      await fetchData();
      return;
    }
    try {
      await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(noteObj)
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (isLocalMode) {
      clientDeleteNote(id);
      await fetchData();
      return;
    }
    try {
      await fetch(`/api/notes/${id}`, {
        method: "DELETE"
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAskQuestion = async (courseId: string, courseTitle: string, sessionId: string, sessionTitle: string, questionText: string, ustadzId: string) => {
    if (!user) return;
    if (isLocalMode) {
      clientAskQuestion(user.id, user.name, courseId, courseTitle, sessionId, sessionTitle, questionText, ustadzId);
      await fetchData();
      return;
    }
    try {
      await fetch("/api/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: user.id,
          studentName: user.name,
          courseId,
          courseTitle,
          sessionId,
          sessionTitle,
          questionText,
          ustadzId
        })
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkReminderAsRead = async (id: string) => {
    if (isLocalMode) {
      clientMarkReminderAsRead(id);
      await fetchData();
      return;
    }
    try {
      await fetch(`/api/reminders/${id}/read`, {
        method: "POST"
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Admin APIs
  const handleAddUser = async (userObj: any) => {
    if (isLocalMode) {
      try {
        clientAddUser(userObj);
        alert("Pengguna baru berhasil ditambahkan!");
        await fetchData();
      } catch (err: any) {
        alert(err.message || "Gagal menambahkan user");
      }
      return;
    }
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userObj)
      });
      if (res.ok) {
        alert("Pengguna baru berhasil ditambahkan!");
        await fetchData();
      } else {
        const d = await res.json();
        alert(d.message || "Gagal menambahkan user");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (isLocalMode) {
      try {
        clientDeleteUser(id);
        await fetchData();
      } catch (err: any) {
        alert(err.message || "Gagal menghapus user");
      }
      return;
    }
    try {
      await fetch(`/api/users/${id}`, { method: "DELETE" });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateUser = async (id: string, userObj: any) => {
    if (isLocalMode) {
      try {
        const updated = clientUpdateUser(id, userObj);
        if (user && user.id === id) {
          setUser(updated);
        }
        setUsers(prev => prev.map(u => u.id === id ? updated : u));
        setRankings(prev => prev.map(r => r.id === id ? { ...r, name: updated.name, nameArabic: updated.nameArabic, profilePic: updated.profilePic } : r));
        
        fetchData().catch(console.error);
        return { success: true, user: updated };
      } catch (err: any) {
        alert(err.message || "Gagal memperbarui profil");
        return { success: false, message: err.message };
      }
    }
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userObj)
      });
      const data = await res.json();
      if (res.ok) {
        if (user && user.id === id) {
          setUser(data.user);
        }
        setUsers(prev => prev.map(u => u.id === id ? data.user : u));
        setRankings(prev => prev.map(r => r.id === id ? { ...r, name: data.user.name, nameArabic: data.user.nameArabic, profilePic: data.user.profilePic } : r));
        
        fetchData().catch(console.error);
        return { success: true, user: data.user };
      } else {
        alert(data.message || "Gagal memperbarui profil");
        return { success: false, message: data.message };
      }
    } catch (err) {
      console.error(err);
      return { success: false, message: "Terjadi kesalahan koneksi" };
    }
  };

  const handleAddCourse = async (courseObj: any) => {
    if (isLocalMode) {
      clientAddCourse(courseObj);
      alert("Kelas kajian baru berhasil diterbitkan!");
      await fetchData();
      return;
    }
    try {
      await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(courseObj)
      });
      alert("Kelas kajian baru berhasil diterbitkan!");
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateCourse = async (id: string, courseObj: any) => {
    if (isLocalMode) {
      clientUpdateCourse(id, courseObj);
      alert("Detail kelas berhasil diperbarui!");
      await fetchData();
      return;
    }
    try {
      // Optimistic/Immediate UI update
      setCourses(prev => prev.map(c => c.id === id ? { ...c, ...courseObj } : c));

      await fetch(`/api/courses/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(courseObj)
      });
      alert("Detail kelas berhasil diperbarui!");
      
      fetchData().catch(console.error);
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveEnrollment = async (enrollmentId: string) => {
    if (isLocalMode) {
      clientApproveEnrollment(enrollmentId);
      alert("Pembayaran terverifikasi! Akses kelas santri telah terbuka.");
      await fetchData();
      return;
    }
    try {
      await fetch(`/api/enrollments/${enrollmentId}/approve`, {
        method: "POST"
      });
      alert("Pembayaran terverifikasi! Akses kelas santri telah terbuka.");
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateEnrollment = async (id: string, enrollObj: any) => {
    if (isLocalMode) {
      clientUpdateEnrollment(id, enrollObj);
      alert("Status transaksi berhasil diubah!");
      await fetchData();
      return;
    }
    try {
      await fetch(`/api/enrollments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enrollObj)
      });
      alert("Status transaksi berhasil diubah!");
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteEnrollment = async (id: string) => {
    if (isLocalMode) {
      clientDeleteEnrollment(id);
      alert("Transaksi pendaftaran berhasil dihapus!");
      await fetchData();
      return;
    }
    try {
      await fetch(`/api/enrollments/${id}`, {
        method: "DELETE"
      });
      alert("Transaksi pendaftaran berhasil dihapus!");
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Teacher APIs
  const handleGradeSubmission = async (submissionId: string, grade: number, feedback: string) => {
    if (isLocalMode) {
      clientGradeSubmission(submissionId, grade, feedback);
      alert("Nilai tugas berhasil diserahkan.");
      await fetchData();
      return;
    }
    try {
      await fetch(`/api/submissions/${submissionId}/grade`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grade, feedback })
      });
      alert("Nilai tugas berhasil diserahkan.");
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAnswerQuestion = async (qaId: string, answerText: string) => {
    if (!user) return;
    if (isLocalMode) {
      clientAnswerQuestion(qaId, answerText, user.name);
      alert("Tanggapan ustadz berhasil terkirim.");
      await fetchData();
      return;
    }
    try {
      await fetch(`/api/qa/${qaId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answerText, answeredBy: user.name })
      });
      alert("Tanggapan ustadz berhasil terkirim.");
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Real-time Validation State check helpers
  const validateEmail = (email: string) => {
    if (!email) return { isValid: true, msg: "" };
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    return {
      isValid: valid,
      msg: valid ? "Format email valid" : "Format email tidak valid (contoh: nama@domain.com)"
    };
  };

  const validatePassword = (password: string) => {
    if (!password) return { isValid: true, msg: "" };
    const valid = password.length >= 6;
    return {
      isValid: valid,
      msg: valid ? "Kata sandi memenuhi syarat" : "Kata sandi minimal 6 karakter"
    };
  };

  const validateName = (name: string) => {
    if (!name) return { isValid: true, msg: "" };
    const valid = name.trim().length >= 3;
    return {
      isValid: valid,
      msg: valid ? "Nama memenuhi syarat" : "Nama lengkap minimal 3 karakter"
    };
  };

  const validateWhatsapp = (whatsapp: string) => {
    if (!whatsapp) return { isValid: true, msg: "" };
    const digits = whatsapp.replace(/[\s+-]/g, "");
    const valid = /^[0-9]{10,15}$/.test(digits);
    return {
      isValid: valid,
      msg: valid ? "Nomor WhatsApp valid" : "Harus berupa angka (10-15 digit)"
    };
  };

  const loginEmailVal = validateEmail(loginEmail);
  const loginPasswordVal = validatePassword(loginPassword);

  const regNameVal = validateName(regName);
  const regEmailVal = validateEmail(regEmail);
  const regWhatsappVal = validateWhatsapp(regWhatsapp);
  const regPasswordVal = validatePassword(regPassword);

  const isLoginFormValid = !!(loginEmail && loginPassword && loginEmailVal.isValid && loginPasswordVal.isValid);
  const isRegFormValid = !!(regName && regEmail && regWhatsapp && regPassword && 
    regNameVal.isValid && regEmailVal.isValid && regWhatsappVal.isValid && regPasswordVal.isValid);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailVal = validateEmail(forgotEmail);
    if (!forgotEmail || !emailVal.isValid) {
      setForgotError("Silakan masukkan email yang valid.");
      return;
    }

    setIsForgotPasswordOpen(false);
    showToast(`Instruksi pemulihan kata sandi telah dikirim ke ${forgotEmail}!`, "success");
    setForgotEmail("");
    setForgotError("");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans" id="app-root-wrapper">
      
      {/* If Logged In, show Navbar + Dashboard based on Role */}
      {user ? (
        <>
          <Navbar
            user={user}
            onLogout={handleLogout}
            reminders={reminders}
            onMarkAsRead={handleMarkReminderAsRead}
            isDarkMode={isDarkMode}
            onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          />
          <main className="flex-1">
            {user.role === "santri" && (
              <StudentDashboard
                user={user}
                courses={courses}
                enrollments={enrollments}
                attendances={attendances}
                submissions={submissions}
                quizAttempts={quizAttempts}
                notes={notes}
                questionsQA={questionsQA}
                rankings={rankings}
                reminders={reminders}
                onEnroll={handleEnroll}
                onUploadProof={handleUploadProof}
                onMarkAttendance={handleMarkAttendance}
                onSubmitTask={handleSubmitTask}
                onSubmitQuizAttempt={handleSubmitQuizAttempt}
                onSaveNote={handleSaveNote}
                onDeleteNote={handleDeleteNote}
                onAskQuestion={handleAskQuestion}
                onUpdateUser={handleUpdateUser}
              />
            )}
            {user.role === "ustadz" && (
              <TeacherDashboard
                user={user}
                courses={courses}
                submissions={submissions}
                questionsQA={questionsQA}
                attendances={attendances}
                quizAttempts={quizAttempts}
                onGradeSubmission={handleGradeSubmission}
                onAnswerQuestion={handleAnswerQuestion}
                onUpdateCourse={handleUpdateCourse}
                onUpdateUser={handleUpdateUser}
              />
            )}
            {user.role === "admin" && (
              <AdminDashboard
                user={user}
                users={users}
                courses={courses}
                enrollments={enrollments}
                onAddUser={handleAddUser}
                onDeleteUser={handleDeleteUser}
                onAddCourse={handleAddCourse}
                onUpdateCourse={handleUpdateCourse}
                onApproveEnrollment={handleApproveEnrollment}
                onUpdateEnrollment={handleUpdateEnrollment}
                onDeleteEnrollment={handleDeleteEnrollment}
                onUpdateUser={handleUpdateUser}
              />
            )}
          </main>
          
          {/* Subtle footer */}
          <footer className="bg-emerald-950 text-emerald-300 py-6 text-center text-xs border-t border-emerald-900 mt-auto">
            <p className="font-semibold tracking-wide">© 2026 PESANTREN VIRTUAL NUR MUHAMMAD BANJARAN</p>
            <p className="text-[10px] text-emerald-400/80 mt-1">Dikelola secara aman dan terintegrasi oleh Pesantren Virtual Nur Muhammad Banjaran.</p>
          </footer>
        </>
      ) : (
        /* Authentication Screen (Login / Register) */
        <div className="flex-1 flex flex-col lg:flex-row min-h-screen" id="auth-layout-container">
          
          {/* Left Decorative branding section */}
          <div className="lg:w-1/2 bg-gradient-to-br from-emerald-800 via-emerald-900 to-teal-950 text-white flex flex-col justify-between p-8 sm:p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.15),transparent_40%)]" />
            
            {/* Top Logo */}
            <div className="flex items-center space-x-3 z-10">
              <QuranLogo size="md" />
              <div>
                <span className="font-black text-xl tracking-tight block text-white">PESANTREN VIRTUAL</span>
                <span className="text-[10px] uppercase tracking-widest text-emerald-300 block -mt-1 font-extrabold">NUR MUHAMMAD BANJARAN</span>
              </div>
            </div>

            {/* Middle Quote */}
            <div className="my-auto py-12 space-y-6 z-10 max-w-lg">
              <Sparkles className="h-8 w-8 text-amber-400 animate-pulse" />
              <blockquote className="space-y-3">
                <p className="text-xl sm:text-2xl font-black leading-tight italic">
                  "Barangsiapa yang menempuh suatu jalan untuk mencari ilmu, maka Allah akan memudahkan baginya jalan menuju surga."
                </p>
                <cite className="block text-xs font-semibold text-emerald-300/90 tracking-wide">— HR. Muslim no. 2699</cite>
              </blockquote>
              <div className="space-y-2 border-l-2 border-emerald-400/40 pl-4 py-1 text-xs text-emerald-100/90 leading-relaxed">
                <p>✓ Materi Terstruktur dengan Rekaman Video & Teks Tafsir</p>
                <p>✓ Uji Pemahaman Kuis Interaktif tiap Pertemuan Sesi</p>
                <p>✓ Bimbingan Q&A dan Tanya Jawab Interaktif bersama Ustadz</p>
                <p>✓ Sistem Sertifikasi Resmi Pesantren Virtual Nur Muhammad Banjaran</p>
              </div>
            </div>

            {/* Testimonials Slider Section */}
            <div className="z-10 w-full max-w-lg mb-6">
              <TestimonialsSlider />
            </div>

            {/* Bottom Credit */}
            <div className="text-xs text-emerald-400/80 z-10 pt-4">
              © 2026 Pesantren Virtual Nur Muhammad Banjaran. All rights reserved.
            </div>
          </div>

          {/* Right Login/Register form section */}
          <div className="lg:w-1/2 bg-white flex flex-col justify-center items-center p-6 sm:p-12 min-h-[550px] relative">
            
            {/* Theme Toggle for Guest/Auth Screen */}
            <div className="absolute top-4 right-4 z-10 animate-fadeIn">
              <button
                type="button"
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 rounded-xl transition-all shadow-sm flex items-center justify-center cursor-pointer border border-slate-200 dark:border-slate-700 focus:outline-none"
                title={isDarkMode ? "Aktifkan Mode Terang" : "Aktifkan Mode Gelap"}
                id="btn-guest-toggle-dark-mode"
              >
                {isDarkMode ? <Sun className="h-5 w-5 text-amber-500 animate-pulse" /> : <Moon className="h-5 w-5 text-slate-600" />}
              </button>
            </div>

            <div className="max-w-md w-full space-y-6">
              
              {/* Header Title */}
              <div className="text-center">
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                  {isRegistering ? "Pendaftaran Santri Baru" : "Masuk ke Akun Anda"}
                </h2>
                <p className="text-xs text-gray-500 mt-2">
                  {isRegistering ? "Buat akun santri baru dan mulailah thalabul ilmi" : "Silakan masukkan email & password untuk masuk"}
                </p>
              </div>

              {/* Status Alert Messages */}
              {authError && (
                <div className="bg-red-50 text-red-700 p-3 rounded-xl text-xs border border-red-100 font-semibold flex items-center gap-2">
                  <span className="text-sm">⚠️</span> {authError}
                </div>
              )}
              {authSuccess && (
                <div className="bg-emerald-50 text-emerald-800 p-3 rounded-xl text-xs border border-emerald-100 font-semibold flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-600" /> {authSuccess}
                </div>
              )}

              {/* Form Input */}
              {isRegistering ? (
                /* Register Form */
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nama Lengkap</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Contoh: Budi Setiawan"
                        className={`w-full border rounded-xl py-2.5 px-3.5 pr-10 text-sm focus:outline-none transition-all ${
                          regName === ""
                            ? "border-gray-200 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            : regNameVal.isValid
                            ? "border-emerald-500 bg-emerald-50/10 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            : "border-red-500 bg-red-50/10 focus:border-red-600 focus:ring-1 focus:ring-red-600"
                        }`}
                      />
                      {regName !== "" && (
                        <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                          {regNameVal.isValid ? (
                            <CheckCircle className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                        </span>
                      )}
                    </div>
                    {regName !== "" && (
                      <p className={`text-[11px] mt-1 flex items-center gap-1 font-semibold ${
                        regNameVal.isValid ? "text-emerald-700" : "text-red-500"
                      }`}>
                        {regNameVal.isValid ? "✓ " : "⚠ "}{regNameVal.msg}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">E-mail</label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="Contoh: budi@gmail.com"
                        className={`w-full border rounded-xl py-2.5 px-3.5 pr-10 text-sm focus:outline-none transition-all ${
                          regEmail === ""
                            ? "border-gray-200 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            : regEmailVal.isValid
                            ? "border-emerald-500 bg-emerald-50/10 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            : "border-red-500 bg-red-50/10 focus:border-red-600 focus:ring-1 focus:ring-red-600"
                        }`}
                      />
                      {regEmail !== "" && (
                        <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                          {regEmailVal.isValid ? (
                            <CheckCircle className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                        </span>
                      )}
                    </div>
                    {regEmail !== "" && (
                      <p className={`text-[11px] mt-1 flex items-center gap-1 font-semibold ${
                        regEmailVal.isValid ? "text-emerald-700" : "text-red-500"
                      }`}>
                        {regEmailVal.isValid ? "✓ " : "⚠ "}{regEmailVal.msg}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nomor WhatsApp</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={regWhatsapp}
                        onChange={(e) => setRegWhatsapp(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className={`w-full border rounded-xl py-2.5 px-3.5 pr-10 text-sm focus:outline-none font-mono transition-all ${
                          regWhatsapp === ""
                            ? "border-gray-200 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            : regWhatsappVal.isValid
                            ? "border-emerald-500 bg-emerald-50/10 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            : "border-red-500 bg-red-50/10 focus:border-red-600 focus:ring-1 focus:ring-red-600"
                        }`}
                      />
                      {regWhatsapp !== "" && (
                        <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                          {regWhatsappVal.isValid ? (
                            <CheckCircle className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                        </span>
                      )}
                    </div>
                    {regWhatsapp !== "" && (
                      <p className={`text-[11px] mt-1 flex items-center gap-1 font-semibold ${
                        regWhatsappVal.isValid ? "text-emerald-700" : "text-red-500"
                      }`}>
                        {regWhatsappVal.isValid ? "✓ " : "⚠ "}{regWhatsappVal.msg}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Kata Sandi (Password)</label>
                    <div className="relative">
                      <input
                        type={showRegPassword ? "text" : "password"}
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Kata sandi minimal 6 karakter"
                        className={`w-full border rounded-xl py-2.5 px-3.5 pr-16 text-sm focus:outline-none transition-all ${
                          regPassword === ""
                            ? "border-gray-200 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            : regPasswordVal.isValid
                            ? "border-emerald-500 bg-emerald-50/10 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            : "border-red-500 bg-red-50/10 focus:border-red-600 focus:ring-1 focus:ring-red-600"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                        title={showRegPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      >
                        {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      {regPassword !== "" && (
                        <span className="absolute inset-y-0 right-10 flex items-center pointer-events-none">
                          {regPasswordVal.isValid ? (
                            <CheckCircle className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                        </span>
                      )}
                    </div>
                    {regPassword !== "" && (
                      <p className={`text-[11px] mt-1 flex items-center gap-1 font-semibold ${
                        regPasswordVal.isValid ? "text-emerald-700" : "text-red-500"
                      }`}>
                        {regPasswordVal.isValid ? "✓ " : "⚠ "}{regPasswordVal.msg}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={!isRegFormValid}
                    className={`w-full font-black text-sm py-3 px-4 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 ${
                      isRegFormValid
                        ? "bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer active:scale-[0.99]"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    Mendaftar Sebagai Santri
                  </button>
                </form>
              ) : (
                /* Login Form */
                <form onSubmit={handleLogin} className="space-y-4" id="form-login">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">E-mail</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                        <Mail className="h-4 w-4" />
                      </span>
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="nama@domain.com"
                        className={`w-full border rounded-xl py-2.5 pl-10 pr-10 text-sm focus:outline-none transition-all ${
                          loginEmail === ""
                            ? "border-gray-200 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            : loginEmailVal.isValid
                            ? "border-emerald-500 bg-emerald-50/10 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            : "border-red-500 bg-red-50/10 focus:border-red-600 focus:ring-1 focus:ring-red-600"
                        }`}
                        id="login-email-input"
                      />
                      {loginEmail !== "" && (
                        <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                          {loginEmailVal.isValid ? (
                            <CheckCircle className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                        </span>
                      )}
                    </div>
                    {loginEmail !== "" && (
                      <p className={`text-[11px] mt-1 flex items-center gap-1 font-semibold ${
                        loginEmailVal.isValid ? "text-emerald-700" : "text-red-500"
                      }`}>
                        {loginEmailVal.isValid ? "✓ " : "⚠ "}{loginEmailVal.msg}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-xs font-bold text-gray-700 uppercase">Kata Sandi</label>
                    </div>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                        <Lock className="h-4 w-4" />
                      </span>
                      <input
                        type={showLoginPassword ? "text" : "password"}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`w-full border rounded-xl py-2.5 pl-10 pr-16 text-sm focus:outline-none transition-all ${
                          loginPassword === ""
                            ? "border-gray-200 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            : loginPasswordVal.isValid
                            ? "border-emerald-500 bg-emerald-50/10 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                            : "border-red-500 bg-red-50/10 focus:border-red-600 focus:ring-1 focus:ring-red-600"
                        }`}
                        id="login-password-input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                        title={showLoginPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      >
                        {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      {loginPassword !== "" && (
                        <span className="absolute inset-y-0 right-10 flex items-center pointer-events-none">
                          {loginPasswordVal.isValid ? (
                            <CheckCircle className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                        </span>
                      )}
                    </div>
                    {loginPassword !== "" && (
                      <p className={`text-[11px] mt-1 flex items-center gap-1 font-semibold ${
                        loginPasswordVal.isValid ? "text-emerald-700" : "text-red-500"
                      }`}>
                        {loginPasswordVal.isValid ? "✓ " : "⚠ "}{loginPasswordVal.msg}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-end -mt-1 mb-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsForgotPasswordOpen(true);
                        setForgotEmail(loginEmail);
                        setForgotError("");
                      }}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer"
                      id="forgot-password-link"
                    >
                      Lupa Kata Sandi?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={!isLoginFormValid}
                    className={`w-full font-black text-sm py-3 px-4 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 ${
                      isLoginFormValid
                        ? "bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer active:scale-[0.99]"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                    }`}
                    id="login-submit-button"
                  >
                    Masuk Sekarang
                  </button>
                </form>
              )}

              {/* Toggle Login / Register */}
              <div className="text-center pt-2">
                <button
                  onClick={() => {
                    setIsRegistering(!isRegistering);
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  className="text-emerald-700 hover:underline font-bold text-xs"
                >
                  {isRegistering ? "Sudah punya akun? Masuk disini" : "Belum punya akun? Daftar sebagai santri baru"}
                </button>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {isForgotPasswordOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsForgotPasswordOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative border border-slate-100 z-10"
            >
              <button
                onClick={() => setIsForgotPasswordOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                title="Tutup"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex flex-col items-center text-center mb-6">
                <div className="h-12 w-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-700 mb-3">
                  <KeyRound className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-black text-gray-900">Lupa Kata Sandi?</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Masukkan email Anda di bawah untuk menerima instruksi pemulihan kata sandi.
                </p>
              </div>

              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Alamat Email</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                      <Mail className="h-4 w-4" />
                    </span>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => {
                        setForgotEmail(e.target.value);
                        setForgotError("");
                      }}
                      placeholder="nama@domain.com"
                      className={`w-full border rounded-xl py-2.5 pl-10 pr-3.5 text-sm focus:outline-none transition-all ${
                        forgotEmail === ""
                          ? "border-gray-200 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                          : validateEmail(forgotEmail).isValid
                          ? "border-emerald-500 bg-emerald-50/10 focus:border-emerald-600"
                          : "border-red-500 bg-red-50/10 focus:border-red-600"
                      }`}
                    />
                  </div>
                  {forgotEmail !== "" && !validateEmail(forgotEmail).isValid && (
                    <p className="text-[11px] text-red-500 mt-1 font-semibold">
                      ⚠ {validateEmail(forgotEmail).msg}
                    </p>
                  )}
                  {forgotError && (
                    <p className="text-[11px] text-red-500 mt-1 font-semibold">
                      ⚠ {forgotError}
                    </p>
                  )}
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsForgotPasswordOpen(false)}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={!forgotEmail || !validateEmail(forgotEmail).isValid}
                    className={`flex-1 font-black text-sm py-2.5 px-4 rounded-xl transition-all shadow-sm flex items-center justify-center ${
                      forgotEmail && validateEmail(forgotEmail).isValid
                        ? "bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    Kirim Instruksi
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-5 right-5 z-50 animate-bounce"
          >
            <div className={`flex items-center gap-3 px-4 py-3.5 rounded-xl shadow-2xl border text-sm max-w-sm ${
              toast.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-red-900"
            }`}>
              {toast.type === "success" ? (
                <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="h-5 w-5 text-red-500 shrink-0" />
              )}
              <div className="font-semibold">{toast.message}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
