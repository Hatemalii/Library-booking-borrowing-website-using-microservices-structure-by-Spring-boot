import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  Bell,
  BookOpen,
  ChevronDown,
  LogOut,
  User,
  LayoutDashboard,
  Library,
  Receipt,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { motion, AnimatePresence } from "motion/react";

const roleColors: Record<string, string> = {
  MEMBER: "bg-[#6aa193]/20 text-[#4d7d70] border border-[#6aa193]/30",
  LIBRARIAN: "bg-[#eec67d]/30 text-[#8b6520] border border-[#eec67d]/50",
  ADMIN: "bg-[#4a2c17]/15 text-[#4a2c17] border border-[#4a2c17]/20",
};

const roleLabels: Record<string, string> = {
  MEMBER: "Member",
  LIBRARIAN: "Librarian",
  ADMIN: "Administrator",
};

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { currentUser, logout, notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const uid = currentUser ? String(currentUser.id) : null;

  const navLinks = [
    ...(currentUser?.role !== "ADMIN" ? [
      { href: "/dashboard", label: "My Shelf", icon: LayoutDashboard },
      { href: "/catalog", label: "Main Library", icon: Library },
      { href: "/fines", label: "Fines & History", icon: Receipt },
    ] : []),
    ...(currentUser?.role === "LIBRARIAN" || currentUser?.role === "ADMIN"
      ? [
          { href: "/admin", label: "Loan Management", icon: ShieldCheck },
          { href: "/admin/catalog", label: "Catalog Management", icon: BookOpen },
        ]
      : []),
    ...(currentUser?.role === "ADMIN"
      ? [{ href: "/admin/users", label: "User Management", icon: User }]
      : []),
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#fdf5e6", fontFamily: "var(--font-sans)" }}>
      {/* Top Navigation Bar */}
      <nav
        className="sticky top-0 z-50 border-b"
        style={{
          background: "linear-gradient(135deg, #3d2209 0%, #4a2c17 50%, #5c3820 100%)",
          borderColor: "#6b3d20",
          boxShadow: "0 4px 20px rgba(74,44,23,0.4), inset 0 -1px 0 rgba(254,190,72,0.2)",
        }}
      >
        {/* Brass accent line */}
        <div className="h-0.5 w-full" style={{ background: "linear-gradient(90deg, transparent, #eec67d 20%, #febe48 50%, #eec67d 80%, transparent)" }} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/dashboard" className="flex items-center gap-3 group">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center shadow-md"
                style={{ background: "linear-gradient(135deg, #6aa193, #4d7d70)" }}
              >
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <p className="text-white leading-tight" style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.02em" }}>
                  Arcadia
                </p>
                <p className="text-[10px] text-[#eec67d]/70 tracking-[0.2em] uppercase -mt-0.5">
                  Library
                </p>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ href, label, icon: Icon }) => {
                const active = location.pathname === href;
                return (
                  <Link
                    key={href}
                    to={href}
                    className="flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-200 text-sm"
                    style={{
                      color: active ? "#febe48" : "rgba(253,240,216,0.75)",
                      background: active ? "rgba(254,190,72,0.12)" : "transparent",
                      borderBottom: active ? "2px solid #febe48" : "2px solid transparent",
                    }}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                );
              })}
            </div>

            {/* Right Side: Notifications + Profile */}
            <div className="flex items-center gap-2">
              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
                  className="relative w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                  style={{ background: notifOpen ? "rgba(254,190,72,0.15)" : "transparent" }}
                >
                  <Bell className="w-5 h-5 text-[#fdf0d8]/80" />
                  {unreadCount > 0 && (
                    <span
                      className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                      style={{ background: "#c0392b" }}
                    >
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-12 w-72 rounded-xl shadow-2xl border overflow-hidden"
                      style={{ background: "#fdf5e6", borderColor: "rgba(110,80,40,0.2)" }}
                    >
                      <div className="p-3 border-b flex items-center justify-between" style={{ borderColor: "rgba(110,80,40,0.12)", background: "#f0e8d4" }}>
                        <p className="text-sm" style={{ fontFamily: "var(--font-serif)", color: "#4a2c17" }}>
                          Notifications
                        </p>
                        {unreadCount > 0 && (
                          <button
                            onClick={() => markAllNotificationsRead()}
                            className="text-[10px] text-[#6aa193] hover:text-[#4d7d70] transition-colors"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-sm text-[#7a6a50]">No new notifications</div>
                      ) : (
                        <div className="max-h-64 overflow-y-auto">
                          {notifications.slice(0, 10).map((n) => (
                            <div
                              key={n.id}
                              onClick={() => markNotificationRead(n.id)}
                              className="p-3 border-b transition-colors cursor-pointer"
                              style={{
                                borderColor: "rgba(110,80,40,0.08)",
                                background: n.read ? "transparent" : "rgba(106,161,147,0.06)",
                              }}
                            >
                              <p className="text-xs font-medium text-[#0e0d0b]">{n.title}</p>
                              <p className="text-xs text-[#7a6a50] mt-0.5 line-clamp-2">{n.message}</p>
                              {!n.read && (
                                <span className="inline-block mt-1 w-1.5 h-1.5 rounded-full bg-[#6aa193]" />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Dropdown */}
              {currentUser && (
                <div className="relative">
                  <button
                    onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all"
                    style={{ background: profileOpen ? "rgba(254,190,72,0.12)" : "rgba(255,255,255,0.07)" }}
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ background: "linear-gradient(135deg, #6aa193, #4d7d70)" }}
                    >
                      {currentUser.name.charAt(0)}
                    </div>
                    <span className="hidden sm:block text-sm text-[#fdf0d8]/90 max-w-24 truncate">
                      {currentUser.name.split(" ")[0]}
                    </span>
                    <span
                      className="hidden sm:block text-[10px] px-2 py-0.5 rounded-full"
                      style={{ background: "rgba(254,190,72,0.2)", color: "#febe48" }}
                    >
                      {roleLabels[currentUser.role]}
                    </span>
                    <ChevronDown className="w-3 h-3 text-[#fdf0d8]/50" />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-12 w-56 rounded-xl shadow-2xl border overflow-hidden"
                        style={{ background: "#fdf5e6", borderColor: "rgba(110,80,40,0.2)" }}
                      >
                        <div className="p-4 border-b" style={{ borderColor: "rgba(110,80,40,0.12)", background: "#f0e8d4" }}>
                          <p className="text-sm font-medium text-[#0e0d0b]">{currentUser.name}</p>
                          <p className="text-xs text-[#7a6a50] mt-0.5">{currentUser.email}</p>
                          <span
                            className="inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full"
                            style={{}}
                          >
                            <span className={`px-2 py-0.5 rounded-full text-[10px] ${roleColors[currentUser.role]}`}>
                              {roleLabels[currentUser.role]}
                            </span>
                          </span>
                        </div>
                        <div className="p-2">
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-[#f5ead4] text-[#0e0d0b]"
                          >
                            <LogOut className="w-4 h-4 text-[#c0392b]" />
                            Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden w-9 h-9 flex items-center justify-center rounded-full text-[#fdf0d8]/80"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom brass line */}
        <div className="h-px w-full" style={{ background: "linear-gradient(90deg, transparent, rgba(238,198,125,0.3) 30%, rgba(254,190,72,0.4) 50%, rgba(238,198,125,0.3) 70%, transparent)" }} />

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t overflow-hidden"
              style={{ borderColor: "rgba(238,198,125,0.2)", background: "rgba(58,34,9,0.98)" }}
            >
              <div className="px-4 py-3 space-y-1">
                {navLinks.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    to={href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors"
                    style={{
                      color: location.pathname === href ? "#febe48" : "rgba(253,240,216,0.8)",
                      background: location.pathname === href ? "rgba(254,190,72,0.12)" : "transparent",
                    }}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Content */}
      <main className="flex-1" onClick={() => { setProfileOpen(false); setNotifOpen(false); }}>
        {children}
      </main>

      {/* Footer */}
      <footer
        className="border-t py-6 px-6 text-center"
        style={{ borderColor: "rgba(110,80,40,0.15)", background: "#f0e8d4" }}
      >
        <p className="text-xs text-[#7a6a50]" style={{ fontFamily: "var(--font-sans)" }}>
          © 2026 Arcadia Library · Where every story finds a home
        </p>
      </footer>
    </div>
  );
}
