import { User, Course, Enrollment, Attendance, Submission, QuizAttempt, Note, QuestionQA, Reminder } from "../types";

const DB_KEY = "mahad_db";

// Fallback seed database in case fetching public/data.json is slow or fails
const defaultSeedData = {
  users: [
    {
      id: "usr_admin",
      email: "admin@kursus.id",
      name: "Administrator Utama",
      role: "admin",
      profilePic: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80",
      bio: "Pengelola Sistem Kursus Belajar Agama Islam",
      joinedAt: "2026-01-01T00:00:00.000Z"
    },
    {
      id: "usr_ahmad",
      email: "ustadz.ahmad@kursus.id",
      name: "Ustadz Ahmad Al-Farabi, Lc.",
      role: "ustadz",
      profilePic: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
      specialty: "Al-Qur'an & Tajwid, Bahasa Arab",
      bio: "Lulusan Universitas Islam Madinah, spesialisasi Ulumul Qur'an dan pengajaran Bahasa Arab untuk pemula.",
      joinedAt: "2026-01-15T00:00:00.000Z"
    }
  ],
  passwords: {
    "admin@kursus.id": "admin123",
    "ustadz.ahmad@kursus.id": "ustadz123"
  } as Record<string, string>,
  courses: [] as Course[],
  enrollments: [] as Enrollment[],
  attendances: [] as Attendance[],
  submissions: [] as Submission[],
  quizAttempts: [] as QuizAttempt[],
  notes: [] as Note[],
  questionsQA: [] as QuestionQA[],
  reminders: [] as Reminder[]
};

export interface LocalDB {
  users: User[];
  passwords: Record<string, string>;
  courses: Course[];
  enrollments: Enrollment[];
  attendances: Attendance[];
  submissions: Submission[];
  quizAttempts: QuizAttempt[];
  notes: Note[];
  questionsQA: QuestionQA[];
  reminders: Reminder[];
}

export function getLocalDB(): LocalDB {
  const data = localStorage.getItem(DB_KEY);
  if (!data) {
    return defaultSeedData as any;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error("Failed to parse local DB, resetting to default:", e);
    return defaultSeedData as any;
  }
}

export function saveLocalDB(db: LocalDB): void {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

// Ensure database is initialized either by fetching data.json or using fallback seeds
export async function initializeClientDB() {
  const data = localStorage.getItem(DB_KEY);
  if (data) return;

  try {
    const res = await fetch("./data.json");
    if (res.ok) {
      const db = await res.json();
      if (db && db.users && db.users.length > 0) {
        localStorage.setItem(DB_KEY, JSON.stringify(db));
        console.log("[ClientDB] Seeded database from static data.json successfully");
        return;
      }
    }
  } catch (e) {
    console.warn("[ClientDB] Fetching static data.json failed, using default seed", e);
  }

  localStorage.setItem(DB_KEY, JSON.stringify(defaultSeedData));
}

export function clientAuthLogin(email: string, password: string) {
  const db = getLocalDB();
  const user = db.users.find((u) => u.email === email);
  if (!user) {
    throw new Error("Email tidak terdaftar");
  }
  const realPassword = db.passwords[email];
  if (realPassword !== password) {
    throw new Error("Password salah");
  }
  return { user, token: `local_token_${user.id}` };
}

export function clientAuthRegister(name: string, email: string, password: string, whatsapp: string) {
  const db = getLocalDB();
  if (db.users.find((u) => u.email === email)) {
    throw new Error("Email sudah terdaftar");
  }
  const studentCount = db.users.filter((u) => u.role === "santri").length;
  const nisNumber = String(studentCount + 1).padStart(4, "0");
  const newUser: User = {
    id: `usr_${Math.random().toString(36).substring(2, 9)}`,
    email,
    name,
    role: "santri",
    nis: `SR-2026-${nisNumber}`,
    whatsapp: whatsapp || "",
    joinedAt: new Date().toISOString()
  };
  db.users.push(newUser);
  db.passwords[email] = password;
  saveLocalDB(db);
  return { user: newUser, token: `local_token_${newUser.id}` };
}

export function clientEnroll(studentId: string, studentName: string, courseId: string, courseTitle: string, price: number) {
  const db = getLocalDB();
  const existing = db.enrollments.find((e) => e.studentId === studentId && e.courseId === courseId);
  if (existing) {
    return existing;
  }

  const newEnrollment: Enrollment = {
    id: `enr_${Math.random().toString(36).substring(2, 9)}`,
    studentId,
    studentName,
    courseId,
    courseTitle,
    price: Number(price),
    paymentStatus: Number(price) === 0 ? "paid" : "unpaid",
    requestedAt: new Date().toISOString(),
    paidAt: Number(price) === 0 ? new Date().toISOString() : undefined
  };

  db.enrollments.push(newEnrollment);

  if (newEnrollment.paymentStatus === "paid") {
    db.reminders.push({
      id: `rem_${Math.random().toString(36).substring(2, 9)}`,
      userId: studentId,
      title: `Pendaftaran Berhasil: ${courseTitle}`,
      description: `Anda sekarang telah terdaftar secara sah di kelas "${courseTitle}". Silakan akses materi pembelajaran di menu dasbor Anda.`,
      type: "general",
      targetDate: new Date().toISOString(),
      read: false,
      createdAt: new Date().toISOString()
    });
  }

  saveLocalDB(db);
  return newEnrollment;
}

export function clientUploadProof(enrollmentId: string, proofUrl: string) {
  const db = getLocalDB();
  const index = db.enrollments.findIndex((e) => e.id === enrollmentId);
  if (index === -1) {
    throw new Error("Pendaftaran tidak ditemukan");
  }
  db.enrollments[index].paymentStatus = "pending";
  db.enrollments[index].paymentProofUrl = proofUrl || "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=300&h=400&q=80";
  db.enrollments[index].requestedAt = new Date().toISOString();
  saveLocalDB(db);
  return db.enrollments[index];
}

export function clientMarkAttendance(studentId: string, studentName: string, courseId: string, sessionId: string, sessionTitle: string, status: 'hadir' | 'izin' | 'sakit') {
  const db = getLocalDB();
  const existingIndex = db.attendances.findIndex(
    (a) => a.studentId === studentId && a.sessionId === sessionId
  );

  const updatedAttendance: Attendance = {
    id: existingIndex !== -1 ? db.attendances[existingIndex].id : `att_${Math.random().toString(36).substring(2, 9)}`,
    studentId,
    studentName,
    courseId,
    sessionId,
    sessionTitle,
    status,
    markedAt: new Date().toISOString()
  };

  if (existingIndex !== -1) {
    db.attendances[existingIndex] = updatedAttendance;
  } else {
    db.attendances.push(updatedAttendance);
  }

  saveLocalDB(db);
  return updatedAttendance;
}

export function clientSubmitTask(studentId: string, studentName: string, courseId: string, sessionId: string, sessionTitle: string, taskUrl: string, fileName: string) {
  const db = getLocalDB();
  const existingIndex = db.submissions.findIndex(
    (s) => s.studentId === studentId && s.sessionId === sessionId
  );

  const newSubmission: Submission = {
    id: existingIndex !== -1 ? db.submissions[existingIndex].id : `sub_${Math.random().toString(36).substring(2, 9)}`,
    studentId,
    studentName,
    courseId,
    sessionId,
    sessionTitle,
    taskUrl: taskUrl || "#",
    fileName: fileName || "tugas_santri_jawaban.pdf",
    submittedAt: new Date().toISOString(),
    grade: existingIndex !== -1 ? db.submissions[existingIndex].grade : undefined,
    feedback: existingIndex !== -1 ? db.submissions[existingIndex].feedback : undefined
  };

  if (existingIndex !== -1) {
    db.submissions[existingIndex] = newSubmission;
  } else {
    db.submissions.push(newSubmission);
  }

  saveLocalDB(db);
  return newSubmission;
}

export function clientSubmitQuizAttempt(studentId: string, studentName: string, courseId: string, sessionId: string, sessionTitle: string, score: number) {
  const db = getLocalDB();
  const newAttempt: QuizAttempt = {
    id: `qa_att_${Math.random().toString(36).substring(2, 9)}`,
    studentId,
    studentName,
    courseId,
    sessionId,
    sessionTitle,
    score: Number(score),
    attemptedAt: new Date().toISOString()
  };

  db.quizAttempts.push(newAttempt);

  if (Number(score) >= 80) {
    db.reminders.push({
      id: `rem_${Math.random().toString(36).substring(2, 9)}`,
      userId: studentId,
      title: `Selamat! Kuis Selesai dengan Nilai Baik`,
      description: `Anda berhasil menyelesaikan kuis "${sessionTitle}" dengan nilai luar biasa: ${score}/100. Pertahankan prestasi Anda!`,
      type: "general",
      targetDate: new Date().toISOString(),
      read: false,
      createdAt: new Date().toISOString()
    });
  }

  saveLocalDB(db);
  return newAttempt;
}

export function clientSaveNote(noteObj: any) {
  const db = getLocalDB();
  const newNote: Note = {
    id: noteObj.id || `nt_${Math.random().toString(36).substring(2, 9)}`,
    studentId: noteObj.studentId,
    courseId: noteObj.courseId,
    courseTitle: noteObj.courseTitle,
    sessionId: noteObj.sessionId,
    sessionTitle: noteObj.sessionTitle,
    title: noteObj.title,
    content: noteObj.content,
    updatedAt: new Date().toISOString()
  };

  const existingIndex = db.notes.findIndex((n) => n.id === newNote.id);
  if (existingIndex !== -1) {
    db.notes[existingIndex] = newNote;
  } else {
    db.notes.push(newNote);
  }

  saveLocalDB(db);
  return newNote;
}

export function clientDeleteNote(id: string) {
  const db = getLocalDB();
  const index = db.notes.findIndex((n) => n.id === id);
  if (index === -1) {
    throw new Error("Catatan tidak ditemukan");
  }
  db.notes.splice(index, 1);
  saveLocalDB(db);
}

export function clientAskQuestion(studentId: string, studentName: string, courseId: string, courseTitle: string, sessionId: string, sessionTitle: string, questionText: string, ustadzId: string) {
  const db = getLocalDB();
  const newQA: QuestionQA = {
    id: `qa_${Math.random().toString(36).substring(2, 9)}`,
    studentId,
    studentName,
    courseId,
    courseTitle,
    sessionId,
    sessionTitle,
    questionText,
    ustadzId,
    askedAt: new Date().toISOString()
  };

  db.questionsQA.push(newQA);

  db.reminders.push({
    id: `rem_${Math.random().toString(36).substring(2, 9)}`,
    userId: ustadzId,
    title: `Pertanyaan Baru dari Santri`,
    description: `Santri ${studentName} mengajukan pertanyaan mengenai materi "${sessionTitle || 'Kursus'}" : "${questionText.substring(0, 50)}..."`,
    type: "general",
    targetDate: new Date().toISOString(),
    read: false,
    createdAt: new Date().toISOString()
  });

  saveLocalDB(db);
  return newQA;
}

export function clientMarkReminderAsRead(id: string) {
  const db = getLocalDB();
  const index = db.reminders.findIndex((r) => r.id === id);
  if (index !== -1) {
    db.reminders[index].read = true;
    saveLocalDB(db);
    return db.reminders[index];
  }
  throw new Error("Notifikasi tidak ditemukan");
}

export function clientAddUser(userObj: any) {
  const db = getLocalDB();
  if (db.users.find((u) => u.email === userObj.email)) {
    throw new Error("Email sudah terdaftar");
  }
  const newUser: any = {
    id: `usr_${Math.random().toString(36).substring(2, 9)}`,
    email: userObj.email,
    name: userObj.name,
    role: userObj.role,
    whatsapp: userObj.whatsapp || "",
    joinedAt: new Date().toISOString()
  };
  if (userObj.role === "santri") {
    const studentCount = db.users.filter((u) => u.role === "santri").length;
    newUser.nis = `SR-2026-${String(studentCount + 1).padStart(4, "0")}`;
    newUser.angkatan = userObj.angkatan || "";
    newUser.tahunAjaran = userObj.tahunAjaran || "";
  }
  if (userObj.role === "ustadz") {
    newUser.specialty = userObj.specialty || "Agama Islam";
    newUser.bio = userObj.bio || "";
  }
  db.users.push(newUser);
  db.passwords[userObj.email] = userObj.password || "123456";
  saveLocalDB(db);
  return newUser;
}

export function clientDeleteUser(id: string) {
  const db = getLocalDB();
  const userIndex = db.users.findIndex((u) => u.id === id);
  if (userIndex === -1) {
    throw new Error("User tidak ditemukan");
  }
  const user = db.users[userIndex];
  db.users.splice(userIndex, 1);
  if (db.passwords[user.email]) {
    delete db.passwords[user.email];
  }
  saveLocalDB(db);
}

export function clientUpdateUser(id: string, userObj: any) {
  const db = getLocalDB();
  const userIndex = db.users.findIndex((u) => u.id === id);
  if (userIndex === -1) {
    throw new Error("User tidak ditemukan");
  }

  const existingUser = db.users[userIndex];

  if (userObj.email && userObj.email !== existingUser.email) {
    const isTaken = db.users.some((u) => u.email === userObj.email && u.id !== id);
    if (isTaken) {
      throw new Error("Email sudah digunakan oleh pengguna lain");
    }
    if (db.passwords[existingUser.email]) {
      const oldPw = db.passwords[existingUser.email];
      delete db.passwords[existingUser.email];
      db.passwords[userObj.email] = oldPw;
    }
  }

  const updatedUser = {
    ...existingUser,
    ...userObj
  };
  delete updatedUser.password; // Do not leak pw field in user model

  db.users[userIndex] = updatedUser;

  if (userObj.password !== undefined && userObj.password !== "") {
    db.passwords[updatedUser.email] = userObj.password;
  }

  saveLocalDB(db);
  return updatedUser;
}

export function clientAddCourse(courseObj: any) {
  const db = getLocalDB();
  const newCourse: Course = {
    id: `crs_${Math.random().toString(36).substring(2, 9)}`,
    title: courseObj.title,
    description: courseObj.description,
    category: courseObj.category,
    price: Number(courseObj.price),
    instructorId: courseObj.instructorId,
    instructorName: courseObj.instructorName || "Ustadz",
    image: courseObj.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
    status: courseObj.status || "published",
    sessions: courseObj.sessions || [],
    paymentAccount: courseObj.paymentAccount || "Bank Syariah Indonesia (BSI) - 7722-1133-44 a.n. Pesantren Virtual Nur Muhammad Banjaran"
  };
  db.courses.push(newCourse);
  saveLocalDB(db);
  return newCourse;
}

export function clientUpdateCourse(id: string, courseObj: any) {
  const db = getLocalDB();
  const courseIndex = db.courses.findIndex((c) => c.id === id);
  if (courseIndex === -1) {
    throw new Error("Kursus tidak ditemukan");
  }
  db.courses[courseIndex] = {
    ...db.courses[courseIndex],
    ...courseObj
  };
  saveLocalDB(db);
  return db.courses[courseIndex];
}

export function clientApproveEnrollment(enrollmentId: string) {
  const db = getLocalDB();
  const index = db.enrollments.findIndex((e) => e.id === enrollmentId);
  if (index === -1) {
    throw new Error("Pendaftaran tidak ditemukan");
  }
  db.enrollments[index].paymentStatus = "paid";
  db.enrollments[index].paidAt = new Date().toISOString();

  const studentId = db.enrollments[index].studentId;
  const courseTitle = db.enrollments[index].courseTitle;

  db.reminders.push({
    id: `rem_${Math.random().toString(36).substring(2, 9)}`,
    userId: studentId,
    title: `Pembayaran Lunas: ${courseTitle}`,
    description: `Pembayaran administrasi Anda untuk kursus "${courseTitle}" telah disetujui oleh Admin. Anda kini dapat mengakses seluruh sesi materi dan tugas secara utuh.`,
    type: "payment",
    targetDate: new Date().toISOString(),
    read: false,
    createdAt: new Date().toISOString()
  });

  db.reminders.push({
    id: `rem_${Math.random().toString(36).substring(2, 9)}`,
    userId: studentId,
    title: `Jadwal Pertemuan: ${courseTitle}`,
    description: `Pertemuan 1 untuk kursus "${courseTitle}" dijadwalkan berlangsung pekan ini. Silakan bersiap-siap dan tandai absensi setelah menonton penjelasan materi.`,
    type: "session",
    targetDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    read: false,
    createdAt: new Date().toISOString()
  });

  saveLocalDB(db);
  return db.enrollments[index];
}

export function clientUpdateEnrollment(id: string, enrollObj: any) {
  const db = getLocalDB();
  const index = db.enrollments.findIndex((e) => e.id === id);
  if (index === -1) {
    throw new Error("Pendaftaran tidak ditemukan");
  }
  db.enrollments[index] = {
    ...db.enrollments[index],
    ...enrollObj
  };
  saveLocalDB(db);
  return db.enrollments[index];
}

export function clientDeleteEnrollment(id: string) {
  const db = getLocalDB();
  const index = db.enrollments.findIndex((e) => e.id === id);
  if (index === -1) {
    throw new Error("Pendaftaran tidak ditemukan");
  }
  db.enrollments.splice(index, 1);
  saveLocalDB(db);
}

export function clientGradeSubmission(submissionId: string, grade: number, feedback: string) {
  const db = getLocalDB();
  const index = db.submissions.findIndex((s) => s.id === submissionId);
  if (index === -1) {
    throw new Error("Pengumpulan tugas tidak ditemukan");
  }

  db.submissions[index].grade = Number(grade);
  db.submissions[index].feedback = feedback;

  db.reminders.push({
    id: `rem_${Math.random().toString(36).substring(2, 9)}`,
    userId: db.submissions[index].studentId,
    title: `Tugas Dinilai: ${db.submissions[index].sessionTitle}`,
    description: `Tugas Anda telah dinilai oleh Ustadz dengan nilai: ${grade}. Feedback: "${feedback}"`,
    type: "general",
    targetDate: new Date().toISOString(),
    read: false,
    createdAt: new Date().toISOString()
  });

  saveLocalDB(db);
  return db.submissions[index];
}

export function clientAnswerQuestion(qaId: string, answerText: string, answeredBy: string) {
  const db = getLocalDB();
  const index = db.questionsQA.findIndex((q) => q.id === qaId);
  if (index === -1) {
    throw new Error("Pertanyaan tidak ditemukan");
  }

  db.questionsQA[index].answerText = answerText;
  db.questionsQA[index].answeredBy = answeredBy;
  db.questionsQA[index].answeredAt = new Date().toISOString();

  db.reminders.push({
    id: `rem_${Math.random().toString(36).substring(2, 9)}`,
    userId: db.questionsQA[index].studentId,
    title: `Pertanyaan Dijawab oleh Ustadz`,
    description: `${answeredBy} telah menjawab pertanyaan Anda tentang "${db.questionsQA[index].courseTitle}". Silakan buka menu Tanya Jawab untuk melihat penjelasan lengkap.`,
    type: "general",
    targetDate: new Date().toISOString(),
    read: false,
    createdAt: new Date().toISOString()
  });

  saveLocalDB(db);
  return db.questionsQA[index];
}

export function clientGetRankings() {
  const db = getLocalDB();
  const students = db.users.filter((u) => u.role === "santri");

  const rankings = students.map((s) => {
    const studentAttempts = db.quizAttempts.filter((qa) => qa.studentId === s.id);
    const avgQuizScore = studentAttempts.length > 0
      ? studentAttempts.reduce((acc, item) => acc + item.score, 0) / studentAttempts.length
      : 0;

    const attendanceCount = db.attendances.filter((a) => a.studentId === s.id && a.status === "hadir").length;
    const totalScore = Math.min(100, Math.round(avgQuizScore * 0.7 + attendanceCount * 15));

    return {
      studentId: s.id,
      studentName: s.name,
      nis: s.nis,
      profilePic: s.profilePic,
      averageQuiz: Math.round(avgQuizScore),
      attendanceCount,
      totalPoints: totalScore
    };
  });

  rankings.sort((a, b) => b.totalPoints - a.totalPoints);
  return rankings;
}
