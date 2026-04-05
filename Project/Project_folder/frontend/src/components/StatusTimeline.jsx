const STEPS = ["Applied", "Interview", "Selected"];

function getState(step, status) {
  if (status === "Rejected") return step === "Selected" ? "rejected-pending" : "done";
  const order = ["Applied", "Interview", "Selected"];
  const ci = order.indexOf(status), si = order.indexOf(step);
  return si < ci ? "done" : si === ci ? "active" : "pending";
}

const statusBadge = {
  Applied:   "bg-orange-100 text-orange-600",
  Interview: "bg-[#e9ddff] text-[#5516be]",
  Rejected:  "bg-red-100 text-[#ba1a1a]",
  Selected:  "bg-emerald-100 text-emerald-700",
};

export default function StatusTimeline({ job, onClose }) {
  const isRejected = job.status === "Rejected";

  return (
    <div className="fixed inset-0 bg-[#161c27]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-xl shadow-[0_24px_48px_-12px_rgba(22,28,39,0.15)] overflow-hidden flex flex-col">

        {/* Header */}
        <div className="px-8 py-6 flex justify-between items-center bg-[#f1f3ff] dark:bg-slate-800">
          <div>
            <h2 className="font-extrabold text-xl text-[#161c27] dark:text-white" style={{ fontFamily: "Manrope, sans-serif" }}>Application Status</h2>
            <p className="text-sm text-[#585e6c] dark:text-slate-400 font-medium">{job.jobRole} • {job.companyName}</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#dde2f3] dark:hover:bg-slate-700 transition-colors">
            <span className="material-symbols-outlined text-[#424754] dark:text-slate-300">close</span>
          </button>
        </div>

        <div className="px-8 py-8 space-y-8">
          {/* Rejected banner */}
          {isRejected && (
            <div className="bg-[#ffdad6]/40 p-5 rounded-xl flex items-start gap-4 border border-[#ba1a1a]/10">
              <div className="w-10 h-10 rounded-full bg-[#ba1a1a] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-white">heart_broken</span>
              </div>
              <div>
                <h4 className="font-bold text-[#93000a]" style={{ fontFamily: "Manrope, sans-serif" }}>Decision Received</h4>
                <p className="text-sm text-[#93000a]/80 leading-relaxed mt-1">
                  After careful consideration, the team has decided not to move forward with your application at this stage.
                </p>
              </div>
            </div>
          )}

          {/* Progress steps */}
          <div className="relative">
            {/* Horizontal connector */}
            <div className="hidden md:block absolute top-6 left-8 right-8 h-0.5 bg-[#dde2f3] dark:bg-slate-700" />

            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-4">
              {STEPS.map((step) => {
                const state = getState(step, job.status);
                const isDone   = state === "done";
                const isActive = state === "active";
                const isRejStep = state === "rejected-pending";

                return (
                  <div key={step} className="flex md:flex-col items-center md:text-center gap-4 md:gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ring-4 transition-all ${
                      isRejStep ? "bg-[#dde2f3] dark:bg-slate-700 ring-[#ba1a1a]/20" :
                      isDone || isActive ? "bg-[#0058be] ring-[#0058be]/10" :
                      "bg-[#dde2f3] dark:bg-slate-700 ring-transparent"
                    }`}>
                      {isRejStep
                        ? <span className="material-symbols-outlined text-[#ba1a1a]">block</span>
                        : isDone || isActive
                          ? <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                          : <span className="text-[#727785] font-bold text-sm">{step.charAt(0)}</span>
                      }
                    </div>
                    <div>
                      <span className={`block text-xs font-bold tracking-widest uppercase ${
                        isRejStep ? "text-[#ba1a1a]" : isDone || isActive ? "text-[#0058be]" : "text-[#727785]"
                      }`}>{isRejStep ? "Rejected" : step}</span>
                      {step === "Applied" && job.appliedDate && (
                        <span className="block text-[10px] text-[#585e6c] dark:text-slate-400 font-medium">{job.appliedDate}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#f1f3ff] dark:bg-slate-800 p-4 rounded-xl">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#585e6c] mb-1 block">Current Status</span>
              <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${statusBadge[job.status] || ""}`}>
                {job.status}
              </span>
            </div>
            {job.createdAt && (
              <div className="bg-[#f1f3ff] dark:bg-slate-800 p-4 rounded-xl">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#585e6c] mb-1 block">Added On</span>
                <p className="font-bold text-sm text-[#161c27] dark:text-white" style={{ fontFamily: "Manrope, sans-serif" }}>
                  {new Date(job.createdAt).toLocaleDateString()}
                </p>
              </div>
            )}
            {job.notes && (
              <div className="col-span-2 bg-[#f1f3ff] dark:bg-slate-800 p-4 rounded-xl">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#585e6c] mb-1 block">Notes</span>
                <p className="text-sm text-[#424754] dark:text-slate-300">{job.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-[#f1f3ff] dark:bg-slate-800 border-t border-[#c2c6d6]/10 flex justify-end gap-3">
          <button onClick={onClose}
            className="px-8 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-br from-[#0058be] to-[#2170e4] shadow-md shadow-blue-500/20 hover:opacity-90 active:scale-95 transition-all"
            style={{ fontFamily: "Manrope, sans-serif" }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
