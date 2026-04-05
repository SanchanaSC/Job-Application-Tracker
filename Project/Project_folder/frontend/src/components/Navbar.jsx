import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";

const userNav = [
  { to: "/dashboard",    icon: "dashboard",       label: "Dashboard" },
  { to: "/applications", icon: "work",             label: "Applications" },
];
const adminNav = [
  { to: "/admin",        icon: "dashboard",        label: "Dashboard" },
  { to: "/admin/users",  icon: "group",            label: "Users" },
  { to: "/admin/jobs",   icon: "work",             label: "Applications" },
];

export default function Navbar() {
  const { logout, userName, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  const handleLogout = () => { logout(); navigate("/login"); };
  const isAdmin = role === "ADMIN";
  const initial = userName?.charAt(0).toUpperCase() || "?";
  const navLinks = isAdmin ? adminNav : userNav;

  return (
    <>
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex flex-col h-screen w-64 fixed left-0 top-0 bg-[#161c27] shadow-[4px_0_24px_rgba(22,28,39,0.06)] py-8 z-40">
        <div className="px-8 mb-10 flex items-center gap-3">
          <span className="material-symbols-outlined text-blue-500 text-3xl">architecture</span>
          <span className="text-xl font-bold tracking-tight text-white" style={{ fontFamily: "Manrope, sans-serif" }}>
          {isAdmin ? "Job Tracker Admin" : "Job Application Tracker"}
          </span>
        </div>

        <nav className="flex-1 flex flex-col space-y-1">
          {navLinks.map(({ to, icon, label }) => {
            const active = location.pathname === to;
            return (
              <Link key={to} to={to}
                className={`px-6 py-3 flex items-center gap-3 transition-all text-sm font-medium ${
                  active
                    ? "bg-blue-600/10 text-blue-400 border-r-4 border-blue-500 translate-x-1"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                }`}>
                <span className="material-symbols-outlined">{icon}</span>
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User info + controls */}
        <div className="px-6 mt-auto pt-6 border-t border-slate-800/50 space-y-3">
          <Link to="/profile"
            className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${location.pathname === "/profile" ? "bg-blue-600/10" : "hover:bg-slate-800/50"}`}>
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white ${isAdmin ? "bg-red-600" : "bg-blue-600"}`}>
              {initial}
            </div>
            <div className="overflow-hidden">
              <p className="text-white text-sm font-bold truncate">{userName || "User"}</p>
              <p className="text-slate-500 text-xs">{isAdmin ? "Super Admin" : "Member"}</p>
            </div>
          </Link>
          <div className="flex items-center justify-between px-1">
            <button onClick={() => setDark(!dark)} className="text-slate-400 hover:text-white transition-colors" title="Toggle dark mode">
              <span className="material-symbols-outlined">{dark ? "light_mode" : "dark_mode"}</span>
            </button>
            <button onClick={handleLogout}
              className="flex items-center gap-2 text-slate-400 hover:text-red-400 transition-colors text-sm font-medium">
              <span className="material-symbols-outlined text-sm">logout</span>
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Top bar — desktop (right of sidebar) */}
      <header className="hidden md:flex bg-[#161c27] items-center justify-between px-8 h-16 fixed top-0 left-64 right-0 z-30 shadow-sm shadow-blue-900/10">
        <div className="flex items-center gap-6">
          <h1 className="text-white font-bold text-lg tracking-tight" style={{ fontFamily: "Manrope, sans-serif" }}>
            {navLinks.find(n => n.to === location.pathname)?.label || "Job Application Tracker"}
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setDark(!dark)} className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-blue-400 hover:bg-slate-700 transition-colors">
            <span className="material-symbols-outlined">{dark ? "light_mode" : "dark_mode"}</span>
          </button>
          <Link to="/profile"
            className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white transition-opacity hover:opacity-80 ${isAdmin ? "bg-red-600" : "bg-blue-600"} ${location.pathname === "/profile" ? "ring-2 ring-white" : ""}`}>
            {initial}
          </Link>
        </div>
      </header>

      {/* Mobile top bar */}
      <header className="md:hidden bg-[#161c27] flex items-center justify-between px-4 h-14 fixed top-0 left-0 right-0 z-50 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-blue-500">architecture</span>
          <span className="text-white font-bold" style={{ fontFamily: "Manrope, sans-serif" }}>Job Application Tracker</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setDark(!dark)} className="text-slate-400 hover:text-white">
            <span className="material-symbols-outlined text-xl">{dark ? "light_mode" : "dark_mode"}</span>
          </button>
          <Link to="/profile"
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white ${isAdmin ? "bg-red-600" : "bg-blue-600"}`}>
            {initial}
          </Link>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 w-full z-50 flex justify-around p-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-100 dark:border-slate-800 shadow-[0_-4px_12px_rgba(0,0,0,0.05)] rounded-t-xl">
        {navLinks.map(({ to, icon, label }) => {
          const active = location.pathname === to;
          return (
            <Link key={to} to={to}
              className={`flex flex-col items-center justify-center px-4 py-1 rounded-xl transition-all ${active ? "text-blue-600 bg-blue-50" : "text-slate-400 hover:text-blue-500"}`}>
              <span className="material-symbols-outlined" style={active ? { fontVariationSettings: "'FILL' 1" } : {}}>{icon}</span>
              <span className="text-[10px] font-bold uppercase tracking-widest mt-1">{label}</span>
            </Link>
          );
        })}
        <Link to="/profile"
          className={`flex flex-col items-center justify-center px-4 py-1 rounded-xl transition-all ${location.pathname === "/profile" ? "text-blue-600 bg-blue-50" : "text-slate-400 hover:text-blue-500"}`}>
          <span className="material-symbols-outlined" style={location.pathname === "/profile" ? { fontVariationSettings: "'FILL' 1" } : {}}>account_circle</span>
          <span className="text-[10px] font-bold uppercase tracking-widest mt-1">Profile</span>
        </Link>
      </nav>
    </>
  );
}
