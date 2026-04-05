import { useEffect, useState } from "react";
import API from "../../api/axios";
import Navbar from "../../components/Navbar";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const STAT_CARDS = [
  { key: "total",     label: "Total Jobs",  color: "bg-blue-500",   icon: "📋" },
  { key: "applied",   label: "Applied",     color: "bg-yellow-500", icon: "📤" },
  { key: "interview", label: "Interview",   color: "bg-purple-500", icon: "🎯" },
  { key: "rejected",  label: "Rejected",    color: "bg-red-500",    icon: "❌" },
  { key: "selected",  label: "Selected",    color: "bg-green-500",  icon: "✅" },
];

const CHART_COLORS = ["#EAB308", "#A855F7", "#EF4444", "#22C55E"];

const statusBadge = {
  Applied:   "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  Interview: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  Rejected:  "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  Selected:  "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState({ total: 0, applied: 0, interview: 0, rejected: 0, selected: 0 });
  const [recentJobs, setRecentJobs] = useState([]);
  const [userCount, setUserCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get("/api/dashboard/admin-stats"),
      API.get("/api/jobs/admin/all"),
      API.get("/api/users"),
    ]).then(([statsRes, jobsRes, usersRes]) => {
      setStats(statsRes.data.data);
      setRecentJobs((jobsRes.data.data || []).slice(0, 6));
      setUserCount((usersRes.data.data || []).length);
    }).finally(() => setLoading(false));
  }, []);

  const chartData = [
    { name: "Applied",   value: stats.applied },
    { name: "Interview", value: stats.interview },
    { name: "Rejected",  value: stats.rejected },
    { name: "Selected",  value: stats.selected },
  ].filter((d) => d.value > 0);

  return (
    <div className="min-h-screen bg-[#f9f9ff] dark:bg-slate-950">
      <Navbar />
      <main className="md:ml-64 pt-14 md:pt-16">
      <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-10 pb-24 md:pb-10">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-extrabold text-[#161c27] dark:text-white" style={{ fontFamily: "Manrope, sans-serif" }}>Admin Overview</h1>
          <span className="bg-[#8455ef] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">ADMIN</span>
        </div>

        {loading ? (
          <div className="text-center py-20 text-[#727785]">Loading...</div>
        ) : (
          <>
            {/* Stats */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: "Total Users",  value: userCount,       icon: "groups",       border: "border-[#0058be]",  bg: "bg-[#d8e2ff]",  color: "text-[#0058be]" },
                { label: "Total Jobs",   value: stats.total,     icon: "description",  border: "border-[#2170e4]",  bg: "bg-[#dde2f3]",  color: "text-[#2170e4]" },
                { label: "Selected",     value: stats.selected,  icon: "celebration",  border: "border-[#8455ef]",  bg: "bg-[#e9ddff]",  color: "text-[#8455ef]" },
                { label: "Rejected",     value: stats.rejected,  icon: "cancel",       border: "border-[#ba1a1a]",  bg: "bg-[#ffdad6]",  color: "text-[#ba1a1a]" },
              ].map(({ label, value, icon, border, bg, color }) => (
                <div key={label} className={`bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border-l-4 ${border}`}>
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">{label}</span>
                    <span className={`material-symbols-outlined ${color} ${bg} p-2 rounded-lg`}>{icon}</span>
                  </div>
                  <p className="text-3xl font-extrabold text-[#161c27] dark:text-white" style={{ fontFamily: "Manrope, sans-serif" }}>{value}</p>
                </div>
              ))}
            </section>

            {/* Charts */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-bold text-[#161c27] dark:text-white mb-1" style={{ fontFamily: "Manrope, sans-serif" }}>Platform Breakdown</h2>
                <p className="text-slate-400 text-sm mb-4">Status distribution across all users</p>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie data={chartData} cx="50%" cy="50%" outerRadius={80} dataKey="value">
                        {chartData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend iconType="circle" iconSize={8} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-60 flex items-center justify-center text-slate-400 text-sm">No data yet</div>
                )}
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-bold text-[#161c27] dark:text-white mb-1" style={{ fontFamily: "Manrope, sans-serif" }}>Recent Applications</h2>
                <p className="text-slate-400 text-sm mb-4">Latest activity across platform</p>
                {recentJobs.length === 0 ? (
                  <div className="text-slate-400 text-sm text-center py-10">No applications yet</div>
                ) : (
                  <div className="space-y-3">
                    {recentJobs.map((job) => (
                      <div key={job.id} className="flex items-center justify-between py-2 border-b border-slate-50 dark:border-slate-800 last:border-0">
                        <div>
                          <p className="text-sm font-bold text-[#161c27] dark:text-white">{job.companyName}</p>
                          <p className="text-xs text-slate-400">{job.jobRole}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full font-bold uppercase tracking-wider ${
                          job.status === "Selected" ? "bg-emerald-100 text-emerald-700" :
                          job.status === "Rejected" ? "bg-red-100 text-red-700" :
                          job.status === "Interview" ? "bg-[#e9ddff] text-[#5516be]" :
                          "bg-orange-100 text-orange-600"
                        }`}>{job.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </div>
      </main>
    </div>
  );
}
