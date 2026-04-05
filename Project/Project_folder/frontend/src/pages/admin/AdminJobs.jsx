import { useEffect, useState, useCallback } from "react";
import API from "../../api/axios";
import Navbar from "../../components/Navbar";
import toast from "react-hot-toast";

const STATUSES = ["All", "Applied", "Interview", "Rejected", "Selected"];
const PAGE_SIZE = 10;

const statusBadge = {
  Applied:   "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  Interview: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  Rejected:  "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  Selected:  "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get("/api/jobs/admin/all");
      setJobs(res.data.data || []);
    } catch {
      toast.error("Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const filtered = jobs.filter((j) => {
    const matchSearch =
      j.companyName?.toLowerCase().includes(search.toLowerCase()) ||
      j.jobRole?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || j.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleDelete = async (id) => {
    try {
      await API.delete(`/api/jobs/${id}`);
      toast.success("Job deleted");
      setDeleteId(null);
      fetchJobs();
    } catch {
      toast.error("Failed to delete job");
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9ff] dark:bg-slate-950">
      <Navbar />
      <main className="md:ml-64 pt-14 md:pt-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 pb-24 md:pb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-extrabold text-[#161c27] dark:text-white" style={{ fontFamily: "Manrope, sans-serif" }}>All Applications</h1>
          <span className="text-sm text-[#585e6c] dark:text-slate-400">{jobs.length} total</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by company or role..."
            className="flex-1 bg-[#e3e8f9] dark:bg-slate-800 border-none rounded-xl px-4 py-2.5 text-sm text-[#161c27] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-700 focus:shadow-[0_0_0_2px_#0058be] transition-all"
          />
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="bg-[#e3e8f9] dark:bg-slate-800 border-none rounded-xl px-4 py-2.5 text-sm text-[#161c27] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-700 focus:shadow-[0_0_0_2px_#0058be] transition-all"
          >
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="text-center py-20 text-[#727785]">Loading...</div>
          ) : paginated.length === 0 ? (
            <div className="text-center py-20 text-[#727785]">
              <span className="material-symbols-outlined text-5xl mb-2 block">inbox</span>
              <p className="text-sm">No applications found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#f1f3ff] dark:bg-slate-800 text-[#727785] text-xs uppercase">
                  <tr>
                    <th className="px-6 py-4 text-left font-bold tracking-widest">#</th>
                    <th className="px-6 py-4 text-left font-bold tracking-widest">Company</th>
                    <th className="px-6 py-4 text-left font-bold tracking-widest">Role</th>
                    <th className="px-6 py-4 text-left font-bold tracking-widest">Status</th>
                    <th className="px-6 py-4 text-left font-bold tracking-widest">Date</th>
                    <th className="px-6 py-4 text-left font-bold tracking-widest">User ID</th>
                    <th className="px-6 py-4 text-right font-bold tracking-widest">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1f3ff] dark:divide-slate-800">
                  {paginated.map((job, idx) => (
                    <tr key={job.id} className="hover:bg-[#f1f3ff]/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4 text-[#727785]">{(page - 1) * PAGE_SIZE + idx + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-[#e8eeff] flex items-center justify-center text-[#0058be]">
                            <span className="material-symbols-outlined text-sm">domain</span>
                          </div>
                          <span className="font-bold text-[#161c27] dark:text-white">{job.companyName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[#585e6c] dark:text-slate-300">{job.jobRole}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          job.status === "Selected"  ? "bg-emerald-100 text-emerald-700" :
                          job.status === "Rejected"  ? "bg-red-100 text-[#ba1a1a]" :
                          job.status === "Interview" ? "bg-[#e9ddff] text-[#5516be]" :
                          "bg-orange-100 text-orange-600"
                        }`}>{job.status}</span>
                      </td>
                      <td className="px-6 py-4 text-[#727785] dark:text-slate-400">{job.appliedDate || "—"}</td>
                      <td className="px-6 py-4 text-[#727785] dark:text-slate-400">#{job.userId}</td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => setDeleteId(job.id)}
                          className="text-[#ba1a1a] hover:text-red-700 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-[#ffdad6] transition-colors">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-[#585e6c] dark:text-slate-400">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-2 bg-[#e3e8f9] dark:bg-slate-800 rounded-lg text-[#727785] disabled:opacity-40 hover:bg-[#dde2f3] transition-colors">
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`px-4 py-2 rounded-lg font-bold text-sm transition-colors ${
                    p === page ? "bg-[#0058be] text-white" : "bg-[#e3e8f9] dark:bg-slate-800 text-[#424754] dark:text-slate-300 hover:bg-[#dde2f3]"
                  }`}>{p}</button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="p-2 bg-[#e3e8f9] dark:bg-slate-800 rounded-lg text-[#424754] dark:text-slate-300 disabled:opacity-40 hover:bg-[#dde2f3] transition-colors">
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          </div>
        )}
      </div>
      </main>

      {deleteId && (
        <div className="fixed inset-0 bg-[#161c27]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl p-8 w-full max-w-sm text-center">
            <div className="w-14 h-14 bg-[#ffdad6] rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-[#ba1a1a] text-2xl">delete</span>
            </div>
            <h3 className="text-xl font-extrabold text-[#161c27] dark:text-white mb-2" style={{ fontFamily: "Manrope, sans-serif" }}>Delete Application?</h3>
            <p className="text-sm text-[#585e6c] dark:text-slate-400 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)}
                className="flex-1 py-3 rounded-xl font-bold text-[#585e6c] hover:bg-[#f1f3ff] transition-colors text-sm">Cancel</button>
              <button onClick={() => handleDelete(deleteId)}
                className="flex-1 py-3 rounded-xl font-bold text-white bg-gradient-to-br from-[#ba1a1a] to-red-600 shadow-md hover:opacity-90 active:scale-95 transition-all text-sm">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
