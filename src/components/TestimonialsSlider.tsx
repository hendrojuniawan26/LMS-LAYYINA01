import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Star, ChevronLeft, ChevronRight, MessageSquareQuote } from "lucide-react";

interface Testimonial {
  id: number;
  name: string;
  role: string;
  program: string;
  avatarText: string;
  avatarBg: string;
  quote: string;
  rating: number;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Ahmad Fauzi",
    role: "Santri Aktif",
    program: "Program Tafsir Jalalain",
    avatarText: "AF",
    avatarBg: "bg-amber-600 text-white",
    quote: "Alhamdulillah, belajar tafsir Al-Qur'an jadi jauh lebih praktis dan terarah. Penjelasan Ustadz sangat detail, serta kuis interaktifnya sangat membantu menguji pemahaman saya.",
    rating: 5,
  },
  {
    id: 2,
    name: "Siti Khadijah",
    role: "Santri Alumni",
    program: "Program Fiqih Ibadah",
    avatarText: "SK",
    avatarBg: "bg-indigo-650 text-white",
    quote: "Sistem pencatatan catatan pribadi dan bimbingan tanya jawab Q&A sangat responsif. Saya bisa belajar kapan saja di sela kesibukan rumah tangga dan pekerjaan.",
    rating: 5,
  },
  {
    id: 3,
    name: "Muhammad Yusuf",
    role: "Santri Aktif",
    program: "Program Al-Tafsir & Hadits",
    avatarText: "MY",
    avatarBg: "bg-teal-600 text-white",
    quote: "Fitur presensi online dan ujian kuis otomatis membuat saya merasa seperti berada di kelas nyata. Sertifikat kelulusan dari pesantren memberikan kepuasan tersendiri.",
    rating: 5,
  },
  {
    id: 4,
    name: "Rina Amalia",
    role: "Santri Aktif",
    program: "Program Akhlak Mulia",
    avatarText: "RA",
    avatarBg: "bg-emerald-600 text-white",
    quote: "Pesantren Virtual ini sangat terstruktur. Rekaman video dan teks materi pendukung selalu tersedia sehingga memudahkan saya untuk mengulang pelajaran kapan pun dibutuhkan.",
    rating: 5,
  },
];

export default function TestimonialsSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0); // -1 for left, 1 for right
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      handleNext();
    }, 6000);
    return () => clearInterval(timer);
  }, [currentIndex, isHovered]);

  const handlePrev = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 80 : -80,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { type: "spring", stiffness: 260, damping: 26 },
        opacity: { duration: 0.25 },
      },
    },
    exit: (dir: number) => ({
      x: dir < 0 ? 80 : -80,
      opacity: 0,
      transition: {
        x: { type: "spring", stiffness: 260, damping: 26 },
        opacity: { duration: 0.25 },
      },
    }),
  };

  const current = testimonials[currentIndex];

  return (
    <div 
      className="bg-emerald-950/45 backdrop-blur-md border border-emerald-500/25 rounded-2xl p-5 relative overflow-hidden shadow-xl transition-all hover:border-emerald-500/40"
      id="testimonials-slider-box"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center justify-between mb-3 border-b border-emerald-500/10 pb-2">
        <div className="flex items-center gap-1.5 text-amber-400 font-bold text-xs tracking-wider uppercase">
          <MessageSquareQuote className="h-4 w-4" />
          <span>Kabar & Testimoni Santri</span>
        </div>
        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
          ))}
        </div>
      </div>

      {/* Slide Container */}
      <div className="relative min-h-[125px] flex flex-col justify-between">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={current.id}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="space-y-3"
          >
            <p className="text-sm sm:text-[14px] text-emerald-100/90 italic leading-relaxed font-medium">
              "{current.quote}"
            </p>
            
            <div className="flex items-center gap-3 pt-1">
              <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-xs shadow-md shrink-0 ${current.avatarBg}`}>
                {current.avatarText}
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white tracking-wide truncate">{current.name}</p>
                <div className="flex items-center gap-2 text-[10px] text-emerald-300 font-medium">
                  <span>{current.role}</span>
                  <span className="w-1 h-1 rounded-full bg-emerald-500" />
                  <span className="truncate text-emerald-400 font-bold">{current.program}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-between mt-4 pt-2 border-t border-emerald-500/10">
        {/* Indicators */}
        <div className="flex items-center gap-1.5">
          {testimonials.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setDirection(idx > currentIndex ? 1 : -1);
                setCurrentIndex(idx);
              }}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentIndex ? "w-5 bg-amber-400" : "w-1.5 bg-emerald-700 hover:bg-emerald-500"
              }`}
              title={`Slide ${idx + 1}`}
            />
          ))}
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={handlePrev}
            className="p-1 bg-emerald-900/50 hover:bg-emerald-800 text-emerald-300 hover:text-white rounded-lg transition-all border border-emerald-800/60 cursor-pointer"
            title="Sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={handleNext}
            className="p-1 bg-emerald-900/50 hover:bg-emerald-800 text-emerald-300 hover:text-white rounded-lg transition-all border border-emerald-800/60 cursor-pointer"
            title="Selanjutnya"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
