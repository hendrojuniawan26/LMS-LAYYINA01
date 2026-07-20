import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { fileURLToPath } from "url";

// ESM path resolution fallback
const __filename = typeof import.meta !== "undefined" && import.meta.url
  ? fileURLToPath(import.meta.url)
  : "";
const __dirname = __filename ? path.dirname(__filename) : "";

// Import types just to check structure, but we write JS/TS objects
import { User, Course, Enrollment, Attendance, Submission, QuizAttempt, Note, QuestionQA, Reminder } from "./src/types";

const app = express();
const PORT = parseInt(process.env.PORT || "3000", 10);
const DB_FILE = path.join(process.cwd(), "data.json");

// Parse JSON request bodies
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Helper to read and write database
function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = seedDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf-8");
    return initialData;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading DB file, re-initializing:", error);
    const initialData = seedDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf-8");
    return initialData;
  }
}

function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing DB file:", error);
  }
}

// Data Seeding
function seedDatabase() {
  const users: User[] = [
    {
      id: "usr_admin",
      email: "admin@kursus.id",
      name: "Administrator Utama",
      role: "admin",
      profilePic: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80",
      bio: "Pengelola Sistem Kursus Belajar Agama Islam",
      joinedAt: new Date("2026-01-01").toISOString()
    },
    {
      id: "usr_ahmad",
      email: "ustadz.ahmad@kursus.id",
      name: "Ustadz Ahmad Al-Farabi, Lc.",
      role: "ustadz",
      profilePic: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
      specialty: "Al-Qur'an & Tajwid, Bahasa Arab",
      bio: "Lulusan Universitas Islam Madinah, spesialisasi Ulumul Qur'an dan pengajaran Bahasa Arab untuk pemula.",
      joinedAt: new Date("2026-01-15").toISOString()
    },
    {
      id: "usr_yusuf",
      email: "ustadz.yusuf@kursus.id",
      name: "Ustadz Dr. KH. Yusuf Mansur, M.A.",
      role: "ustadz",
      profilePic: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80",
      specialty: "Fiqih Madzhab Syafi'i, Aqidah",
      bio: "Dosen senior studi Islam, penulis buku fiqih kontemporer, dan pembina majelis taklim.",
      joinedAt: new Date("2026-02-01").toISOString()
    },
    {
      id: "usr_budi",
      email: "santri.budi@kursus.id",
      name: "Budi Setiawan",
      role: "santri",
      profilePic: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&h=150&q=80",
      nis: "SR-2026-0001",
      bio: "Santri aktif yang bersemangat mempelajari tajwid Al-Qur'an dan dasar-dasar fiqih.",
      joinedAt: new Date("2026-03-01").toISOString()
    },
    {
      id: "usr_fatimah",
      email: "santri.fatimah@kursus.id",
      name: "Fatimah Azzahra",
      role: "santri",
      profilePic: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80",
      nis: "SR-2026-0002",
      bio: "Santriwati yang ingin menguasai bahasa Arab Nahwu Saraf untuk memahami kitab kuning.",
      joinedAt: new Date("2026-03-05").toISOString()
    }
  ];

  // Map passwords statically
  const passwords: Record<string, string> = {
    "admin@kursus.id": "admin123",
    "ustadz.ahmad@kursus.id": "ustadz123",
    "ustadz.yusuf@kursus.id": "ustadz123",
    "santri.budi@kursus.id": "santri123",
    "santri.fatimah@kursus.id": "santri123"
  };

  const courses: Course[] = [
    {
      id: "crs_tajwid",
      title: "Tajwid Al-Qur'an & Tahsin Praktis",
      description: "Kelas interaktif mempelajari cara melafalkan huruf-huruf hijaiyah sesuai dengan kaidah makharijul huruf dan hukum-hukum tajwid mendasar seperti Nun Sukun, Mim Sukun, dan Mad untuk menyempurnakan bacaan Al-Qur'an Anda.",
      category: "Al-Qur'an & Tajwid",
      price: 150000,
      instructorId: "usr_ahmad",
      instructorName: "Ustadz Ahmad Al-Farabi, Lc.",
      image: "https://images.unsplash.com/photo-1609599006353-e629f1d00f18?auto=format&fit=crop&w=800&q=80",
      status: "published",
      sessions: [
        {
          id: "crs_tajwid_s1",
          courseId: "crs_tajwid",
          title: "Pertemuan 1: Pengenalan Makharijul Huruf (Tempat Keluarnya Huruf)",
          order: 1,
          videoUrl: "https://www.youtube.com/embed/SOfv6M8AxeQ",
          description: "Sesi ini membahas 5 tempat keluarnya huruf hijaiyah secara garis besar: Al-Jauf (rongga mulut), Al-Halq (tenggorokan), Al-Lisan (lidah), Asy-Syafataian (dua bibir), dan Al-Khaisyum (rongga hidung). Memahami ini sangat penting agar tidak tertukar saat melafalkan huruf seperti Ha (ح) dan Kha (خ), atau Sin (س) dan Shod (ص).",
          taskAttachmentName: "panduan_makharijul_huruf_lengkap.pdf",
          taskAttachmentUrl: "#",
          deadlineOffsetDays: 7,
          quiz: [
            {
              id: "crs_tajwid_s1_q1",
              question: "Berapakah tempat keluarnya huruf hijaiyah (Makharijul Huruf) secara umum?",
              options: ["3 tempat", "5 tempat", "7 tempat", "10 tempat"],
              answerIndex: 1
            },
            {
              id: "crs_tajwid_s1_q2",
              question: "Huruf Alif (أ) dan Ha kecil (هـ) keluar dari bagian tenggorokan mana?",
              options: ["Pangkal tenggorokan (Aqshal Halq)", "Tengah tenggorokan (Wasthal Halq)", "Ujung tenggorokan (Adnal Halq)", "Dua bibir (Asy-Syafataian)"],
              answerIndex: 0
            },
            {
              id: "crs_tajwid_s1_q3",
              question: "Yang dimaksud dengan makhraj Al-Khaisyum adalah...",
              options: ["Rongga mulut", "Dua bibir", "Rongga hidung (gunnah)", "Pangkal lidah"],
              answerIndex: 2
            }
          ]
        },
        {
          id: "crs_tajwid_s2",
          courseId: "crs_tajwid",
          title: "Pertemuan 2: Hukum Nun Sukun (Mati) dan Tanwin",
          order: 2,
          videoUrl: "https://www.youtube.com/embed/u_ZbeG2xZws",
          description: "Mempelajari 4 hukum tajwid utama saat Nun Sukun (نْ) atau Tanwin ( ً  ٍ  ٌ ) bertemu huruf hijaiyah: Idzhar Halqi (jelas), Idgham (Melebur - Bighunnah & Bilaghunnah), Iqlab (Mengubah suara menjadi Mim), dan Ikhfa Haqiqi (Samar-samar).",
          taskAttachmentName: "latihan_tajwid_nun_sukun.pdf",
          taskAttachmentUrl: "#",
          deadlineOffsetDays: 14,
          quiz: [
            {
              id: "crs_tajwid_s2_q1",
              question: "Ada berapa huruf Idzhar Halqi?",
              options: ["4 huruf", "6 huruf (ء, هـ, ع, ح, غ, خ)", "15 huruf", "2 huruf"],
              answerIndex: 1
            },
            {
              id: "crs_tajwid_s2_q2",
              question: "Bagaimana cara membaca lafadz 'Min Ba'di' (منْ بَعْدِ)?",
              options: ["Membaca nun mati dengan jelas", "Meleburkan nun mati ke dalam huruf Ba", "Mengubah suara nun mati menjadi mim disertai dengung (Iqlab)", "Membaca samar-samar"],
              answerIndex: 2
            },
            {
              id: "crs_tajwid_s2_q3",
              question: "Berikut ini yang merupakan huruf Idgham Bilaghunnah adalah...",
              options: ["Ya dan Nun", "Lam dan Ra", "Mim dan Wawu", "Khaf dan Ta"],
              answerIndex: 1
            }
          ]
        }
      ]
    },
    {
      id: "crs_fiqih",
      title: "Fiqih Thaharah & Shalat Madzhab Syafi'i",
      description: "Panduan lengkap tata cara bersuci (wudhu, mandi wajib, tayamum) dan ibadah shalat sesuai tuntunan fiqih Madzhab Syafi'i, dilengkapi rukun, syarat sah, pembatal, serta adab penyempurna shalat.",
      category: "Fiqih",
      price: 200000,
      instructorId: "usr_yusuf",
      instructorName: "Ustadz Dr. KH. Yusuf Mansur, M.A.",
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
      status: "published",
      sessions: [
        {
          id: "crs_fiqih_s1",
          courseId: "crs_fiqih",
          title: "Pertemuan 1: Thaharah - Tata Cara Berwudhu & Bersuci",
          order: 1,
          videoUrl: "https://www.youtube.com/embed/6iW_iQYp_kM",
          description: "Membahas pembagian air (Mutlaq, Musyammas, Musta'mal, Mutanajjis), rukun-rukun wudhu yang ada 6, sunnah wudhu, hal yang membatalkan wudhu, serta syarat sah tayamum saat berhalangan memakai air.",
          taskAttachmentName: "panduan_bersuci_praktis.pdf",
          taskAttachmentUrl: "#",
          deadlineOffsetDays: 7,
          quiz: [
            {
              id: "crs_fiqih_s1_q1",
              question: "Manakah yang merupakan salah satu dari 6 Rukun Wudhu?",
              options: ["Berkumur-kumur", "Membasuh kedua telinga", "Niat saat membasuh wajah", "Membasuh kaki tiga kali"],
              answerIndex: 2
            },
            {
              id: "crs_fiqih_s1_q2",
              question: "Air yang suci namun tidak mensucikan karena telah digunakan untuk bersuci fardhu disebut...",
              options: ["Air Mutlaq", "Air Musta'mal", "Air Mutanajjis", "Air Musyammas"],
              answerIndex: 1
            },
            {
              id: "crs_fiqih_s1_q3",
              question: "Apakah menyentuh kulit lawan jenis yang bukan mahram tanpa penghalang membatalkan wudhu menurut Madzhab Syafi'i?",
              options: ["Ya, membatalkan", "Tidak membatalkan sama sekali", "Hanya batal jika disertai syahwat", "Makruh saja"],
              answerIndex: 0
            }
          ]
        },
        {
          id: "crs_fiqih_s2",
          courseId: "crs_fiqih",
          title: "Pertemuan 2: Rukun, Syarat Sah, & Pembatal Shalat",
          order: 2,
          videoUrl: "https://www.youtube.com/embed/T48fXh0pBrs",
          description: "Menelaah rukun shalat yang berjumlah 13 (mulai dari niat hingga tertib), syarat-syarat sah sebelum mendirikan shalat, serta berbagai tindakan yang dapat membatalkan ibadah shalat seperti berbicara sengaja atau bergerak 3 kali berturut-turut.",
          taskAttachmentName: "peta_rukun_shalat.pdf",
          taskAttachmentUrl: "#",
          deadlineOffsetDays: 14,
          quiz: [
            {
              id: "crs_fiqih_s2_q1",
              question: "Berapakah jumlah rukun shalat menurut madzhab Syafi'i?",
              options: ["5 rukun", "10 rukun", "13 rukun", "17 rukun"],
              answerIndex: 2
            },
            {
              id: "crs_fiqih_s2_q2",
              question: "Membaca Surat Al-Fatihah dalam shalat termasuk rukun...",
              options: ["Rukun Qauli (ucapan)", "Rukun Fi'li (perbuatan)", "Rukun Qalbi (hati)", "Sunnah shalat"],
              answerIndex: 0
            },
            {
              id: "crs_fiqih_s2_q3",
              question: "Manakah tindakan di bawah ini yang membatalkan shalat secara langsung?",
              options: ["Menangis sedikit karena takut siksa Allah", "Melakukan gerakan berturut-turut sebanyak 3 kali atau lebih", "Membaca surat pendek setelah Al-Fatihah", "Memejamkan mata"],
              answerIndex: 1
            }
          ]
        }
      ]
    },
    {
      id: "crs_bahasa_arab",
      title: "Bahasa Arab Nahwu & Saraf Kitab Al-Jurumiyah",
      description: "Kursus mempelajari tata bahasa Arab (Nahwu) dan perubahan bentuk kata (Saraf) dari tingkat dasar menggunakan rujukan kitab klasik Al-Muqaddimah Al-Jurumiyah untuk membantu memahami bacaan Quran dan hadits.",
      category: "Bahasa Arab",
      price: 250000,
      instructorId: "usr_ahmad",
      instructorName: "Ustadz Ahmad Al-Farabi, Lc.",
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
      status: "published",
      sessions: [
        {
          id: "crs_bahasa_arab_s1",
          courseId: "crs_bahasa_arab",
          title: "Pertemuan 1: Pembagian Kalam/Kalimah (Isim, Fi'il, Harf)",
          order: 1,
          videoUrl: "https://www.youtube.com/embed/uA7nCshD-gE",
          description: "Materi pembuka mengkaji definisi Kalam (ucapan terstruktur yang berfaedah) dan pembagian kata (Kalimah) dalam bahasa Arab menjadi tiga golongan: Isim (kata benda/sifat), Fi'il (kata kerja), dan Harf (kata tugas/sambung) serta tanda-tanda pengenalnya masing-masing.",
          taskAttachmentName: "latihan_mengklasifikasikan_kata.pdf",
          taskAttachmentUrl: "#",
          deadlineOffsetDays: 7,
          quiz: [
            {
              id: "crs_bahasa_arab_s1_q1",
              question: "Kalam dalam tata bahasa Arab harus memenuhi empat syarat berikut, KECUALI...",
              options: ["Lafadz (diucapkan)", "Murakkab (tersusun)", "Mufid (memberikan faedah)", "Ditulis dalam khat Naskhi"],
              answerIndex: 3
            },
            {
              id: "crs_bahasa_arab_s1_q2",
              question: "Manakah di bawah ini yang merupakan ciri khas kata benda (Isim)?",
              options: ["Dapat kemasukan huruf 'Qad' (قَدْ)", "Bisa menerima harakat Jar/Kasrah dan Alif Lam (ال)", "Diakhiri huruf sukun", "Mengandung keterangan waktu lampau"],
              answerIndex: 1
            },
            {
              id: "crs_bahasa_arab_s1_q3",
              question: "Kata 'Ksaraba' (كَتَبَ - menulis) tergolong ke dalam kelas kata apa?",
              options: ["Isim (Kata Benda)", "Fi'il (Kata Kerja)", "Harf (Kata Tugas)", "Isim Isyarah"],
              answerIndex: 1
            }
          ]
        }
      ]
    }
  ];

  const enrollments: Enrollment[] = [
    {
      id: "enr_1",
      studentId: "usr_budi",
      studentName: "Budi Setiawan",
      courseId: "crs_tajwid",
      courseTitle: "Tajwid Al-Qur'an & Tahsin Praktis",
      price: 150000,
      paymentStatus: "paid",
      requestedAt: new Date("2026-03-01T08:00:00").toISOString(),
      paidAt: new Date("2026-03-01T09:00:00").toISOString()
    },
    {
      id: "enr_2",
      studentId: "usr_budi",
      studentName: "Budi Setiawan",
      courseId: "crs_fiqih",
      courseTitle: "Fiqih Thaharah & Shalat Madzhab Syafi'i",
      price: 200000,
      paymentStatus: "pending",
      paymentProofUrl: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=300&h=400&q=80",
      requestedAt: new Date("2026-03-10T14:30:00").toISOString()
    },
    {
      id: "enr_3",
      studentId: "usr_fatimah",
      studentName: "Fatimah Azzahra",
      courseId: "crs_fiqih",
      courseTitle: "Fiqih Thaharah & Shalat Madzhab Syafi'i",
      price: 200000,
      paymentStatus: "paid",
      requestedAt: new Date("2026-03-06T10:15:00").toISOString(),
      paidAt: new Date("2026-03-06T11:00:00").toISOString()
    }
  ];

  const attendances: Attendance[] = [
    {
      id: "att_1",
      studentId: "usr_budi",
      studentName: "Budi Setiawan",
      courseId: "crs_tajwid",
      sessionId: "crs_tajwid_s1",
      sessionTitle: "Pertemuan 1: Pengenalan Makharijul Huruf (Tempat Keluarnya Huruf)",
      status: "hadir",
      markedAt: new Date("2026-03-05T19:30:00").toISOString()
    }
  ];

  const submissions: Submission[] = [
    {
      id: "sub_1",
      studentId: "usr_budi",
      studentName: "Budi Setiawan",
      courseId: "crs_tajwid",
      sessionId: "crs_tajwid_s1",
      sessionTitle: "Pertemuan 1: Pengenalan Makharijul Huruf (Tempat Keluarnya Huruf)",
      taskUrl: "#",
      fileName: "budi_setiawan_makharijul_huruf_latihan1.pdf",
      grade: 92,
      feedback: "Masya Allah, pelafalan huruf tenggorokan sudah sangat mantap dan fasih. Teruskan latihannya terutama pada makhraj lisan.",
      submittedAt: new Date("2026-03-06T20:45:00").toISOString()
    }
  ];

  const quizAttempts: QuizAttempt[] = [
    {
      id: "qa_att_1",
      studentId: "usr_budi",
      studentName: "Budi Setiawan",
      courseId: "crs_tajwid",
      sessionId: "crs_tajwid_s1",
      sessionTitle: "Pertemuan 1: Pengenalan Makharijul Huruf (Tempat Keluarnya Huruf)",
      score: 100,
      attemptedAt: new Date("2026-03-05T20:15:00").toISOString()
    }
  ];

  const notes: Note[] = [
    {
      id: "nt_1",
      studentId: "usr_budi",
      courseId: "crs_tajwid",
      courseTitle: "Tajwid Al-Qur'an & Tahsin Praktis",
      sessionId: "crs_tajwid_s1",
      sessionTitle: "Pertemuan 1: Pengenalan Makharijul Huruf (Tempat Keluarnya Huruf)",
      title: "Catatan Makhraj Al-Halq",
      content: "Ingat: Huruf Ha (ح) berasal dari tengah tenggorokan (Wasthal Halq), suaranya bersih dan mengalir, berbeda dengan Kha (خ) yang di ujung tenggorokan (Adnal Halq) yang terdengar serak kasar. Jangan sampai tertukar saat membaca surah Al-Fatihah!",
      updatedAt: new Date("2026-03-05T21:00:00").toISOString()
    }
  ];

  const questionsQA: QuestionQA[] = [
    {
      id: "qa_1",
      studentId: "usr_budi",
      studentName: "Budi Setiawan",
      courseId: "crs_tajwid",
      courseTitle: "Tajwid Al-Qur'an & Tahsin Praktis",
      sessionId: "crs_tajwid_s1",
      sessionTitle: "Pertemuan 1: Pengenalan Makharijul Huruf",
      questionText: "Ustadz, apakah posisi bibir berpengaruh saat kita melafalkan huruf tenggorokan seperti 'Ain' (ع)? Karena kadang saya merasa kesulitan mengucapkan 'Ain' sukun tanpa memoncongkan bibir.",
      ustadzId: "usr_ahmad",
      answerText: "Pertanyaan yang sangat bagus, Budi. Huruf 'Ain (ع) keluar dari tengah tenggorokan (Wasthal Halq) dan tidak membutuhkan keterlibatan memoncongkan bibir. Memoncongkan bibir hanya untuk huruf berharakat dhommah (ُ) atau huruf makhraj Syafataian seperti Wawu (و). Latihlah melafalkan 'Ain sukun dengan bibir rileks/tersenyum tipis agar murni keluar dari tenggorokan.",
      answeredBy: "Ustadz Ahmad Al-Farabi, Lc.",
      askedAt: new Date("2026-03-05T22:00:00").toISOString(),
      answeredAt: new Date("2026-03-06T09:15:00").toISOString()
    }
  ];

  const reminders: Reminder[] = [
    {
      id: "rem_1",
      userId: "usr_budi",
      title: "Jadwal Kelas Mendatang: Tajwid Pertemuan 2",
      description: "Jangan lupa menghadiri live session Tajwid Pertemuan 2: Hukum Nun Sukun dan Tanwin pada hari Sabtu pukul 19:30 WIB.",
      type: "session",
      targetDate: new Date("2026-07-20T19:30:00").toISOString(),
      read: false,
      createdAt: new Date("2026-07-15T08:00:00").toISOString()
    },
    {
      id: "rem_2",
      userId: "usr_budi",
      title: "Tenggat Waktu Tugas: Fiqih Thaharah",
      description: "Pengingat: Tugas untuk materi Thaharah memiliki tenggat waktu pengumpulan dalam waktu 3 hari lagi.",
      type: "deadline",
      targetDate: new Date("2026-07-21T23:59:59").toISOString(),
      read: false,
      createdAt: new Date("2026-07-16T10:00:00").toISOString()
    },
    {
      id: "rem_3",
      userId: "usr_fatimah",
      title: "Jadwal Kelas Mendatang: Fiqih Pertemuan 1",
      description: "Kelas perdana Anda: Fiqih Thaharah akan dimulai hari Minggu pukul 09:00 WIB. Harap pelajari materi bacaan terlebih dahulu.",
      type: "session",
      targetDate: new Date("2026-07-21T09:00:00").toISOString(),
      read: false,
      createdAt: new Date("2026-07-15T09:00:00").toISOString()
    }
  ];

  return {
    users,
    passwords,
    courses,
    enrollments,
    attendances,
    submissions,
    quizAttempts,
    notes,
    questionsQA,
    reminders
  };
}

// REST APIs
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  const user = db.users.find((u: User) => u.email === email);
  if (!user) {
    return res.status(401).json({ message: "Email tidak terdaftar" });
  }
  const realPassword = db.passwords[email];
  if (realPassword !== password) {
    return res.status(401).json({ message: "Password salah" });
  }
  res.json({ user, token: `mock_token_${user.id}` });
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, password, whatsapp } = req.body;
  const db = readDB();
  if (db.users.find((u: User) => u.email === email)) {
    return res.status(400).json({ message: "Email sudah terdaftar" });
  }
  const studentCount = db.users.filter((u: User) => u.role === "santri").length;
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
  writeDB(db);
  res.json({ user: newUser, token: `mock_token_${newUser.id}` });
});

// Users
app.get("/api/users", (req, res) => {
  const db = readDB();
  res.json(db.users);
});

app.post("/api/users", (req, res) => {
  const { name, email, role, password, specialty, bio, whatsapp, angkatan, tahunAjaran } = req.body;
  const db = readDB();
  if (db.users.find((u: User) => u.email === email)) {
    return res.status(400).json({ message: "Email sudah terdaftar" });
  }
  const newUser: any = {
    id: `usr_${Math.random().toString(36).substring(2, 9)}`,
    email,
    name,
    role,
    whatsapp: whatsapp || "",
    joinedAt: new Date().toISOString()
  };
  if (role === "santri") {
    const studentCount = db.users.filter((u: User) => u.role === "santri").length;
    newUser.nis = `SR-2026-${String(studentCount + 1).padStart(4, "0")}`;
    newUser.angkatan = angkatan || "";
    newUser.tahunAjaran = tahunAjaran || "";
  }
  if (role === "ustadz") {
    newUser.specialty = specialty || "Agama Islam";
    newUser.bio = bio || "";
  }
  db.users.push(newUser);
  db.passwords[email] = password || "123456";
  writeDB(db);
  res.json(newUser);
});

app.delete("/api/users/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const userIndex = db.users.findIndex((u: User) => u.id === id);
  if (userIndex === -1) {
    return res.status(404).json({ message: "User tidak ditemukan" });
  }
  const user = db.users[userIndex];
  db.users.splice(userIndex, 1);
  if (db.passwords[user.email]) {
    delete db.passwords[user.email];
  }
  writeDB(db);
  res.json({ success: true });
});

app.get("/api/users/:id/password", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const user = db.users.find((u: User) => u.id === id);
  if (!user) {
    return res.status(404).json({ message: "User tidak ditemukan" });
  }
  const password = db.passwords[user.email] || "123456";
  res.json({ password });
});

app.put("/api/users/:id", (req, res) => {
  const { id } = req.params;
  const { name, email, nameArabic, bio, specialty, nis, role, password, profilePic, whatsapp, angkatan, tahunAjaran } = req.body;
  const db = readDB();
  const userIndex = db.users.findIndex((u: User) => u.id === id);
  if (userIndex === -1) {
    return res.status(404).json({ message: "User tidak ditemukan" });
  }
  
  const existingUser = db.users[userIndex];
  
  // If email is changing, make sure it doesn't collide
  if (email && email !== existingUser.email) {
    const isTaken = db.users.some((u: User) => u.email === email && u.id !== id);
    if (isTaken) {
      return res.status(400).json({ message: "Email sudah digunakan oleh pengguna lain" });
    }
    // Update password mapping
    if (db.passwords[existingUser.email]) {
      const oldPw = db.passwords[existingUser.email];
      delete db.passwords[existingUser.email];
      db.passwords[email] = oldPw;
    }
  }

  const updatedUser = {
    ...existingUser,
    ...(name !== undefined && { name }),
    ...(email !== undefined && { email }),
    ...(nameArabic !== undefined && { nameArabic }),
    ...(bio !== undefined && { bio }),
    ...(specialty !== undefined && { specialty }),
    ...(nis !== undefined && { nis }),
    ...(role !== undefined && { role }),
    ...(profilePic !== undefined && { profilePic }),
    ...(whatsapp !== undefined && { whatsapp }),
    ...(angkatan !== undefined && { angkatan }),
    ...(tahunAjaran !== undefined && { tahunAjaran })
  };

  db.users[userIndex] = updatedUser;

  if (password !== undefined && password !== "") {
    db.passwords[updatedUser.email] = password;
  }

  writeDB(db);
  res.json({ user: updatedUser });
});

// Courses
app.get("/api/courses", (req, res) => {
  const db = readDB();
  res.json(db.courses);
});

app.post("/api/courses", (req, res) => {
  const db = readDB();
  const newCourse: Course = {
    id: `crs_${Math.random().toString(36).substring(2, 9)}`,
    title: req.body.title,
    description: req.body.description,
    category: req.body.category,
    price: Number(req.body.price),
    instructorId: req.body.instructorId,
    instructorName: req.body.instructorName || "Ustadz",
    image: req.body.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
    status: req.body.status || "published",
    sessions: req.body.sessions || [],
    paymentAccount: req.body.paymentAccount || "Bank Syariah Indonesia (BSI) - 7722-1133-44 a.n. MAJELIS NUR MUHAMMAD"
  };
  db.courses.push(newCourse);
  writeDB(db);
  res.json(newCourse);
});

app.put("/api/courses/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const courseIndex = db.courses.findIndex((c: Course) => c.id === id);
  if (courseIndex === -1) {
    return res.status(404).json({ message: "Kursus tidak ditemukan" });
  }
  db.courses[courseIndex] = {
    ...db.courses[courseIndex],
    ...req.body
  };
  writeDB(db);
  res.json(db.courses[courseIndex]);
});

// Enrollments & Payments
app.get("/api/enrollments", (req, res) => {
  const db = readDB();
  res.json(db.enrollments);
});

app.post("/api/enrollments", (req, res) => {
  const { studentId, studentName, courseId, courseTitle, price } = req.body;
  const db = readDB();
  
  // Check if already enrolled
  const existing = db.enrollments.find((e: Enrollment) => e.studentId === studentId && e.courseId === courseId);
  if (existing) {
    return res.json(existing);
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

  // If auto-paid (free course), add reminder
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

  writeDB(db);
  res.json(newEnrollment);
});

app.post("/api/enrollments/:id/upload-proof", (req, res) => {
  const { id } = req.params;
  const { paymentProofUrl } = req.body;
  const db = readDB();
  const index = db.enrollments.findIndex((e: Enrollment) => e.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Pendaftaran tidak ditemukan" });
  }
  db.enrollments[index].paymentStatus = "pending";
  db.enrollments[index].paymentProofUrl = paymentProofUrl || "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&w=300&h=400&q=80";
  db.enrollments[index].requestedAt = new Date().toISOString();
  writeDB(db);
  res.json(db.enrollments[index]);
});

app.post("/api/enrollments/:id/approve", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.enrollments.findIndex((e: Enrollment) => e.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Pendaftaran tidak ditemukan" });
  }
  db.enrollments[index].paymentStatus = "paid";
  db.enrollments[index].paidAt = new Date().toISOString();

  // Create notifications/reminders for students when payment is approved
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

  // Schedule mock upcoming class session reminder
  db.reminders.push({
    id: `rem_${Math.random().toString(36).substring(2, 9)}`,
    userId: studentId,
    title: `Jadwal Pertemuan: ${courseTitle}`,
    description: `Pertemuan 1 untuk kursus "${courseTitle}" dijadwalkan berlangsung pekan ini. Silakan bersiap-siap dan tandai absensi setelah menonton penjelasan materi.`,
    type: "session",
    targetDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days from now
    read: false,
    createdAt: new Date().toISOString()
  });

  writeDB(db);
  res.json(db.enrollments[index]);
});

app.put("/api/enrollments/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.enrollments.findIndex((e: any) => e.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Pendaftaran tidak ditemukan" });
  }
  db.enrollments[index] = {
    ...db.enrollments[index],
    ...req.body
  };
  writeDB(db);
  res.json(db.enrollments[index]);
});

app.delete("/api/enrollments/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.enrollments.findIndex((e: any) => e.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Pendaftaran tidak ditemukan" });
  }
  db.enrollments.splice(index, 1);
  writeDB(db);
  res.json({ success: true });
});

// Attendance (Absensi)
app.get("/api/attendance", (req, res) => {
  const db = readDB();
  res.json(db.attendances);
});

app.post("/api/attendance", (req, res) => {
  const { studentId, studentName, courseId, sessionId, sessionTitle, status } = req.body;
  const db = readDB();
  
  // Find or create attendance
  const existingIndex = db.attendances.findIndex(
    (a: Attendance) => a.studentId === studentId && a.sessionId === sessionId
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

  writeDB(db);
  res.json(updatedAttendance);
});

// Submissions (Tugas)
app.get("/api/submissions", (req, res) => {
  const db = readDB();
  res.json(db.submissions);
});

app.post("/api/submissions", (req, res) => {
  const { studentId, studentName, courseId, sessionId, sessionTitle, taskUrl, fileName } = req.body;
  const db = readDB();
  
  const existingIndex = db.submissions.findIndex(
    (s: Submission) => s.studentId === studentId && s.sessionId === sessionId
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

  writeDB(db);
  res.json(newSubmission);
});

app.post("/api/submissions/:id/grade", (req, res) => {
  const { id } = req.params;
  const { grade, feedback } = req.body;
  const db = readDB();
  
  const index = db.submissions.findIndex((s: Submission) => s.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Pengumpulan tugas tidak ditemukan" });
  }

  db.submissions[index].grade = Number(grade);
  db.submissions[index].feedback = feedback;

  // Add reminder/notification for grade release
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

  writeDB(db);
  res.json(db.submissions[index]);
});

// Quiz Attempts (Kuis)
app.get("/api/quiz-attempts", (req, res) => {
  const db = readDB();
  res.json(db.quizAttempts);
});

app.post("/api/quiz-attempts", (req, res) => {
  const { studentId, studentName, courseId, sessionId, sessionTitle, score } = req.body;
  const db = readDB();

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

  // Send a congratulations reminder if score is high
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

  writeDB(db);
  res.json(newAttempt);
});

// Notes (Catatan)
app.get("/api/notes", (req, res) => {
  const db = readDB();
  res.json(db.notes);
});

app.post("/api/notes", (req, res) => {
  const { studentId, courseId, courseTitle, sessionId, sessionTitle, title, content } = req.body;
  const db = readDB();

  const newNote: Note = {
    id: req.body.id || `nt_${Math.random().toString(36).substring(2, 9)}`,
    studentId,
    courseId,
    courseTitle,
    sessionId,
    sessionTitle,
    title,
    content,
    updatedAt: new Date().toISOString()
  };

  const existingIndex = db.notes.findIndex((n: Note) => n.id === newNote.id);
  if (existingIndex !== -1) {
    db.notes[existingIndex] = newNote;
  } else {
    db.notes.push(newNote);
  }

  writeDB(db);
  res.json(newNote);
});

app.delete("/api/notes/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.notes.findIndex((n: Note) => n.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Catatan tidak ditemukan" });
  }
  db.notes.splice(index, 1);
  writeDB(db);
  res.json({ success: true });
});

// Q&A (Tanya Jawab kepada Ustadz)
app.get("/api/qa", (req, res) => {
  const db = readDB();
  res.json(db.questionsQA);
});

app.post("/api/qa", (req, res) => {
  const { studentId, studentName, courseId, courseTitle, sessionId, sessionTitle, questionText, ustadzId } = req.body;
  const db = readDB();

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

  // Notify the target Ustadz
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

  writeDB(db);
  res.json(newQA);
});

app.post("/api/qa/:id/answer", (req, res) => {
  const { id } = req.params;
  const { answerText, answeredBy } = req.body;
  const db = readDB();

  const index = db.questionsQA.findIndex((q: QuestionQA) => q.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Pertanyaan tidak ditemukan" });
  }

  db.questionsQA[index].answerText = answerText;
  db.questionsQA[index].answeredBy = answeredBy;
  db.questionsQA[index].answeredAt = new Date().toISOString();

  // Notify the student who asked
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

  writeDB(db);
  res.json(db.questionsQA[index]);
});

// Reminders (Notifikasi)
app.get("/api/reminders", (req, res) => {
  const db = readDB();
  res.json(db.reminders);
});

app.post("/api/reminders/:id/read", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.reminders.findIndex((r: Reminder) => r.id === id);
  if (index !== -1) {
    db.reminders[index].read = true;
    writeDB(db);
    return res.json(db.reminders[index]);
  }
  res.status(404).json({ message: "Notifikasi tidak ditemukan" });
});

// Ranking (Leaderboard)
app.get("/api/ranking", (req, res) => {
  const db = readDB();
  // Calculate rankings based on quiz scores and attendance
  // Simple algorithm: Score = average_quiz_score * 0.7 + attendance_count * 15
  const students = db.users.filter((u: User) => u.role === "santri");
  
  const rankings = students.map((s: User) => {
    const studentAttempts = db.quizAttempts.filter((qa: QuizAttempt) => qa.studentId === s.id);
    const avgQuizScore = studentAttempts.length > 0 
      ? studentAttempts.reduce((acc: number, item: QuizAttempt) => acc + item.score, 0) / studentAttempts.length
      : 0;
    
    const attendanceCount = db.attendances.filter((a: Attendance) => a.studentId === s.id && a.status === "hadir").length;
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

  // Sort descending
  rankings.sort((a: any, b: any) => b.totalPoints - a.totalPoints);
  res.json(rankings);
});


// Serve React Frontend & Handle Vite Dev Middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Kursus Agama Islam Server] running on http://localhost:${PORT}`);
  });
}

startServer();
