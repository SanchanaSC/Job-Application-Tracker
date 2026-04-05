import { useState, useEffect } from "react";
import API from "../api/axios";
import toast from "react-hot-toast";

const STATUSES = ["Applied", "Interview", "Rejected", "Selected"];
const empty = { companyName: "", jobRole: "", status: "Applied", appliedDate: "", notes: "" };

export default function ApplicationModal({ job, onClose, onSaved }) {
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setForm(job ? {
      companyName: job.companyName || "", jobRole: job.jobRole || "",
      status: job.status || "Applied", appliedDate: job.appliedDate || "", notes: job.notes || "",
    } : empty);
  }, [job]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.companyName.trim() || !form.jobRole.trim()) { toast.error("Company and Role are required"); return; }
    setLoading(true);
    try {
      if (job) { await API.put(`/api/jobs/${job.id}`, form); toast.success("Application updated!"); }
      else      { await API.post("/api/jobs", form);          toast.success("Application added!"); }
      onSaved(); onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save application");
    } finally { setLoading(false); }
  };

  const inputCls = "w-full bg-[#e3e8f9] dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-[#161c27] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-700 focus:border-b-2 focus:border-[#0058be] transition-all text-sm";

  return (
    <div className="fixed inset-0 bg-[#161c27]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-xl shadow-[0_24px_48px_-12px_rgba(22,28,39,0.15)] overflow-hidden flex flex-col">

        {/* Header */}
        <div className="px-8 py-6 bg-[#f1f3ff] dark:bg-slate-800 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#161c27] dark:text-white" style={{ fontFamily: "Manrope, sans-serif" }}>
              {job ? "Edit Application" : "New Application"}
            </h2>
            <p className="text-[#424754] dark:text-slate-400 text-sm mt-1">
              {job ? "Refine your journey to the next big role." : "Track your next career opportunity."}
            </p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#dde2f3] dark:hover:bg-slate-700 transition-colors">
            <span className="material-symbols-outlined text-[#424754] dark:text-slate-300">close</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[#424754] dark:text-slate-400">Company Name</label>
              <input value={form.companyName} onChange={set("companyName")} placeholder="e.g. Google" className={inputCls} />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[#424754] dark:text-slate-400">Position / Role</label>
              <input value={form.jobRole} onChange={set("jobRole")} placeholder="e.g. Software Engineer" className={inputCls} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[#424754] dark:text-slate-400">Status</label>
              <div className="relative">
                <select value={form.status} onChange={set("status")} className={`${inputCls} appearance-none pr-10`}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#424754]">expand_more</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[#424754] dark:text-slate-400">Application Date</label>
              <input type="date" value={form.appliedDate} onChange={set("appliedDate")} className={inputCls} />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase tracking-widest text-[#424754] dark:text-slate-400">Strategic Notes</label>
            <textarea value={form.notes} onChange={set("notes")} rows={4} placeholder="Key connections, interview takeaways, next steps..."
              className={`${inputCls} resize-none`} />
          </div>
        </form>

        {/* Footer */}
        <div className="px-8 py-6 bg-[#f1f3ff] dark:bg-slate-800 flex flex-col md:flex-row justify-end items-center gap-3">
          <button type="button" onClick={onClose}
            className="w-full md:w-auto px-6 py-3 rounded-xl font-bold text-[#585e6c] dark:text-slate-300 hover:bg-[#dde2f3] dark:hover:bg-slate-700 transition-all active:scale-95 text-sm">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={loading}
            className="w-full md:w-auto px-10 py-3 rounded-xl font-bold text-white bg-gradient-to-br from-[#0058be] to-[#2170e4] shadow-lg shadow-blue-500/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 text-sm"
            style={{ fontFamily: "Manrope, sans-serif" }}>
            {loading ? "Saving..." : job ? "Save Application" : "Add Application"}
          </button>
        </div>
      </div>
    </div>
  );
}
