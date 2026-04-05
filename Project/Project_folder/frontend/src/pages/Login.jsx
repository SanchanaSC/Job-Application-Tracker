import { useState } from "react";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  const labels = {
    email: "Email Address",
    password: "Password",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post("/api/auth/login", form);
      const { token } = res.data.data;
      const payload = JSON.parse(atob(token.split(".")[1]));
      login(token, payload.role, payload.sub);
      toast.success("Welcome back!");
      navigate(payload.role === "ADMIN" ? "/admin" : "/dashboard");
    } catch {
      toast.error("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#f9f9ff] flex items-center justify-center p-6"
      style={{
        backgroundImage:
          "radial-gradient(circle at 2px 2px, rgba(0,88,190,0.05) 1px, transparent 0)",
        backgroundSize: "24px 24px",
      }}
    >
      {/* Decorative blobs */}
      <div className="hidden lg:block fixed -bottom-24 -left-24 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="hidden lg:block fixed -top-24 -right-24 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      <main className="w-full max-w-110">
        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="bg-[#161c27] p-3 rounded-xl shadow-lg mb-4">
            <span className="material-symbols-outlined text-blue-400 text-3xl">
              architecture
            </span>
          </div>
          <h1
            className="font-extrabold text-2xl tracking-tight text-[#161c27]"
            style={{ fontFamily: "Manrope, sans-serif" }}
          >
            Job Application Tracker
          </h1>
          <p className="text-[#585e6c] text-sm font-medium mt-1">
            Track your professional journey
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-xl shadow-[0_8px_40px_rgba(22,28,39,0.06)] overflow-hidden">
          <div className="p-8 md:p-10">
            <h2
              className="font-bold text-xl text-[#161c27] mb-1"
              style={{ fontFamily: "Manrope, sans-serif" }}
            >
              Welcome Back
            </h2>
            <p className="text-[#424754] text-sm mb-8">
              Please enter your details to sign in.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-widest text-[#424754]">
                  {labels.email}
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#727785] text-xl">
                    mail
                  </span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={set("email")}
                    required
                    placeholder="you@example.com"
                    className="w-full bg-[#e3e8f9] border-0 rounded-xl py-3.5 pl-11 pr-4 text-[#161c27] placeholder:text-[#727785]/60 focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#0058be] transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold uppercase tracking-widest text-[#424754]">
                    {labels.password}
                  </label>
                </div>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#727785] text-xl">
                    lock
                  </span>
                  <input
                    type={showPw ? "text" : "password"}
                    value={form.password}
                    onChange={set("password")}
                    required
                    placeholder="••••••••"
                    className="w-full bg-[#e3e8f9] border-0 rounded-xl py-3.5 pl-11 pr-12 text-[#161c27] placeholder:text-[#727785]/60 focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#0058be] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#727785] hover:text-[#424754]"
                  >
                    <span className="material-symbols-outlined text-xl">
                      {showPw ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-6 bg-gradient-to-br from-[#0058be] to-[#2170e4] text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-50"
                style={{ fontFamily: "Manrope, sans-serif" }}
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </div>

          <div className="bg-[#f1f3ff]/50 py-6 px-10 text-center border-t border-[#dde2f3]">
            <p className="text-sm text-[#424754]">
              Don't have an account?
              <Link
                to="/register"
                className="font-bold text-[#0058be] hover:underline ml-1"
              >
                Register
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
