import { useEffect, useState, useCallback } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import ApplicationModal from "../components/ApplicationModal";
import StatusTimeline from "../components/StatusTimeline";
import toast from "react-hot-toast";

const STATUSES = ["All", "Applied", "Interview", "Rejected", "Selected"];
const PAGE_SIZE = 8;

const statusBadge = {
  Applied:   "bg-orange-100 text-orange-600",
  Interview: "bg-[#e9ddff] text-[#5516be]",
  Rejected:  "bg-red-100 text-red-600",
  Selected:  "bg-emerald-100 text-emerald-600",
};

export default function Applications() {
  const [jobs, setJobs]                 = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage]                 = useState(1);
  const [modalOpen, setModalOpen]       = useState(false);
  const [editJob, setEditJob]           = useState(null);
  const [deleteId, setDeleteId]         = useState(null);
  const [timelineJob, setTimelineJob]   = useState(null);
  const [filterOpen, setFilterOpen]     = useState(false);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get("/api/jobs");
      setJobs(res.data.data || []);
    } catch { toast.error("Failed to load applications"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const filtered = jobs.filter((j) =>
    (j.companyName?.toLowerCase().includes(search.toLowerCase()) || j.jobRole?.toLowerCase().includes(search.toLowerCase())) &&
    (statusFilter === "All" || j.status === statusFilter)
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleDelete = async (id) => {
    try {
      await API.delete(`/api/jobs/${id}`);
      toast.success("Application deleted");
      setDeleteId(null);
      fetchJobs();
    } catch { toast.error("Failed to delete"); }
  };

  return (
    <div className="min-h-screen bg-[#f9f9ff] dark:bg-slate-950">
      <Navbar />
      <main className="md:ml-64 pt-14 md:pt-16">
        <div className="p-4 md:p-10 max-w-7xl mx-auto pb-24 md:pb-10">

          {/* Header */}
          <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl font-extrabold text-[#161c27] dark:text-white tracking-tight mb-1" style={{ fontFamily: "Manrope, sans-serif" }}>Applications</h1>
              <p className="text-[#585e6c] dark:text-slate-400">Managing {jobs.length} career opportunities</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 items-center w-full md:w-auto">
              {/* Search */}
              <div className="relative w-full sm:w-80 group">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#727785] group-focus-within:text-[#0058be] transition-colors">search</span>
                <input
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Search companies or roles..."
                  className="w-full bg-[#e3e8f9] dark:bg-slate-800 border-none rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:bg-white dark:focus:bg-slate-700 focus:shadow-[0_0_0_2px_#0058be] transition-all text-sm text-[#161c27] dark:text-white"
                />
              </div>
              {/* Filter */}
              <div className="relative">
                <button onClick={() => setFilterOpen(v => !v)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 bg-[#e3e8f9] dark:bg-slate-800 rounded-xl text-[#424754] dark:text-slate-300 font-medium hover:bg-[#dde2f3] transition-colors text-sm">
                  <span className="material-symbols-outlined text-xl">filter_list</span>
                  {statusFilter === "All" ? "Filter" : statusFilter}
                  <span className="material-symbols-outlined text-sm">keyboard_arrow_down</span>
                </button>
                {filterOpen && (
                  <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-[#c2c6d6]/20 z-10 overflow-hidden">
                    {STATUSES.map(s => (
                      <button key={s} onClick={() => { setStatusFilter(s); setPage(1); setFilterOpen(false); }}
                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${statusFilter === s ? "bg-[#e8eeff] text-[#0058be] font-bold" : "text-[#424754] dark:text-slate-300 hover:bg-[#f1f3ff] dark:hover:bg-slate-700"}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {/* Add */}
              <button onClick={() => { setEditJob(null); setModalOpen(true); }}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-br from-[#0058be] to-[#2170e4] text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 hover:opacity-90 active:scale-95 transition-all text-sm"
                style={{ fontFamily: "Manrope, sans-serif" }}>
                <span className="material-symbols-outlined">add</span>
                New Application
              </button>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-hidden bg-white dark:bg-slate-900 rounded-xl shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f1f3ff] dark:bg-slate-800">
                  {["Company", "Role", "Status", "Date", "Actions"].map((h, i) => (
                    <th key={h} className={`px-8 py-5 text-xs font-bold tracking-widest uppercase text-[#727785] ${i === 4 ? "text-right" : ""}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} className="px-8 py-20 text-center text-slate-400">Loading...</td></tr>
                ) : paginated.length === 0 ? (
                  <tr><td colSpan={5} className="px-8 py-20 text-center text-slate-400">
                    <div className="text-4xl mb-2">📭</div>
                    <p className="text-sm">No applications found</p>
                  </td></tr>
                ) : paginated.map((job) => (
                  <tr key={job.id} className="group hover:bg-[#f1f3ff]/50 dark:hover:bg-slate-800/50 transition-colors border-t border-slate-50 dark:border-slate-800">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-[#e8eeff] dark:bg-slate-800 flex items-center justify-center text-[#0058be]">
                          <span className="material-symbols-outlined text-sm">domain</span>
                        </div>
                        <span className="font-bold text-[#161c27] dark:text-white" style={{ fontFamily: "Manrope, sans-serif" }}>{job.companyName}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 font-medium text-[#585e6c] dark:text-slate-300 text-sm">{job.jobRole}</td>
                    <td className="px-8 py-6">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${statusBadge[job.status] || ""}`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-sm text-[#727785] dark:text-slate-400">{job.appliedDate || "—"}</td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setTimelineJob(job)} title="View Timeline"
                          className="p-2 text-[#727785] hover:text-[#0058be] transition-colors">
                          <span className="material-symbols-outlined">timeline</span>
                        </button>
                        <button onClick={() => { setEditJob(job); setModalOpen(true); }} title="Edit"
                          className="p-2 text-[#727785] hover:text-[#0058be] transition-colors">
                          <span className="material-symbols-outlined">edit</span>
                        </button>
                        <button onClick={() => setDeleteId(job.id)} title="Delete"
                          className="p-2 text-[#727785] hover:text-[#ba1a1a] transition-colors">
                          <span className="material-symbols-outlined">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-4">
            {loading ? <div className="text-center py-10 text-slate-400">Loading...</div>
              : paginated.length === 0 ? <div className="text-center py-10 text-slate-400">No applications found</div>
              : paginated.map((job) => (
                <div key={job.id} className="bg-white dark:bg-slate-900 p-5 rounded-xl shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#e8eeff] flex items-center justify-center text-[#0058be]">
                        <span className="material-symbols-outlined text-sm">domain</span>
                      </div>
                      <div>
                        <h3 className="font-bold text-[#161c27] dark:text-white" style={{ fontFamily: "Manrope, sans-serif" }}>{job.companyName}</h3>
                        <p className="text-sm text-[#585e6c] dark:text-slate-400">{job.jobRole}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusBadge[job.status] || ""}`}>
                      {job.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs text-[#727785]">{job.appliedDate || "—"}</span>
                    <div className="flex gap-1">
                      {[
                        { icon: "timeline", action: () => setTimelineJob(job) },
                        { icon: "edit",     action: () => { setEditJob(job); setModalOpen(true); } },
                        { icon: "delete",   action: () => setDeleteId(job.id) },
                      ].map(({ icon, action }) => (
                        <button key={icon} onClick={action} className="p-2 text-[#727785] hover:text-[#0058be]">
                          <span className="material-symbols-outlined text-lg">{icon}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-between">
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
                    className={`px-4 py-2 rounded-lg font-bold text-sm transition-colors ${p === page ? "bg-[#0058be] text-white" : "bg-[#e3e8f9] dark:bg-slate-800 text-[#424754] dark:text-slate-300 hover:bg-[#dde2f3]"}`}>
                    {p}
                  </button>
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

      {modalOpen && <ApplicationModal job={editJob} onClose={() => setModalOpen(false)} onSaved={fetchJobs} />}
      {timelineJob && <StatusTimeline job={timelineJob} onClose={() => setTimelineJob(null)} />}

      {deleteId && (
        <div className="fixed inset-0 bg-[#161c27]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl p-8 w-full max-w-sm text-center">
            <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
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
