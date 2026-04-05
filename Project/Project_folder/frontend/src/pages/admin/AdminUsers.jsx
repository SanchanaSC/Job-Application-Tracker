import { useEffect, useState, useCallback } from "react";
import API from "../../api/axios";
import Navbar from "../../components/Navbar";
import toast from "react-hot-toast";

const roleBadge = {
  ADMIN: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  USER:  "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get("/api/users");
      setUsers(res.data.data || []);
    } catch {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleRoleToggle = async (user) => {
    const newRole = user.role === "ADMIN" ? "USER" : "ADMIN";
    try {
      await API.put(`/api/users/${user.id}/role?role=${newRole}`);
      toast.success(`${user.name} is now ${newRole}`);
      fetchUsers();
    } catch {
      toast.error("Failed to update role");
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/api/users/${id}`);
      toast.success("User deleted");
      setDeleteId(null);
      fetchUsers();
    } catch {
      toast.error("Failed to delete user");
    }
  };

  const filtered = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f9f9ff] dark:bg-slate-950">
      <Navbar />
      <main className="md:ml-64 pt-14 md:pt-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 pb-24 md:pb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-extrabold text-[#161c27] dark:text-white" style={{ fontFamily: "Manrope, sans-serif" }}>Manage Users</h1>
          <span className="text-sm text-[#585e6c] dark:text-slate-400">{users.length} total users</span>
        </div>

        <div className="mb-4">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full sm:w-80 bg-[#e3e8f9] dark:bg-slate-800 border-none rounded-xl px-4 py-2.5 text-sm text-[#161c27] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-700 focus:shadow-[0_0_0_2px_#0058be] transition-all"
          />
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="text-center py-20 text-[#727785]">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-[#727785]">
              <span className="material-symbols-outlined text-5xl mb-2 block">group</span>
              <p className="text-sm">No users found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#f1f3ff] dark:bg-slate-800 text-[#727785] text-xs uppercase">
                  <tr>
                    <th className="px-6 py-4 text-left font-bold tracking-widest">#</th>
                    <th className="px-6 py-4 text-left font-bold tracking-widest">Name</th>
                    <th className="px-6 py-4 text-left font-bold tracking-widest">Email</th>
                    <th className="px-6 py-4 text-left font-bold tracking-widest">Role</th>
                    <th className="px-6 py-4 text-right font-bold tracking-widest">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1f3ff] dark:divide-slate-800">
                  {filtered.map((user, idx) => (
                    <tr key={user.id} className="hover:bg-[#f1f3ff]/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4 text-[#727785]">{idx + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#d8e2ff] text-[#0058be] flex items-center justify-center font-bold text-sm">
                            {user.name?.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-bold text-[#161c27] dark:text-white">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[#585e6c] dark:text-slate-300">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          user.role === "ADMIN" ? "bg-[#8455ef] text-white" : "bg-[#e8eeff] text-[#0058be]"
                        }`}>{user.role}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handleRoleToggle(user)}
                            className="text-[#6b38d4] hover:text-[#8455ef] text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-[#e9ddff] transition-colors">
                            {user.role === "ADMIN" ? "→ USER" : "→ ADMIN"}
                          </button>
                          <button onClick={() => setDeleteId(user.id)}
                            className="text-[#ba1a1a] hover:text-red-700 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-[#ffdad6] transition-colors">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      </main>

      {deleteId && (
        <div className="fixed inset-0 bg-[#161c27]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl p-8 w-full max-w-sm text-center">
            <div className="w-14 h-14 bg-[#ffdad6] rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-[#ba1a1a] text-2xl">warning</span>
            </div>
            <h3 className="text-xl font-extrabold text-[#161c27] dark:text-white mb-2" style={{ fontFamily: "Manrope, sans-serif" }}>Delete User?</h3>
            <p className="text-sm text-[#585e6c] dark:text-slate-400 mb-6">This will permanently delete the user and all their applications.</p>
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
