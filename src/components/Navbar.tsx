import React, { useState } from "react";
import QuranLogo from "./QuranLogo";
import { User, Reminder } from "../types";
import { BookOpen, Bell, LogOut, Clock, Calendar, Check, AlertCircle, Sun, Moon } from "lucide-react";

interface NavbarProps {
  user: User;
  onLogout: () => void;
  reminders: Reminder[];
  onMarkAsRead: (id: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function Navbar({ user, onLogout, reminders, onMarkAsRead, isDarkMode, onToggleDarkMode }: NavbarProps) {
  const [showReminders, setShowReminders] = useState(false);
  
  const unreadReminders = reminders.filter(r => !r.read && (r.userId === user.id || r.userId === "all"));

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return isoString;
    }
  };

  return (
    <header className="bg-emerald-900 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand/Logo */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <QuranLogo size="sm" />
          <div className="leading-tight">
            <span className="font-bold text-sm sm:text-base tracking-tight block text-white">PESANTREN VIRTUAL</span>
            <span className="text-[8px] sm:text-[9px] uppercase tracking-widest text-emerald-300 block font-semibold">NUR MUHAMMAD BANJARAN</span>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-1.5 sm:space-x-4">
          
          {/* Active Role Tag */}
          <span className="hidden sm:inline-block px-2.5 py-1 text-xs font-semibold uppercase tracking-wide bg-emerald-800 text-emerald-200 rounded-full border border-emerald-700">
            {user.role === "admin" ? "🛠️ Admin" : user.role === "ustadz" ? "🕌 Ustadz" : "📖 Santri"}
          </span>

          {/* Theme Mode Toggle Button */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 hover:bg-emerald-800 rounded-lg text-emerald-200 hover:text-white transition-colors focus:outline-none"
            title={isDarkMode ? "Aktifkan Mode Terang" : "Aktifkan Mode Gelap"}
            id="btn-toggle-dark-mode"
          >
            {isDarkMode ? <Sun className="h-5 w-5 text-amber-300 animate-pulse" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* Automatic Reminder Bell Icon */}
          <div className="relative">
            <button
              onClick={() => setShowReminders(!showReminders)}
              className="p-2 hover:bg-emerald-800 rounded-lg transition-colors relative focus:outline-none"
              title="Pengingat Otomatis & Notifikasi"
              id="btn-notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadReminders.length > 0 && (
                <span className="absolute top-1.5 right-1.5 h-4 w-4 bg-red-500 text-white font-bold text-[9px] flex items-center justify-center rounded-full animate-pulse">
                  {unreadReminders.length}
                </span>
              )}
            </button>

            {/* Reminders Dropdown Panel */}
            {showReminders && (
              <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 py-2 z-50 overflow-hidden">
                <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-emerald-50">
                  <span className="font-extrabold text-xs tracking-tight text-emerald-900 flex items-center gap-1.5 uppercase">
                    <Clock className="h-4 w-4 text-emerald-800" /> Sistem Pengingat Otomatis
                  </span>
                  <span className="text-[10px] bg-emerald-200 text-emerald-900 font-extrabold px-2.5 py-0.5 rounded-full">
                    {unreadReminders.length} Baru
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {reminders.filter(r => r.userId === user.id || r.userId === "all").length === 0 ? (
                    <div className="px-4 py-8 text-center text-slate-400 text-xs font-bold">
                      Tidak ada pengingat atau jadwal saat ini.
                    </div>
                  ) : (
                    reminders
                      .filter(r => r.userId === user.id || r.userId === "all")
                      .map((reminder) => {
                        const isUnread = !reminder.read;
                        return (
                          <div
                            key={reminder.id}
                            className={`p-3.5 border-b border-slate-100 flex gap-2.5 transition-colors ${
                              isUnread ? "bg-amber-50/50" : "hover:bg-slate-50"
                            }`}
                          >
                            <div className="mt-0.5">
                              {reminder.type === "deadline" ? (
                                <AlertCircle className="h-5 w-5 text-red-500 animate-pulse" />
                              ) : reminder.type === "session" ? (
                                <Calendar className="h-5 w-5 text-emerald-700" />
                              ) : (
                                <Bell className="h-5 w-5 text-amber-500" />
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start">
                                <span className="font-extrabold text-xs text-slate-800 leading-tight">
                                  {reminder.title}
                                </span>
                                {isUnread && (
                                  <button
                                    onClick={() => onMarkAsRead(reminder.id)}
                                    className="p-1 text-emerald-700 hover:bg-emerald-50 rounded"
                                    title="Tandai Sudah Dibaca"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{reminder.description}</p>
                              <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1.5 font-bold font-mono">
                                <Clock className="h-3 w-3 text-slate-300" />
                                <span>{formatTime(reminder.createdAt)}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Summary */}
          <div className="hidden sm:flex items-center space-x-3 pl-3 border-l border-emerald-800">
            <img
              src={user.profilePic || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80"}
              alt={user.name}
              className="h-8 w-8 rounded-full border border-emerald-400 object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="hidden md:block text-left">
              <span className="block text-xs font-semibold leading-tight">{user.name}</span>
              <span className="block text-[10px] text-emerald-300">
                {user.role === "santri" ? `NIS: ${user.nis || "Baru"}` : user.email}
              </span>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="p-2 hover:bg-emerald-800 rounded-lg text-emerald-200 hover:text-white transition-colors"
            title="Keluar dari Akun"
            id="btn-logout"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
