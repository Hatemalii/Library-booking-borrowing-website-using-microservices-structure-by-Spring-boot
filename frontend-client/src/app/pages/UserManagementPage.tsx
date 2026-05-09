import { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { Users, ShieldCheck, Ban, CheckCircle, Loader2 } from "lucide-react";
import { apiClient } from "../../api/client";

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  active: boolean;
}

export function UserManagementPage() {
  const { currentUser } = useApp();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [blockingId, setBlockingId] = useState<number | null>(null);

  useEffect(() => {
    if (currentUser?.role === "ADMIN") {
      fetchUsers();
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  const fetchUsers = async () => {
    try {
      const res = await apiClient.get("/auth/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setLoading(false);
    }
  };

  const blockUser = async (userId: number) => {
    setBlockingId(userId);
    try {
      await apiClient.patch(`/auth/users/${userId}/block`);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, active: false } : u));
    } catch (err) {
      console.error("Failed to block user", err);
    } finally {
      setBlockingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#fdf5e6" }}>
        <Loader2 className="w-8 h-8 animate-spin text-[#4a2c17]" />
      </div>
    );
  }

  if (!currentUser || currentUser.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#fdf5e6" }}>
        <div className="text-center">
          <ShieldCheck className="w-12 h-12 mx-auto mb-4 text-[#7a6a50]" />
          <p style={{ fontFamily: "var(--font-serif)", color: "#4a2c17" }}>Access Restricted</p>
          <p className="text-sm text-[#7a6a50] mt-2">Only Admins can access user management.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12" style={{ background: "#fdf5e6", fontFamily: "var(--font-sans)" }}>
      {/* Page Header */}
      <div
        className="border-b py-10 px-6 mb-8"
        style={{
          background: "linear-gradient(135deg, #3d2209 0%, #4a2c17 100%)",
          borderColor: "rgba(238,198,125,0.2)",
        }}
      >
        <div className="h-px w-full mb-6" style={{ background: "linear-gradient(90deg, transparent, #eec67d 20%, #febe48 50%, #eec67d 80%, transparent)" }} />
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "rgba(254,190,72,0.15)", border: "1px solid rgba(254,190,72,0.3)" }}>
            <Users className="w-6 h-6 text-[#febe48]" />
          </div>
          <div>
            <p className="text-[#eec67d]/60 text-xs uppercase tracking-[0.2em]">Admin Access</p>
            <h1 className="text-white" style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(22px,4vw,32px)", fontWeight: 600 }}>
              User Management
            </h1>
          </div>
        </div>
      </div>


      <div className="max-w-7xl mx-auto px-6 mb-8">
        <div className="p-6 rounded-xl border bg-white" style={{ borderColor: "rgba(110,80,40,0.15)", boxShadow: "0 4px 20px rgba(74,44,23,0.05)" }}>
          <h2 className="text-lg font-medium mb-4 text-[#4a2c17]" style={{ fontFamily: "var(--font-serif)" }}>Add Librarian Account</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const target = e.target as typeof e.target & {
                firstName: { value: string };
                lastName: { value: string };
                email: { value: string };
                password: { value: string };
              };
              setLoading(true);
              try {
                await apiClient.post("/auth/users/librarian", {
                  firstName: target.firstName.value,
                  lastName: target.lastName.value,
                  email: target.email.value,
                  password: target.password.value,
                });
                fetchUsers();
                (e.target as HTMLFormElement).reset();
              } catch (err) {
                console.error("Failed to create librarian", err);
              } finally {
                setLoading(false);
              }
            }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 items-end"
          >
            <div>
              <label className="block text-xs text-[#7a6a50] mb-1">First Name</label>
              <input name="firstName" required className="w-full px-3 py-2 text-sm border rounded-lg outline-none" placeholder="Jane" />
            </div>
            <div>
              <label className="block text-xs text-[#7a6a50] mb-1">Last Name</label>
              <input name="lastName" required className="w-full px-3 py-2 text-sm border rounded-lg outline-none" placeholder="Doe" />
            </div>
            <div>
              <label className="block text-xs text-[#7a6a50] mb-1">Email</label>
              <input name="email" type="email" required className="w-full px-3 py-2 text-sm border rounded-lg outline-none" placeholder="jane@arcadia.com" />
            </div>
            <div>
              <label className="block text-xs text-[#7a6a50] mb-1">Password</label>
              <input name="password" type="password" required className="w-full px-3 py-2 text-sm border rounded-lg outline-none" placeholder="Min 8 characters" minLength={8} />
            </div>
            <div>
              <button type="submit" className="w-full py-2 bg-[#6aa193] text-white text-sm font-medium rounded-lg hover:bg-[#4d7d70] transition-colors">
                Create Account
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="rounded-xl border overflow-hidden" style={{ borderColor: "rgba(110,80,40,0.15)", background: "white", boxShadow: "0 4px 20px rgba(74,44,23,0.05)" }}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b text-[10px] uppercase tracking-[0.1em]" style={{ background: "#f5ead4", borderColor: "rgba(110,80,40,0.15)", color: "#7a6a50" }}>
                  <th className="px-5 py-4 font-medium">Name</th>
                  <th className="px-5 py-4 font-medium">Email</th>
                  <th className="px-5 py-4 font-medium">Role</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, idx) => (
                  <tr key={user.id} className="border-b last:border-0 hover:bg-[#fdf5e6]/50 transition-colors" style={{ borderColor: "rgba(110,80,40,0.08)", background: idx % 2 === 0 ? "white" : "rgba(253,245,230,0.3)" }}>
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-[#0e0d0b]">{user.firstName} {user.lastName}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-[#7a6a50]">{user.email}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-[10px] uppercase tracking-wider px-2 py-1 rounded-full font-medium" style={{ 
                        background: user.role === "ADMIN" ? "rgba(192,57,43,0.1)" : user.role === "LIBRARIAN" ? "rgba(254,190,72,0.15)" : "rgba(106,161,147,0.1)", 
                        color: user.role === "ADMIN" ? "#c0392b" : user.role === "LIBRARIAN" ? "#d35400" : "#4d7d70"
                      }}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        {user.active ? (
                          <><CheckCircle className="w-3.5 h-3.5 text-[#6aa193]" /><span className="text-xs text-[#6aa193] font-medium">Active</span></>
                        ) : (
                          <><Ban className="w-3.5 h-3.5 text-[#c0392b]" /><span className="text-xs text-[#c0392b] font-medium">Blocked</span></>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {user.role !== "ADMIN" && user.active && (
                        <button
                          onClick={() => blockUser(user.id)}
                          disabled={blockingId === user.id}
                          className="text-xs px-3 py-1.5 rounded-md flex items-center gap-1.5 ml-auto transition-colors disabled:opacity-50"
                          style={{ background: "rgba(192,57,43,0.1)", color: "#c0392b" }}
                        >
                          {blockingId === user.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Ban className="w-3 h-3" />}
                          Block User
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
