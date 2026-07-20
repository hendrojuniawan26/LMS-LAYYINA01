import React, { useState } from "react";
import { compressImage } from "../utils/imageCompressor";
import { User, Course, Enrollment } from "../types";
import { Users, FileCheck, BookOpen, UserPlus, Trash, Check, AlertCircle, Plus, BookOpenCheck, CreditCard, DollarSign, Pencil, Shield, X, Filter } from "lucide-react";

interface AdminDashboardProps {
  user: User;
  users: User[];
  courses: Course[];
  enrollments: Enrollment[];
  onAddUser: (user: any) => Promise<void>;
  onDeleteUser: (id: string) => Promise<void>;
  onAddCourse: (course: any) => Promise<void>;
  onUpdateCourse: (id: string, course: any) => Promise<void>;
  onApproveEnrollment: (id: string) => Promise<void>;
  onUpdateEnrollment: (id: string, enrollObj: any) => Promise<void>;
  onDeleteEnrollment: (id: string) => Promise<void>;
  onUpdateUser: (id: string, userObj: any) => Promise<{ success: boolean; user?: User; message?: string }>;
}

export default function AdminDashboard({
  user,
  users,
  courses,
  enrollments,
  onAddUser,
  onDeleteUser,
  onAddCourse,
  onUpdateCourse,
  onApproveEnrollment,
  onUpdateEnrollment,
  onDeleteEnrollment,
  onUpdateUser
 }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'payments' | 'courses' | 'profile'>('users');
  
  // User creation state
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<'ustadz' | 'santri'>('santri');
  const [newUserSpecialty, setNewUserSpecialty] = useState('');
  const [newUserBio, setNewUserBio] = useState('');
  const [newUserWhatsapp, setNewUserWhatsapp] = useState('');
  const [newUserAngkatan, setNewUserAngkatan] = useState('');
  const [newUserTahunAjaran, setNewUserTahunAjaran] = useState('');

  // User editing state
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserEmail, setEditUserEmail] = useState('');
  const [editUserArabic, setEditUserArabic] = useState('');
  const [editUserNis, setEditUserNis] = useState('');
  const [editUserSpecialty, setEditUserSpecialty] = useState('');
  const [editUserBio, setEditUserBio] = useState('');
  const [editUserPassword, setEditUserPassword] = useState('');
  const [editUserWhatsapp, setEditUserWhatsapp] = useState('');
  const [editUserAngkatan, setEditUserAngkatan] = useState('');
  const [editUserTahunAjaran, setEditUserTahunAjaran] = useState('');

  // Admin Profile states
  const [adminProfileName, setAdminProfileName] = useState(user.name || '');
  const [adminProfileEmail, setAdminProfileEmail] = useState(user.email || '');
  const [adminProfilePassword, setAdminProfilePassword] = useState('');
  const [adminProfilePic, setAdminProfilePic] = useState(user.profilePic || '');

  const handleStartEditUser = async (user: User) => {
    setEditingUser(user);
    setEditUserName(user.name || '');
    setEditUserEmail(user.email || '');
    setEditUserArabic(user.nameArabic || '');
    setEditUserNis(user.nis || '');
    setEditUserSpecialty(user.specialty || '');
    setEditUserBio(user.bio || '');
    setEditUserWhatsapp(user.whatsapp || '');
    setEditUserAngkatan(user.angkatan || '');
    setEditUserTahunAjaran(user.tahunAjaran || '');
    setEditUserPassword('');
    try {
      const res = await fetch(`/api/users/${user.id}/password`);
      const d = await res.json();
      if (d.password) {
        setEditUserPassword(d.password);
      }
    } catch (err) {
      console.error("Gagal memuat password", err);
    }
  };

  const handleEditUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    const payload: any = {
      name: editUserName,
      email: editUserEmail,
      nameArabic: editUserArabic,
      password: editUserPassword,
      whatsapp: editUserWhatsapp
    };
    if (editingUser.role === 'santri') {
      payload.nis = editUserNis;
      payload.angkatan = editUserAngkatan;
      payload.tahunAjaran = editUserTahunAjaran;
    } else if (editingUser.role === 'ustadz') {
      payload.specialty = editUserSpecialty;
      payload.bio = editUserBio;
    }
    const res = await onUpdateUser(editingUser.id, payload);
    if (res.success) {
      alert("Pengguna berhasil diperbarui!");
      setEditingUser(null);
    }
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressed = await compressImage(file, 600, 400, 0.7);
        if (isEdit) {
          setEditCourseImage(compressed);
        } else {
          setCourseImage(compressed);
        }
      } catch (err) {
        console.error("Course image compression failed, using fallback", err);
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            if (isEdit) {
              setEditCourseImage(reader.result);
            } else {
              setCourseImage(reader.result);
            }
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  // Course creation state
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDescription, setCourseDescription] = useState('');
  const [courseCategory, setCourseCategory] = useState<string>('Fiqih');
  const [coursePrice, setCoursePrice] = useState('150000');
  const [courseInstructor, setCourseInstructor] = useState('');
  const [courseImage, setCourseImage] = useState('');
  const [coursePaymentAccount, setCoursePaymentAccount] = useState('Bank Syariah Indonesia (BSI) - 7722-1133-44 a.n. Pesantren Virtual Nur Muhammad Banjaran');
  const [sessionsText, setSessionsText] = useState('Pertemuan 1: Pembuka\nPertemuan 2: Kelanjutan');

  // Course editing state
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editCourseTitle, setEditCourseTitle] = useState('');
  const [editCourseDescription, setEditCourseDescription] = useState('');
  const [editCourseCategory, setEditCourseCategory] = useState<string>('Fiqih');
  const [editCoursePrice, setEditCoursePrice] = useState('150000');
  const [editCourseInstructor, setEditCourseInstructor] = useState('');
  const [editCourseImage, setEditCourseImage] = useState('');
  const [editCoursePaymentAccount, setEditCoursePaymentAccount] = useState('');

  // Educational categories dynamic state
  const defaultCategories = ["Fiqih", "Al-Qur'an & Tajwid", "Bahasa Arab", "Aqidah Akhlak", "Sejarah Islam"];
  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem("pesantren_added_categories");
    const extra = saved ? JSON.parse(saved) : [];
    const courseCats = courses.map(c => c.category);
    return Array.from(new Set([...defaultCategories, ...courseCats, ...extra]));
  });

  // Category addition inline states
  const [newCatInput, setNewCatInput] = useState('');
  const [showAddCatInline, setShowAddCatInline] = useState(false);
  const [newEditCatInput, setNewEditCatInput] = useState('');
  const [showAddEditCatInline, setShowAddEditCatInline] = useState(false);

  const handleAddNewCategory = (catName: string, isForEditForm: boolean) => {
    const trimmed = catName.trim();
    if (!trimmed) return;
    
    if (!categories.includes(trimmed)) {
      const updated = [...categories, trimmed];
      setCategories(updated);
      
      const saved = localStorage.getItem("pesantren_added_categories");
      const extra = saved ? JSON.parse(saved) : [];
      if (!extra.includes(trimmed)) {
        localStorage.setItem("pesantren_added_categories", JSON.stringify([...extra, trimmed]));
      }
    }
    
    if (isForEditForm) {
      setEditCourseCategory(trimmed);
      setNewEditCatInput('');
      setShowAddEditCatInline(false);
    } else {
      setCourseCategory(trimmed);
      setNewCatInput('');
      setShowAddCatInline(false);
    }
  };

  // Transactions / Payments Tab Filter & Actions state
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'pending' | 'paid' | 'unpaid'>('all');
  const [editingEnrollment, setEditingEnrollment] = useState<Enrollment | null>(null);
  const [editEnrollPrice, setEditEnrollPrice] = useState('');
  const [editEnrollStatus, setEditEnrollStatus] = useState<'unpaid' | 'pending' | 'paid'>('unpaid');

  const ustadzList = users.filter(u => u.role === "ustadz");
  const pendingEnrollmentsCount = enrollments.filter(e => e.paymentStatus === "pending").length;

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail || !newUserPassword) {
      alert("Harap isi nama, email, dan password!");
      return;
    }
    await onAddUser({
      name: newUserName,
      email: newUserEmail,
      password: newUserPassword,
      role: newUserRole,
      whatsapp: newUserWhatsapp,
      angkatan: newUserRole === "santri" ? newUserAngkatan : undefined,
      tahunAjaran: newUserRole === "santri" ? newUserTahunAjaran : undefined,
      specialty: newUserRole === "ustadz" ? newUserSpecialty : undefined,
      bio: newUserRole === "ustadz" ? newUserBio : undefined
    });
    // Reset
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPassword('');
    setNewUserSpecialty('');
    setNewUserBio('');
    setNewUserWhatsapp('');
    setNewUserAngkatan('');
    setNewUserTahunAjaran('');
    setShowAddUser(false);
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle || !courseDescription || !courseInstructor) {
      alert("Harap isi judul, deskripsi, dan ustadz pengajar!");
      return;
    }

    const selectedInstructor = users.find(u => u.id === courseInstructor);
    
    // Parse sessions
    const parsedSessions = sessionsText.split('\n').filter(line => line.trim()).map((line, idx) => {
      return {
        id: `crs_${Math.random().toString(36).substring(2, 9)}_s${idx+1}`,
        title: line,
        order: idx + 1,
        videoUrl: "https://www.youtube.com/embed/SOfv6M8AxeQ", // placeholder video
        description: `Materi penjelasan komprehensif tentang ${line}. Silakan tonton rekaman video di atas dan kerjakan latihan lampiran tugas di bawah ini.`,
        taskAttachmentName: `materi_${line.toLowerCase().replace(/[^a-z0-9]/g, "_")}.pdf`,
        taskAttachmentUrl: "#",
        deadlineOffsetDays: 7,
        quiz: [
          {
            id: `q_${Math.random().toString(36).substring(2, 9)}`,
            question: `Apakah hukum dasar yang dibahas dalam ${line}?`,
            options: ["Wajib", "Sunnah", "Haram", "Makruh"],
            answerIndex: 0
          }
        ]
      };
    });

    await onAddCourse({
      title: courseTitle,
      description: courseDescription,
      category: courseCategory,
      price: Number(coursePrice),
      instructorId: courseInstructor,
      instructorName: selectedInstructor ? selectedInstructor.name : "Ustadz Pembina",
      image: courseImage || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
      sessions: parsedSessions,
      status: "published",
      paymentAccount: coursePaymentAccount
    });

    // Reset
    setCourseTitle('');
    setCourseDescription('');
    setCoursePrice('150000');
    setCourseImage('');
    setCoursePaymentAccount('Bank Syariah Indonesia (BSI) - 7722-1133-44 a.n. Pesantren Virtual Nur Muhammad Banjaran');
    setSessionsText('Pertemuan 1: Pembuka\nPertemuan 2: Kelanjutan');
    setShowAddCourse(false);
  };

  const handleEditCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    if (!editCourseTitle || !editCourseDescription || !editCourseInstructor) {
      alert("Harap lengkapi semua data!");
      return;
    }
    const selectedInst = users.find(u => u.id === editCourseInstructor);
    await onUpdateCourse(editingCourse.id, {
      title: editCourseTitle,
      description: editCourseDescription,
      category: editCourseCategory,
      price: Number(editCoursePrice),
      instructorId: editCourseInstructor,
      instructorName: selectedInst ? selectedInst.name : editingCourse.instructorName,
      image: editCourseImage,
      paymentAccount: editCoursePaymentAccount
    });
    setEditingCourse(null);
  };

  return (
    <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" id="admin-dashboard-container">
      
      {/* Dashboard Title Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Portal Manajemen Admin</h1>
        <p className="text-emerald-100 mt-2 text-sm max-w-2xl">
          Gunakan dashboard ini untuk mendaftarkan santri & ustadz, menyetujui transaksi biaya pendaftaran, serta meluncurkan kurikulum kelas baru.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 mb-8 overflow-x-auto gap-2 pb-2">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 py-2 px-4 font-bold text-xs rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'users'
              ? 'bg-emerald-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          id="tab-users-management"
        >
          <Users className="h-4 w-4" /> Kelola Pengguna ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`flex items-center gap-2 py-2 px-4 font-bold text-xs rounded-xl transition-all relative whitespace-nowrap ${
            activeTab === 'payments'
              ? 'bg-emerald-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          id="tab-payment-verification"
        >
          <FileCheck className="h-4 w-4" /> Konfirmasi Pembayaran
          {pendingEnrollmentsCount > 0 && (
            <span className="ml-1.5 px-2 py-0.5 bg-amber-500 text-white text-[10px] font-bold rounded-full animate-pulse">
              {pendingEnrollmentsCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('courses')}
          className={`flex items-center gap-2 py-2 px-4 font-bold text-xs rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'courses'
              ? 'bg-emerald-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          id="tab-course-catalog"
        >
          <BookOpen className="h-4 w-4" /> Katalog Kursus ({courses.length})
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 py-2 px-4 font-bold text-xs rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'profile'
              ? 'bg-emerald-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          id="tab-admin-profile"
        >
          <Shield className="h-4 w-4" /> Edit Profil Admin
        </button>
      </div>

      {/* Tab: Users Management */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Daftar Pengguna Aktif</h2>
              <p className="text-xs text-gray-500 mt-1">Mengelola akun akses Ustadz pengajar dan akun Santri belajar.</p>
            </div>
            <button
              onClick={() => setShowAddUser(!showAddUser)}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm"
              id="btn-add-user"
            >
              <UserPlus className="h-4 w-4" />
              {showAddUser ? "Batal Tambah" : "Registrasi Pengguna Baru"}
            </button>
          </div>

          {/* Form Create User */}
          {showAddUser && (
            <form onSubmit={handleCreateUser} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4 max-w-xl animate-fadeIn">
              <h3 className="font-bold text-gray-900 border-b pb-2 text-sm flex items-center gap-2 text-emerald-800">
                <UserPlus className="h-4 w-4" /> Form Registrasi Pengguna Baru
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="Contoh: Muhammad Ali"
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                    id="input-user-name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">E-mail</label>
                  <input
                    type="email"
                    required
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    placeholder="Contoh: m.ali@gmail.com"
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                    id="input-user-email"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                    id="input-user-password"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Hak Akses Role</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as 'ustadz' | 'santri')}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                    id="select-user-role"
                  >
                    <option value="santri">Santri (Siswa Belajar)</option>
                    <option value="ustadz">Ustadz (Guru Pengajar)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Nomor WhatsApp</label>
                  <input
                    type="text"
                    value={newUserWhatsapp}
                    onChange={(e) => setNewUserWhatsapp(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                  />
                </div>
              </div>

              {newUserRole === "santri" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t pt-3 mt-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Angkatan</label>
                    <input
                      type="text"
                      value={newUserAngkatan}
                      onChange={(e) => setNewUserAngkatan(e.target.value)}
                      placeholder="Contoh: 2026 atau Angkatan 1"
                      className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Tahun Ajaran</label>
                    <input
                      type="text"
                      value={newUserTahunAjaran}
                      onChange={(e) => setNewUserTahunAjaran(e.target.value)}
                      placeholder="Contoh: 2025/2026"
                      className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                    />
                  </div>
                </div>
              )}

              {newUserRole === "ustadz" && (
                <div className="space-y-4 border-t pt-3 mt-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Keahlian / Spesialisasi Ustadz</label>
                    <input
                      type="text"
                      value={newUserSpecialty}
                      onChange={(e) => setNewUserSpecialty(e.target.value)}
                      placeholder="Contoh: Fiqih Ibadah, Hadits, Tajwid Qur'an"
                      className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Bio Ringkas</label>
                    <textarea
                      value={newUserBio}
                      onChange={(e) => setNewUserBio(e.target.value)}
                      placeholder="Latar belakang pendidikan dan keilmuan..."
                      rows={3}
                      className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-2 px-4 rounded-lg transition-colors"
                id="btn-submit-user"
              >
                Simpan & Daftarkan Pengguna
              </button>
            </form>
          )}

          {/* User Table List */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    <th className="p-4">Nama</th>
                    <th className="p-4">E-mail</th>
                    <th className="p-4">Nomor WhatsApp</th>
                    <th className="p-4">NIS / Spesialisasi</th>
                    <th className="p-4">Angkatan / TA</th>
                    <th className="p-4">Tanggal Bergabung</th>
                    <th className="p-4">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={user.profilePic || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80"}
                          alt={user.name}
                          className="h-9 w-9 rounded-full object-cover border border-gray-200"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <span className="font-bold text-gray-900 block flex items-center gap-1.5 flex-wrap">
                            {user.name}
                            {user.nameArabic && (
                              <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-800 text-[11px] font-semibold rounded border border-emerald-100 font-sans" dir="rtl">
                                {user.nameArabic}
                              </span>
                            )}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] uppercase font-bold rounded bg-gray-100 text-gray-600 inline-block mt-0.5">
                            {user.role}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-gray-600">{user.email}</td>
                      <td className="p-4 font-mono text-xs text-gray-700">{user.whatsapp || "-"}</td>
                      <td className="p-4">
                        {user.role === "santri" ? (
                          <span className="font-mono text-xs bg-emerald-50 text-emerald-700 py-1 px-2.5 rounded-lg border border-emerald-100 font-bold">
                            {user.nis || "N/A"}
                          </span>
                        ) : user.role === "ustadz" ? (
                          <span className="text-xs text-indigo-700 bg-indigo-50 py-1 px-2.5 rounded-lg border border-indigo-100 font-semibold">
                            {user.specialty || "Agama Islam"}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">Owner</span>
                        )}
                      </td>
                      <td className="p-4 text-xs text-gray-700">
                        {user.role === "santri" ? (
                          <div>
                            <span className="block font-semibold">Angk: {user.angkatan || "-"}</span>
                            <span className="block text-[10px] text-gray-500">TA: {user.tahunAjaran || "-"}</span>
                          </div>
                        ) : "-"}
                      </td>
                      <td className="p-4 text-xs text-gray-500">
                        {new Date(user.joinedAt).toLocaleDateString("id-ID", {
                          year: 'numeric', month: 'long', day: 'numeric'
                        })}
                      </td>
                      <td className="p-4">
                        {user.id !== "usr_admin" ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleStartEditUser(user)}
                              className="text-emerald-600 hover:bg-emerald-50 p-2 rounded-lg transition-colors inline-flex items-center justify-center"
                              title="Edit Pengguna"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Yakin ingin menghapus pengguna ${user.name}?`)) {
                                  onDeleteUser(user.id);
                                }
                              }}
                              className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors inline-flex items-center justify-center"
                              title="Hapus Pengguna"
                            >
                              <Trash className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 font-semibold">System</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Payment Verification */}
      {activeTab === 'payments' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Portal Manajemen Transaksi</h2>
              <p className="text-xs text-slate-500 mt-1">
                Kelola status pembayaran santri, periksa bukti transfer, dan ubah atau batalkan transaksi untuk setiap katalog kursus.
              </p>
            </div>
            
            {/* Payment Filter Row */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-center">
              <button
                onClick={() => setPaymentFilter('all')}
                className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all ${paymentFilter === 'all' ? 'bg-white text-emerald-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'}`}
              >
                Semua ({enrollments.length})
              </button>
              <button
                onClick={() => setPaymentFilter('pending')}
                className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all ${paymentFilter === 'pending' ? 'bg-white text-emerald-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'}`}
              >
                Tertunda ({enrollments.filter(e => e.paymentStatus === 'pending').length})
              </button>
              <button
                onClick={() => setPaymentFilter('paid')}
                className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all ${paymentFilter === 'paid' ? 'bg-white text-emerald-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'}`}
              >
                Lunas ({enrollments.filter(e => e.paymentStatus === 'paid').length})
              </button>
              <button
                onClick={() => setPaymentFilter('unpaid')}
                className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all ${paymentFilter === 'unpaid' ? 'bg-white text-emerald-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'}`}
              >
                Belum Bayar ({enrollments.filter(e => e.paymentStatus === 'unpaid').length})
              </button>
            </div>
          </div>

          {/* Table or list based on filtered enrollments */}
          {(() => {
            const filteredEnrollments = enrollments.filter(e => {
              if (paymentFilter === 'all') return true;
              return e.paymentStatus === paymentFilter;
            });

            if (filteredEnrollments.length === 0) {
              return (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 space-y-3">
                  <BookOpenCheck className="h-12 w-12 text-slate-300 mx-auto" />
                  <p className="font-bold text-slate-700 text-sm">Tidak ada transaksi ditemukan.</p>
                  <p className="text-xs max-w-sm mx-auto">Tidak ada record pendaftaran yang sesuai dengan filter "{paymentFilter === 'all' ? 'Semua' : paymentFilter === 'pending' ? 'Menunggu Verifikasi' : paymentFilter === 'paid' ? 'Lunas' : 'Belum Bayar'}" saat ini.</p>
                </div>
              );
            }

            return (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-extrabold uppercase tracking-wider">
                        <th className="p-4">Santri</th>
                        <th className="p-4">Kelas Kajian</th>
                        <th className="p-4">Biaya</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Bukti Transfer</th>
                        <th className="p-4">Sertifikat</th>
                        <th className="p-4">Tanggal Daftar</th>
                        <th className="p-4 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                      {filteredEnrollments.map((enr) => {
                        const courseObj = courses.find(c => c.id === enr.courseId);
                        return (
                          <tr key={enr.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="p-4">
                              <span className="font-extrabold text-slate-900 block text-sm">{enr.studentName}</span>
                              <span className="text-[10px] text-slate-400 font-bold font-mono">ID: {enr.studentId}</span>
                            </td>
                            <td className="p-4">
                              <span className="font-bold text-slate-800 text-xs block">{enr.courseTitle}</span>
                              <span className="text-[10px] text-emerald-800 font-extrabold block uppercase tracking-wide">
                                {courseObj ? courseObj.category : "Kajian"}
                              </span>
                            </td>
                            <td className="p-4 font-mono font-extrabold text-slate-900 text-xs">
                              Rp {enr.price.toLocaleString("id-ID")}
                            </td>
                            <td className="p-4">
                              {enr.paymentStatus === "paid" ? (
                                <span className="px-2.5 py-1 text-[10px] font-black rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase tracking-wide">
                                  Lunas
                                </span>
                              ) : enr.paymentStatus === "pending" ? (
                                <span className="px-2.5 py-1 text-[10px] font-black rounded-full bg-amber-100 text-amber-800 border border-amber-200 uppercase tracking-wide animate-pulse">
                                  Verifikasi
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 text-[10px] font-black rounded-full bg-slate-100 text-slate-500 border border-slate-200 uppercase tracking-wide">
                                  Belum Bayar
                                </span>
                              )}
                            </td>
                            <td className="p-4">
                              {enr.paymentProofUrl ? (
                                <a
                                  href={enr.paymentProofUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] text-emerald-700 hover:text-emerald-900 font-extrabold underline decoration-emerald-300"
                                >
                                  Lihat Bukti
                                </a>
                              ) : (
                                <span className="text-slate-400 text-[11px] italic">Tidak Ada</span>
                              )}
                            </td>
                            <td className="p-4">
                              {enr.paymentStatus === "paid" ? (
                                enr.certificateUrl ? (
                                  <div className="flex flex-col gap-1 max-w-[150px]">
                                    <span className="text-[10px] text-emerald-800 font-bold truncate block" title={enr.certificateFileName}>
                                      📄 {enr.certificateFileName || "Sertifikat.pdf"}
                                    </span>
                                    <div className="flex items-center gap-2">
                                      <a
                                        href={enr.certificateUrl}
                                        download={enr.certificateFileName || "Sertifikat.pdf"}
                                        className="text-[10px] text-emerald-700 hover:underline font-bold"
                                      >
                                        Unduh
                                      </a>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          if (confirm("Hapus file sertifikat yang diunggah?")) {
                                            await onUpdateEnrollment(enr.id, {
                                              certificateUrl: "",
                                              certificateFileName: "",
                                              certificateUploadedAt: ""
                                            });
                                          }
                                        }}
                                        className="text-[10px] text-red-500 hover:text-red-700 font-bold cursor-pointer"
                                      >
                                        Hapus
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="relative">
                                    <input
                                      type="file"
                                      accept="application/pdf"
                                      id={`upload-cert-${enr.id}`}
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          if (file.type !== "application/pdf") {
                                            alert("Hanya file PDF yang diperbolehkan!");
                                            return;
                                          }
                                          const reader = new FileReader();
                                          reader.onloadend = async () => {
                                            if (typeof reader.result === "string") {
                                              await onUpdateEnrollment(enr.id, {
                                                certificateUrl: reader.result,
                                                certificateFileName: file.name,
                                                certificateUploadedAt: new Date().toISOString()
                                              });
                                              alert(`Berhasil mengunggah sertifikat PDF untuk ${enr.studentName}!`);
                                            }
                                          };
                                          reader.readAsDataURL(file);
                                        }
                                      }}
                                    />
                                    <label
                                      htmlFor={`upload-cert-${enr.id}`}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-lg border border-emerald-200 transition-all cursor-pointer"
                                    >
                                      <Plus className="h-3 w-3" /> Unggah PDF
                                    </label>
                                  </div>
                                )
                              ) : (
                                <span className="text-slate-400 text-[10px] italic">Belum Lunas</span>
                              )}
                            </td>
                            <td className="p-4 text-slate-500 text-[11px] font-mono">
                              {new Date(enr.requestedAt || new Date()).toLocaleDateString("id-ID", {
                                year: 'numeric', month: 'short', day: 'numeric'
                              })}
                            </td>
                            <td className="p-4 text-center">
                              <div className="flex items-center justify-center gap-2">
                                {enr.paymentStatus !== "paid" && (
                                  <button
                                    onClick={() => onApproveEnrollment(enr.id)}
                                    className="p-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white rounded-lg border border-emerald-100 transition-colors cursor-pointer"
                                    title="Setujui Pembayaran & Buka Akses"
                                  >
                                    <Check className="h-4 w-4" />
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    setEditingEnrollment(enr);
                                    setEditEnrollPrice(String(enr.price));
                                    setEditEnrollStatus(enr.paymentStatus);
                                  }}
                                  className="p-1.5 bg-slate-50 text-slate-700 hover:bg-slate-200 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                                  title="Ubah Rincian Transaksi"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm("Apakah Anda yakin ingin menghapus transaksi pendaftaran ini? Tindakan ini akan mencabut akses santri jika sudah lunas.")) {
                                      onDeleteEnrollment(enr.id);
                                    }
                                  }}
                                  className="p-1.5 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg border border-red-100 transition-colors cursor-pointer"
                                  title="Hapus Transaksi"
                                >
                                  <Trash className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {/* Edit Transaction Modal */}
          {editingEnrollment && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                  <h3 className="font-extrabold text-slate-900 text-xs flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-emerald-700" /> UBAH DATA TRANSAKSI
                  </h3>
                  <button onClick={() => setEditingEnrollment(null)} className="text-slate-400 hover:text-slate-600 p-1 bg-slate-100 rounded-full">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                
                <div className="mb-4 bg-slate-50 border border-slate-100 p-3 rounded-xl text-xs space-y-1">
                  <p className="text-slate-500 font-bold">Santri: <span className="text-slate-900 font-black">{editingEnrollment.studentName}</span></p>
                  <p className="text-slate-500 font-bold">Kajian: <span className="text-slate-900 font-black">{editingEnrollment.courseTitle}</span></p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Biaya Transaksi (IDR)</label>
                    <input
                      type="number"
                      value={editEnrollPrice}
                      onChange={(e) => setEditEnrollPrice(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Status Pembayaran</label>
                    <select
                      value={editEnrollStatus}
                      onChange={(e) => setEditEnrollStatus(e.target.value as any)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600"
                    >
                      <option value="unpaid">Belum Bayar (Unpaid)</option>
                      <option value="pending">Menunggu Verifikasi (Pending)</option>
                      <option value="paid">Lunas (Paid)</option>
                    </select>
                  </div>

                  <button
                    onClick={async () => {
                      await onUpdateEnrollment(editingEnrollment.id, {
                        price: Number(editEnrollPrice),
                        paymentStatus: editEnrollStatus,
                        paidAt: editEnrollStatus === 'paid' ? new Date().toISOString() : undefined
                      });
                      setEditingEnrollment(null);
                    }}
                    className="w-full bg-emerald-800 hover:bg-emerald-900 text-white font-black py-2.5 px-4 rounded-xl shadow-sm transition-colors text-xs"
                  >
                    Simpan Perubahan Transaksi
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Courses Catalog Management */}
      {activeTab === 'courses' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Katalog & Kurikulum Kelas</h2>
              <p className="text-xs text-gray-500 mt-1">Buat kelas studi Islam baru dan tentukan silabus tiap pertemuan.</p>
            </div>
            <button
              onClick={() => setShowAddCourse(!showAddCourse)}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm"
              id="btn-add-course"
            >
              <Plus className="h-4 w-4" />
              {showAddCourse ? "Batal Buat" : "Buat Kelas Baru"}
            </button>
          </div>

          {/* Form Add Course */}
          {showAddCourse && (
            <form onSubmit={handleCreateCourse} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4 max-w-xl animate-fadeIn">
              <h3 className="font-bold text-gray-900 border-b pb-2 text-sm flex items-center gap-2 text-emerald-800">
                <BookOpen className="h-4 w-4" /> Formulir Pembuatan Kelas Baru
              </h3>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Judul Kelas</label>
                <input
                  type="text"
                  required
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="Contoh: Belajar Fiqih Muamalah Dasar"
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                  id="input-course-title"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Deskripsi Singkat Kelas</label>
                <textarea
                  required
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  placeholder="Tuliskan tujuan kelas, kompetensi, dan gambaran umum..."
                  rows={3}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                  id="input-course-description"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold text-gray-700">Kategori Keilmuan</label>
                    <button
                      type="button"
                      onClick={() => setShowAddCatInline(!showAddCatInline)}
                      className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {showAddCatInline ? "Batal" : "+ Kategori Baru"}
                    </button>
                  </div>

                  {showAddCatInline ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newCatInput}
                        onChange={(e) => setNewCatInput(e.target.value)}
                        placeholder="Ketik kategori baru..."
                        className="flex-1 border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddNewCategory(newCatInput, false);
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleAddNewCategory(newCatInput, false)}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white p-2 rounded-lg text-sm font-bold flex items-center justify-center cursor-pointer"
                        title="Tambah"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <select
                      value={courseCategory}
                      onChange={(e) => setCourseCategory(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                      id="select-course-category"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Biaya Registrasi Administrasi (IDR)</label>
                  <input
                    type="number"
                    required
                    value={coursePrice}
                    onChange={(e) => setCoursePrice(e.target.value)}
                    placeholder="Contoh: 150000 (0 jika Gratis)"
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                    id="input-course-price"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Ustadz Pengampu</label>
                  <select
                    required
                    value={courseInstructor}
                    onChange={(e) => setCourseInstructor(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                    id="select-course-instructor"
                  >
                    <option value="">-- Pilih Ustadz Pengampu --</option>
                    {ustadzList.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Upload Gambar Cover</label>
                  <div className="flex items-center gap-3 mt-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageFileChange(e, false)}
                      className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                      id="upload-new-course-img"
                    />
                    {courseImage && (
                      <img
                        src={courseImage}
                        alt="Pratinjau"
                        className="h-10 w-16 object-cover rounded border border-gray-200"
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Rekening Pembayaran Tujuan</label>
                <input
                  type="text"
                  required
                  value={coursePaymentAccount}
                  onChange={(e) => setCoursePaymentAccount(e.target.value)}
                  placeholder="Contoh: Bank Syariah Indonesia (BSI) - 7722-1133-44 a.n. Pesantren Virtual Nur Muhammad Banjaran"
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-emerald-600"
                  id="input-course-payment-account"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Rencana Sesi Pertemuan (Satu baris per pertemuan)</label>
                <textarea
                  value={sessionsText}
                  onChange={(e) => setSessionsText(e.target.value)}
                  rows={4}
                  className="w-full border border-gray-200 rounded-lg p-2 font-mono text-xs focus:outline-emerald-600"
                  placeholder="Pertemuan 1: Judul Pertemuan Kesatu&#10;Pertemuan 2: Judul Pertemuan Kedua"
                />
                <span className="text-[10px] text-gray-400">Sistem akan mengenerasi rekaman video pelajaran, lampiran tugas, dan kuis otomatis berdasarkan judul sesi ini.</span>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-2.5 px-4 rounded-lg transition-colors"
                id="btn-submit-course"
              >
                Terbitkan Kelas & Kurikulum
              </button>
            </form>
          )}

          {/* Course Catalog Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div key={course.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="h-40 w-full relative">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded text-white text-[11px] font-bold">
                      {course.category}
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-extrabold text-slate-900 text-base leading-snug">{course.title}</h3>
                    <p className="text-xs text-emerald-800 font-bold mt-1">Ustadz: {course.instructorName}</p>
                    <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">{course.description}</p>
                    
                    {course.price > 0 && (
                      <div className="mt-3.5 bg-emerald-50/70 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-900 leading-normal">
                        <span className="font-extrabold block text-[10px] uppercase text-emerald-800 tracking-wider mb-0.5">Rekening Pembayaran Tujuan:</span>
                        <span className="font-mono font-bold">{course.paymentAccount || "BSI - 7722-1133-44 a.n. Pesantren Virtual Nur Muhammad Banjaran"}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-5 border-t border-slate-100 bg-slate-50/50 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono font-extrabold text-emerald-900 bg-emerald-100 border border-emerald-200 rounded px-2.5 py-1">
                      {course.price === 0 ? "Gratis" : `Rp ${course.price.toLocaleString("id-ID")}`}
                    </span>
                    <span className="text-slate-500 font-bold">{course.sessions.length} Sesi Pertemuan</span>
                  </div>
                  <button
                    onClick={() => {
                      setEditingCourse(course);
                      setEditCourseTitle(course.title);
                      setEditCourseDescription(course.description);
                      setEditCourseCategory(course.category);
                      setEditCoursePrice(String(course.price));
                      setEditCourseInstructor(course.instructorId);
                      setEditCourseImage(course.image);
                      setEditCoursePaymentAccount(course.paymentAccount || "Bank Syariah Indonesia (BSI) - 7722-1133-44 a.n. Pesantren Virtual Nur Muhammad Banjaran");
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-emerald-50 hover:text-emerald-950 text-slate-700 hover:border-emerald-300 rounded-xl font-extrabold text-xs transition-all border border-slate-200 shadow-sm"
                  >
                    <Pencil className="h-3.5 w-3.5 text-emerald-700" /> Edit Detail & Rekening
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Course Edit Modal */}
      {editingCourse && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 overflow-y-auto max-h-[90vh] animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <Pencil className="h-4 w-4 text-emerald-700" /> EDIT KELAS & REKENING PEMBAYARAN
              </h3>
              <button onClick={() => setEditingCourse(null)} className="text-slate-400 hover:text-slate-600 p-1 bg-slate-100 rounded-full">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleEditCourseSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Judul Kelas</label>
                <input
                  type="text"
                  required
                  value={editCourseTitle}
                  onChange={(e) => setEditCourseTitle(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600"
                />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Deskripsi Singkat</label>
                <textarea
                  required
                  value={editCourseDescription}
                  onChange={(e) => setEditCourseDescription(e.target.value)}
                  rows={3}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 focus:outline-emerald-600 leading-relaxed"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Kategori</label>
                    <button
                      type="button"
                      onClick={() => setShowAddEditCatInline(!showAddEditCatInline)}
                      className="text-[10px] text-emerald-700 hover:text-emerald-800 font-extrabold uppercase tracking-wider flex items-center gap-0.5 cursor-pointer"
                    >
                      {showAddEditCatInline ? "Batal" : "+ Baru"}
                    </button>
                  </div>

                  {showAddEditCatInline ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={newEditCatInput}
                        onChange={(e) => setNewEditCatInput(e.target.value)}
                        placeholder="Kategori baru..."
                        className="flex-1 border border-slate-200 rounded-xl p-2 text-xs font-bold text-slate-800 focus:outline-emerald-600"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddNewCategory(newEditCatInput, true);
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleAddNewCategory(newEditCatInput, true)}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white p-2 rounded-xl text-xs font-bold flex items-center justify-center cursor-pointer"
                        title="Tambah"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <select
                      value={editCourseCategory}
                      onChange={(e) => setEditCourseCategory(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Biaya Administrasi (IDR)</label>
                  <input
                    type="number"
                    required
                    value={editCoursePrice}
                    onChange={(e) => setEditCoursePrice(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Ustadz Pengampu</label>
                  <select
                    required
                    value={editCourseInstructor}
                    onChange={(e) => setEditCourseInstructor(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600"
                  >
                    {ustadzList.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Upload Gambar Cover</label>
                  <div className="flex items-center gap-3 mt-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageFileChange(e, true)}
                      className="text-[10px] text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[10px] file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                      id="upload-edit-course-img"
                    />
                    {editCourseImage && (
                      <img
                        src={editCourseImage}
                        alt="Pratinjau"
                        className="h-8 w-12 object-cover rounded border border-slate-200"
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Rekening Pembayaran Dituju</label>
                <input
                  type="text"
                  required
                  value={editCoursePaymentAccount}
                  onChange={(e) => setEditCoursePaymentAccount(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600"
                />
              </div>
              <button
                type="submit"
                className="w-full mt-2 bg-emerald-800 hover:bg-emerald-900 text-white font-black py-2.5 px-4 rounded-xl shadow-md transition-colors text-xs"
              >
                Simpan Perubahan Kelas & Rekening
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Tab: Edit Profil Admin */}
      {activeTab === 'profile' && (
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto animate-fadeIn" id="admin-profile-form-container">
          <div className="border-b border-slate-100 pb-4 mb-6">
            <h2 className="text-xl font-bold text-slate-900">Edit Profil Admin</h2>
            <p className="text-xs text-slate-500 mt-1">Perbarui nama lengkap, alamat email (username login), foto profil, serta kata sandi akun Admin Anda.</p>
          </div>

          <form onSubmit={async (e) => {
            e.preventDefault();
            const payload: any = {
              name: adminProfileName,
              email: adminProfileEmail,
              profilePic: adminProfilePic
            };
            if (adminProfilePassword) {
              payload.password = adminProfilePassword;
            }
            const res = await onUpdateUser(user.id, payload);
            if (res.success) {
              alert("Profil Admin berhasil diperbarui!");
              if (adminProfilePassword) setAdminProfilePassword('');
            }
          }} className="space-y-5">
            
            {/* Profile Picture Upload Section */}
            <div className="flex flex-col sm:flex-row items-center gap-5 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="relative">
                <img
                  src={adminProfilePic || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"}
                  alt="Foto Profil Admin"
                  className="w-20 h-20 rounded-full object-cover border-2 border-emerald-600 shadow-md"
                  referrerPolicy="no-referrer"
                />
                {adminProfilePic && (
                  <button
                    type="button"
                    onClick={() => setAdminProfilePic('')}
                    className="absolute -top-1 -right-1 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 shadow transition-all cursor-pointer"
                    title="Hapus Foto"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
              <div className="flex-1 space-y-1 text-center sm:text-left">
                <span className="font-bold text-xs text-slate-800 block">Foto Profil Admin</span>
                <p className="text-[11px] text-slate-500 mb-2">Unggah file foto baru untuk mengganti foto profil Anda.</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      try {
                        const compressed = await compressImage(file, 250, 250, 0.7);
                        setAdminProfilePic(compressed);
                      } catch (err) {
                        console.error("Compression failed, using fallback reader", err);
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          if (typeof reader.result === 'string') {
                            setAdminProfilePic(reader.result);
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

            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Nama Lengkap Admin</label>
              <input
                type="text"
                required
                value={adminProfileName}
                onChange={(e) => setAdminProfileName(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-emerald-600 font-medium"
              />
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Alamat Email / Username</label>
              <input
                type="email"
                required
                value={adminProfileEmail}
                onChange={(e) => setAdminProfileEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-emerald-600 font-medium"
              />
            </div>

            <div>
              <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Kata Sandi Baru (Kosongkan jika tidak ingin diubah)</label>
              <input
                type="password"
                value={adminProfilePassword}
                onChange={(e) => setAdminProfilePassword(e.target.value)}
                placeholder="Masukkan kata sandi baru..."
                className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-emerald-600 font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-800 hover:bg-emerald-950 text-white font-black py-3 px-4 rounded-xl shadow-md transition-all text-xs cursor-pointer"
            >
              Simpan Perubahan Profil Admin
            </button>
          </form>
        </div>
      )}

      {/* User Edit Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 overflow-y-auto max-h-[90vh] animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <Pencil className="h-4 w-4 text-emerald-700" /> EDIT PROFIL {editingUser.role === 'santri' ? 'SANTRI' : 'USTADZ'}
              </h3>
              <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-slate-600 p-1 bg-slate-100 rounded-full">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleEditUserSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={editUserName}
                  onChange={(e) => setEditUserName(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Penulisan Nama dalam Bahasa Arab</label>
                <input
                  type="text"
                  value={editUserArabic}
                  onChange={(e) => setEditUserArabic(e.target.value)}
                  placeholder="مثال: أحمد الفارابي"
                  dir="rtl"
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-bold text-slate-800 focus:outline-emerald-600 text-right font-sans"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  value={editUserEmail}
                  onChange={(e) => setEditUserEmail(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 focus:outline-emerald-600"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Kata Sandi / Password</label>
                <input
                  type="text"
                  required
                  value={editUserPassword}
                  onChange={(e) => setEditUserPassword(e.target.value)}
                  placeholder="Kata sandi akun"
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 focus:outline-emerald-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Nomor WhatsApp</label>
                <input
                  type="text"
                  value={editUserWhatsapp}
                  onChange={(e) => setEditUserWhatsapp(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 focus:outline-emerald-600 font-mono"
                />
              </div>

              {editingUser.role === 'santri' && (
                <>
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Nomor Induk Santri (NIS)</label>
                    <input
                      type="text"
                      required
                      value={editUserNis}
                      onChange={(e) => setEditUserNis(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600 font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Angkatan</label>
                      <input
                        type="text"
                        value={editUserAngkatan}
                        onChange={(e) => setEditUserAngkatan(e.target.value)}
                        placeholder="Contoh: 2026"
                        className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Tahun Ajaran</label>
                      <input
                        type="text"
                        value={editUserTahunAjaran}
                        onChange={(e) => setEditUserTahunAjaran(e.target.value)}
                        placeholder="Contoh: 2025/2026"
                        className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600 font-mono"
                      />
                    </div>
                  </div>
                </>
              )}

              {editingUser.role === 'ustadz' && (
                <>
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Spesialisasi / Keahlian</label>
                    <input
                      type="text"
                      value={editUserSpecialty}
                      onChange={(e) => setEditUserSpecialty(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Bio Ringkas</label>
                    <textarea
                      value={editUserBio}
                      onChange={(e) => setEditUserBio(e.target.value)}
                      rows={3}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 focus:outline-emerald-600 leading-relaxed"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full mt-2 bg-emerald-800 hover:bg-emerald-900 text-white font-black py-2.5 px-4 rounded-xl shadow-md transition-colors text-xs"
              >
                Simpan Perubahan Pengguna
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
