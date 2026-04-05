import { useEffect, useState } from "react";
import API from "../../api/axios";
import Navbar from "../../components/Navbar";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { Link } from "react-router-dom";

const STAT_CARDS = [
  { key: "total",     label: "Total",     icon: "apps",         bg: "bg-blue-50",   color: "text-blue-600" },
  { key: "applied",   label: "Applied",   icon: "send",         bg: "bg-amber-50",  color: "text-amber-500" },
  { key: "interview", label: "Interviews",icon: "forum",        bg: "bg-[#e9ddff]", color: "text-[#6b38d4]" },
  { key: "rejected",  label: "Rejected",  icon: "cancel",       bg: "bg-red-50",    color: "text-red-600" },
  { key: "selected",  label: "Selected",  icon: "check_circle", bg: "bg-emerald-50",color: "text-emerald-600" },
];

const PIE_COLORS = ["#f59e0b", "#8b5cf6", "#ba1a1a", "#10b981"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const STATUS_COLORS = {
  Applied:   "#f59e0b",
  Interview: "#8b5cf6",
  Rejected:  "#ba1a1a",
  Selected:  "#10b981",
};

function buildMonthlyData(jobs) {
  // initialise all 12 months with 0 for each status
  const data = MONTHS.map((name) => ({
    name,
    Applied: 0,
    Interview: 0,
    Rejected: 0,
    Selected: 0,
  }));

  jobs.forEach((j) => {
    // use appliedDate (user-set date) — fall back to createdAt if missing
    const raw = j.appliedDate || j.createdAt;
    if (!raw) return;
    const month = new Date(raw).getMonth(); // 0-11
    if (month < 0 || month > 11) return;
    const status = j.status;
    if (data[month][status] !== undefined) {
      data[month][status]++;
    }
  });

  return data;
}

const statusBadge = {
  Applied:   "bg-amber-100 text-amber-700 border border-amber-200",
  Interview: "bg-violet-100 text-violet-700 border border-violet-200",
  Rejected:  "bg-red-100 text-red-700 border border-red-200",
  Selected:  "bg-emerald-100 text-emerald-700 border border-emerald-200",
};

export default function Dashboard() {
  const [stats, setStats]     = useState({ total: 0, applied: 0, interview: 0, rejected: 0, selected: 0 });
  const [recent, setRecent]   = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([API.get("/api/dashboard/stats"), API.get("/api/jobs")])
      .then(([s, j]) => {
        const jobs = j.data.data || [];
        setStats(s.data.data);
        setRecent(jobs.slice(0, 5));
        setAllJobs(jobs);
      }).finally(() => setLoading(false));
  }, []);

  const pieData = [
    { name: "Applied",   value: stats.applied },
    { name: "Interview", value: stats.interview },
    { name: "Rejected",  value: stats.rejected },
    { name: "Selected",  value: stats.selected },
  ].filter(d => d.value > 0);

  return (
    <div className="min-h-screen bg-[#f9f9ff] dark:bg-slate-950">
      <Navbar />
      <main className="md:ml-64 pt-14 md:pt-16">
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 pb-24 md:pb-8">

          {loading ? (
            <div className="text-center py-20 text-[#727785]">Loading...</div>
          ) : (
            <>
              {/* Stats */}
              <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {STAT_CARDS.map(({ key, label, icon, bg, color }) => (
                  <div key={key} className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm flex flex-col gap-2">
                    <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center ${color}`}>
                      <span className="material-symbols-outlined">{icon}</span>
                    </div>
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">{label}</span>
                    <span className="text-3xl font-extrabold text-[#161c27] dark:text-white" style={{ fontFamily: "Manrope, sans-serif" }}>{stats[key]}</span>
                  </div>
                ))}
              </section>

              {/* Charts */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Bar chart */}
                <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm">
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <h2 className="text-lg font-bold text-[#161c27] dark:text-white" style={{ fontFamily: "Manrope, sans-serif" }}>Applications Trend</h2>
                      <p className="text-slate-400 text-sm mb-4">Monthly performance overview by status</p>
                    </div>
                    {/* Legend */}
                    <div className="hidden sm:flex flex-wrap gap-3 text-xs">
                      {Object.entries(STATUS_COLORS).map(([status, color]) => (
                        <div key={status} className="flex items-center gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color }} />
                          <span className="text-[#585e6c] dark:text-slate-400 font-medium">{status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {allJobs.length > 0 ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={buildMonthlyData(allJobs)} margin={{ top: 5, right: 10, left: -20, bottom: 5 }} barCategoryGap="30%" barGap={2}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f3ff" />
                        <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#727785" }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#727785" }} />
                        <Tooltip
                          contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", fontSize: "12px" }}
                        />
                        <Bar dataKey="Applied"   fill={STATUS_COLORS.Applied}   radius={[3, 3, 0, 0]} />
                        <Bar dataKey="Interview" fill={STATUS_COLORS.Interview} radius={[3, 3, 0, 0]} />
                        <Bar dataKey="Rejected"  fill={STATUS_COLORS.Rejected}  radius={[3, 3, 0, 0]} />
                        <Bar dataKey="Selected"  fill={STATUS_COLORS.Selected}  radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-52 flex items-center justify-center text-slate-400 text-sm">No data yet</div>
                  )}
                </div>

                {/* Pie chart */}
                <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm flex flex-col">
                  <h2 className="text-lg font-bold text-[#161c27] dark:text-white mb-1" style={{ fontFamily: "Manrope, sans-serif" }}>Status Distribution</h2>
                  <p className="text-slate-400 text-sm mb-4">Pipeline breakdown</p>
                  {pieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" outerRadius={70} dataKey="value">
                          {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                        <Legend iconType="circle" iconSize={8} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">No data yet</div>
                  )}
                </div>
              </section>

              {/* Recent Applications */}
              <section className="bg-white dark:bg-slate-900 rounded-xl shadow-sm overflow-hidden">
                <div className="p-6 flex justify-between items-center">
                  <div>
                    <h2 className="text-lg font-bold text-[#161c27] dark:text-white" style={{ fontFamily: "Manrope, sans-serif" }}>Recent Applications</h2>
                    <p className="text-slate-400 text-sm">Last updated activity</p>
                  </div>
                  <Link to="/applications"
                    className="bg-[#0058be] text-white px-5 py-2 rounded-lg font-bold text-sm shadow-lg shadow-blue-500/20 hover:opacity-90 transition-all flex items-center gap-2"
                    style={{ fontFamily: "Manrope, sans-serif" }}>
                    <span className="material-symbols-outlined text-sm">add</span>
                    New Entry
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-[#f1f3ff] dark:bg-slate-800">
                      <tr>
                        {["Company & Position", "Date Applied", "Status", ""].map(h => (
                          <th key={h} className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                      {recent.length === 0 ? (
                        <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400 text-sm">No applications yet</td></tr>
                      ) : recent.map((job) => (
                        <tr key={job.id} className="hover:bg-[#f1f3ff]/50 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-lg bg-[#f9f9ff] dark:bg-slate-800 flex items-center justify-center text-[#0058be] ring-1 ring-slate-100">
                                <span className="material-symbols-outlined text-sm">domain</span>
                              </div>
                              <div>
                                <p className="font-bold text-[#161c27] dark:text-white text-sm">{job.companyName}</p>
                                <p className="text-slate-400 text-xs">{job.jobRole}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-5 text-sm font-medium text-slate-600 dark:text-slate-300">{job.appliedDate || "—"}</td>
                          <td className="px-6 py-5">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusBadge[job.status] || ""}`}>
                              {job.status}
                            </span>
                          </td>
                          <td className="px-6 py-5 text-right">
                            <button className="text-slate-300 hover:text-[#0058be] transition-colors">
                              <span className="material-symbols-outlined">more_vert</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="p-5 bg-[#f1f3ff] dark:bg-slate-800 flex justify-center">
                  <Link to="/applications" className="text-[#0058be] font-bold text-xs uppercase tracking-widest flex items-center gap-2 hover:gap-3 transition-all">
                    View All Applications
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </Link>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
