import { useState } from "react";
import API from "../api/axios";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";

const rules = [
  { label: "6+ characters",       test: (p) => p.length >= 6 },
  { label: "Uppercase (A-Z)",      test: (p) => /[A-Z]/.test(p) },
  { label: "Lowercase (a-z)",      test: (p) => /[a-z]/.test(p) },
  { label: "Special character",    test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));
  const passed = rules.filter((r) => r.test(form.password)).length;
  const allValid = passed === rules.length;
  const strengthW = ["w-0", "w-1/4", "w-2/4", "w-3/4", "w-full"][passed];
  const strengthColor = passed <= 1 ? "bg-red-500" : passed <= 2 ? "bg-amber-500" : passed <= 3 ? "bg-blue-500" : "bg-green-500";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!allValid) { toast.error("Password does not meet all requirements"); return; }
    setLoading(true);
    try {
      await API.post("/api/auth/register", { ...form, role: "USER" });
      toast.success("Account created! Please sign in.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9ff] flex flex-col">
      {/* Header */}
      <header className="bg-[#161c27] flex items-center gap-3 px-8 h-16 shadow-sm">
        <span className="material-symbols-outlined text-blue-400 text-2xl">architecture</span>
        <span className="text-xl font-bold text-white tracking-tight" style={{ fontFamily: "Manrope, sans-serif" }}>Job Application Tracker</span>
      </header>

      <main className="flex-grow flex items-center justify-center pt-10 pb-12 px-6">
        <div className="max-w-md w-full">
          <div className="bg-white p-10 rounded-xl shadow-[0_8px_30px_rgba(22,28,39,0.04)] border border-[#c2c6d6]/10">
            <div className="mb-10 text-center">
              <h1 className="text-3xl font-extrabold text-[#161c27] tracking-tight mb-2" style={{ fontFamily: "Manrope, sans-serif" }}>Create Account</h1>
              <p className="text-[#424754] font-medium">Start tracking your job applications today.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {[
                { label: "Full Name", field: "name", type: "text", placeholder: "John Doe" },
                { label: "Email Address", field: "email", type: "email", placeholder: "you@example.com" },
              ].map(({ label, field, type, placeholder }) => (
                <div key={field} className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#424754] ml-1">{label}</label>
                  <div className="relative group">
                    <input type={type} value={form[field]} onChange={set(field)} required placeholder={placeholder}
                      className="w-full bg-[#e3e8f9] border-none rounded-xl px-4 py-3.5 text-[#161c27] focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#0058be] transition-all peer" />
                    <div className="absolute bottom-0 left-0 h-0.5 bg-[#0058be] w-0 peer-focus:w-full transition-all duration-300" />
                  </div>
                </div>
              ))}

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#424754] ml-1">Password</label>
                  <div className="relative group">
                    <input type={showPw ? "text" : "password"} value={form.password} onChange={set("password")} required
                      placeholder="Create a strong password"
                      className="w-full bg-[#e3e8f9] border-none rounded-xl px-4 py-3.5 pr-12 text-[#161c27] focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#0058be] transition-all peer" />
                    <div className="absolute bottom-0 left-0 h-0.5 bg-[#0058be] w-0 peer-focus:w-full transition-all duration-300" />
                    <button type="button" onClick={() => setShowPw(v => !v)}
                      className="absolute right-4 top-3.5 text-[#424754]">
                      <span className="material-symbols-outlined">{showPw ? "visibility_off" : "visibility"}</span>
                    </button>
                  </div>
                </div>

                {form.password.length > 0 && (
                  <div className="space-y-3 px-1 pt-1">
                    <div className="w-full bg-[#dde2f3] h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full ${strengthW} ${strengthColor} transition-all duration-500 rounded-full`} />
                    </div>
                    <div className="grid grid-cols-2 gap-y-2">
                      {rules.map((rule) => {
                        const ok = rule.test(form.password);
                        return (
                          <div key={rule.label} className="flex items-center gap-2">
                            <span className={`material-symbols-outlined text-sm ${ok ? "text-[#0058be]" : "text-[#c2c6d6]"}`}
                              style={ok ? { fontVariationSettings: "'FILL' 1" } : {}}>
                              {ok ? "check_circle" : "cancel"}
                            </span>
                            <span className={`text-xs font-medium ${ok ? "text-[#161c27]" : "text-[#424754]"}`}>{rule.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <button type="submit" disabled={loading || !allValid}
                className="w-full bg-gradient-to-br from-[#0058be] to-[#2170e4] text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/20 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                style={{ fontFamily: "Manrope, sans-serif" }}>
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-[#e3e8f9] text-center">
              <p className="text-[#424754] font-medium">
                Already have an account?
                <Link to="/login" className="text-[#0058be] font-bold ml-1 hover:underline">Sign In</Link>
              </p>
            </div>
          </div>

          <div className="mt-8 flex justify-center gap-6">
            {[{ icon: "security", label: "Secure Encryption" }, { icon: "verified_user", label: "Privacy First" }].map(({ icon, label }) => (
              <div key={label} className="flex items-center gap-2 opacity-40 hover:opacity-100 transition-opacity cursor-pointer">
                <span className="material-symbols-outlined text-lg">{icon}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
