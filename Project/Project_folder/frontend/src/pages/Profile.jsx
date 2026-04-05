import { useEffect, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const rules = [
  { label: "At least 6 characters",       test: (p) => p.length >= 6 },
  { label: "One uppercase letter (A-Z)",   test: (p) => /[A-Z]/.test(p) },
  { label: "One lowercase letter (a-z)",   test: (p) => /[a-z]/.test(p) },
  { label: "One special character (!@#…)", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const roleBadge = {
  ADMIN: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  USER:  "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
};

export default function Profile() {
  const { role, login, token } = useAuth();
  const [profile, setProfile] = useState(null);
  const [nameForm, setNameForm] = useState({ name: "" });
  const [pwForm, setPwForm] = useState({ current: "", newPw: "", confirm: "" });
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingName, setSavingName] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    API.get("/api/users/me").then((res) => {
      setProfile(res.data.data);
      setNameForm({ name: res.data.data.name });
    });
    const statsUrl = role === "ADMIN" ? "/api/dashboard/admin-stats" : "/api/dashboard/stats";
    API.get(statsUrl)
      .then((res) => setStats(res.data.data))
      .catch(() => setStats({ total: 0, applied: 0, interview: 0, selected: 0 }));
  }, [role]);

  const handleNameSave = async (e) => {
    e.preventDefault();
    if (!nameForm.name.trim()) { toast.error("Name cannot be empty"); return; }
    setSavingName(true);
    try {
      const res = await API.put("/api/users/me", { name: nameForm.name });
      setProfile(res.data.data);
      // update navbar name
      login(token, role, res.data.data.name);
      toast.success("Name updated!");
    } catch {
      toast.error("Failed to update name");
    } finally {
      setSavingName(false);
    }
  };

  const pwAllValid = rules.every((r) => r.test(pwForm.newPw));

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (!pwAllValid) { toast.error("New password does not meet requirements"); return; }
    if (pwForm.newPw !== pwForm.confirm) { toast.error("Passwords do not match"); return; }
    setSavingPw(true);
    try {
      await API.put("/api/users/me", { password: pwForm.newPw });
      toast.success("Password updated!");
      setPwForm({ current: "", newPw: "", confirm: "" });
    } catch {
      toast.error("Failed to update password");
    } finally {
      setSavingPw(false);
    }
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#f9f9ff] dark:bg-slate-950">
        <Navbar />
        <div className="md:ml-64 pt-16 flex items-center justify-center py-20 text-[#727785]">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f9f9ff] dark:bg-slate-950">
      <Navbar />
      <main className="md:ml-64 pt-14 md:pt-16">
      <div className="max-w-3xl mx-auto px-4 py-8 pb-24 md:pb-8 space-y-6">

        {/* Profile Card */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm p-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full border-4 border-[#e8eeff] flex items-center justify-center text-white text-3xl font-bold shrink-0"
                style={{ background: role === "ADMIN" ? "#dc2626" : "#0058be", fontFamily: "Manrope, sans-serif" }}>
                {profile.name?.charAt(0).toUpperCase()}
              </div>
            </div>
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-2 mb-1 justify-center md:justify-start">
                <h2 className="text-2xl font-extrabold text-[#161c27] dark:text-white" style={{ fontFamily: "Manrope, sans-serif" }}>{profile.name}</h2>
                <span className={`self-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  role === "ADMIN" ? "bg-[#8455ef] text-white" : "bg-[#e8eeff] text-[#0058be]"
                }`}>{profile.role}</span>
              </div>
              <p className="text-[#585e6c] dark:text-slate-400 mb-5">{profile.email}</p>
              {stats && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: role === "ADMIN" ? "Total Jobs" : "Total", value: stats.total,     color: "text-[#0058be]" },
                    { label: "Applied",   value: stats.applied,   color: "text-amber-500" },
                    { label: "Interview", value: stats.interview, color: "text-[#6b38d4]" },
                    { label: "Selected",  value: stats.selected,  color: "text-emerald-600" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-[#f1f3ff] dark:bg-slate-800 p-3 rounded-lg text-center">
                      <div className={`text-2xl font-bold ${color}`} style={{ fontFamily: "Manrope, sans-serif" }}>{value}</div>
                      <div className="text-[10px] uppercase tracking-widest text-[#585e6c] dark:text-slate-400 font-bold mt-0.5">{label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Edit Profile + Security grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Edit Name */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm p-8">
          <h3 className="text-lg font-bold text-[#161c27] dark:text-white flex items-center gap-2 mb-6" style={{ fontFamily: "Manrope, sans-serif" }}>
            <span className="material-symbols-outlined text-[#0058be]">person_outline</span>
            Edit Profile
          </h3>
          <form onSubmit={handleNameSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-[#585e6c] mb-2">Full Name</label>
              <input
                value={nameForm.name}
                onChange={(e) => setNameForm({ name: e.target.value })}
                placeholder="Your full name"
                className="w-full bg-[#e3e8f9] dark:bg-slate-800 border-none rounded-lg px-4 py-3 text-[#161c27] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-700 focus:shadow-[0_0_0_2px_#0058be] transition-all"
              />
            </div>
            <button type="submit" disabled={savingName}
              className="w-full py-3 rounded-xl bg-gradient-to-br from-[#0058be] to-[#2170e4] text-white font-bold shadow-md hover:opacity-90 transition-opacity disabled:opacity-50"
              style={{ fontFamily: "Manrope, sans-serif" }}>
              {savingName ? "Saving..." : "Update Profile"}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm p-8">
          <h3 className="text-lg font-bold text-[#161c27] dark:text-white flex items-center gap-2 mb-6" style={{ fontFamily: "Manrope, sans-serif" }}>
            <span className="material-symbols-outlined text-[#6b38d4]">lock_reset</span>
            Security
          </h3>
          <form onSubmit={handlePasswordSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-[#585e6c] mb-2">New Password</label>
              <div className="relative">
                <input type={showNew ? "text" : "password"} value={pwForm.newPw}
                  onChange={(e) => setPwForm((f) => ({ ...f, newPw: e.target.value }))}
                  placeholder="Create a strong password"
                  className="w-full bg-[#e3e8f9] dark:bg-slate-800 border-none rounded-lg px-4 py-3 text-[#161c27] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-700 focus:shadow-[0_0_0_2px_#0058be] transition-all" />
                <button type="button" onClick={() => setShowNew(v => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#727785] hover:text-[#424754]">
                  <span className="material-symbols-outlined text-xl">{showNew ? "visibility_off" : "visibility"}</span>
                </button>
              </div>
              {pwForm.newPw.length > 0 && (
                <div className="mt-3 p-3 bg-[#f1f3ff] dark:bg-slate-800 rounded-lg space-y-2">
                  <div className="h-1.5 w-full bg-[#dde2f3] rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${
                      rules.filter(r => r.test(pwForm.newPw)).length <= 1 ? "w-1/4 bg-red-500" :
                      rules.filter(r => r.test(pwForm.newPw)).length <= 2 ? "w-2/4 bg-amber-500" :
                      rules.filter(r => r.test(pwForm.newPw)).length <= 3 ? "w-3/4 bg-blue-500" : "w-full bg-green-500"
                    }`} />
                  </div>
                  <ul className="space-y-1.5 mt-2">
                    {rules.map((rule) => {
                      const ok = rule.test(pwForm.newPw);
                      return (
                        <li key={rule.label} className="flex items-center gap-2 text-[11px] font-medium">
                          <span className={`material-symbols-outlined text-sm ${ok ? "text-[#0058be]" : "text-[#c2c6d6]"}`}
                            style={ok ? { fontVariationSettings: "'FILL' 1" } : {}}>
                            {ok ? "check_circle" : "circle"}
                          </span>
                          <span className={ok ? "text-[#161c27] dark:text-white" : "text-[#424754] dark:text-slate-400"}>{rule.label}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-[#585e6c] mb-2">Confirm Password</label>
              <div className="relative">
                <input type={showConfirm ? "text" : "password"} value={pwForm.confirm}
                  onChange={(e) => setPwForm((f) => ({ ...f, confirm: e.target.value }))}
                  placeholder="Re-enter new password"
                  className="w-full bg-[#e3e8f9] dark:bg-slate-800 border-none rounded-lg px-4 py-3 text-[#161c27] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-700 focus:shadow-[0_0_0_2px_#0058be] transition-all" />
                <button type="button" onClick={() => setShowConfirm(v => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#727785] hover:text-[#424754]">
                  <span className="material-symbols-outlined text-xl">{showConfirm ? "visibility_off" : "visibility"}</span>
                </button>
              </div>
              {pwForm.confirm.length > 0 && (
                <p className={`text-xs mt-1 flex items-center gap-1 ${
                  pwForm.newPw === pwForm.confirm ? "text-emerald-600" : "text-[#ba1a1a]"
                }`}>
                  <span className="material-symbols-outlined text-sm" style={pwForm.newPw === pwForm.confirm ? { fontVariationSettings: "'FILL' 1" } : {}}>
                    {pwForm.newPw === pwForm.confirm ? "check_circle" : "cancel"}
                  </span>
                  {pwForm.newPw === pwForm.confirm ? "Passwords match" : "Passwords do not match"}
                </p>
              )}
            </div>
            <button type="submit" disabled={savingPw || !pwAllValid || pwForm.newPw !== pwForm.confirm}
              className="w-full py-3 rounded-xl border border-[#c2c6d6] text-[#161c27] dark:text-white font-bold hover:bg-[#f1f3ff] dark:hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              {savingPw ? "Updating..." : "Change Password"}
            </button>
          </form>
        </div>
        </div>

      </div>
      </main>
    </div>
  );
}
