import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  BellOff,
  Search,
  RefreshCw,
  CheckCircle2,
  Download,
  Phone,
  Mail,
  Calendar,
  UserX,
} from "lucide-react";
import { getBlockedUsers, unblockUserMessages } from "../services/api";

const formatISTDateTime = (value) => {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(value));
  } catch {
    return "—";
  }
};

const BlockedUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [unblockingId, setUnblockingId] = useState(null);

  const fetchBlockedUsers = async (query = "") => {
    setLoading(true);
    try {
      const res = await getBlockedUsers(query);
      setUsers(res.data?.users || []);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "Failed to fetch blocked users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBlockedUsers(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const handleUnblock = async (user) => {
    if (unblockingId) return;
    setUnblockingId(user.id);
    try {
      const res = await unblockUserMessages(user.id);
      toast.success(res.data?.message || "User unblocked.");
      setUsers((prev) => prev.filter((item) => item.id !== user.id));
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to unblock user.");
    } finally {
      setUnblockingId(null);
    }
  };

  const handleExportCSV = () => {
    if (users.length === 0) {
      toast.error("No blocked users to export.");
      return;
    }

    const headers = [
      "Name",
      "Phone Number",
      "Email",
      "Latest Plan",
      "Blocked At (IST)",
      "Registered At (IST)",
    ];

    const escapeCsv = (val) => `"${String(val || "").replace(/"/g, '""')}"`;

    const rows = users.map((u) => [
      u.name || "",
      u.phoneNumber || "",
      u.email || "",
      u.subscription?.[0]?.plan?.name || "N/A",
      formatISTDateTime(u.messagesBlockedAt),
      formatISTDateTime(u.createdAt),
    ]);

    const csvContent =
      [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `blocked_users_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <BellOff className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-gray-900 m-0">
                Blocked Users List
              </h1>
              <span className="bg-red-100 text-red-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                {users.length}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 m-0">
              Users who clicked &quot;No&quot; on the interest form (`messagesBlock = true`) and are excluded from all automated reminders.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => fetchBlockedUsers(search)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#27500A] hover:bg-[#1e3e08] text-white text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone number, or email..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#27500A]/25"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        {loading && users.length === 0 ? (
          <div className="p-12 text-center text-gray-500 text-sm">
            Loading blocked users...
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <UserX className="w-10 h-10 text-gray-300 mx-auto" />
            <p className="text-sm font-semibold text-gray-700 m-0">
              No blocked users found
            </p>
            <p className="text-xs text-gray-500 m-0">
              Users who opt out via the Day-8 non-attendance preference link will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-extrabold uppercase tracking-wider text-gray-600">
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Plan / Trial</th>
                  <th className="py-3.5 px-4">Blocked On (IST)</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {users.map((user) => {
                  const latestSub = user.subscription?.[0];
                  return (
                    <tr key={user.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-gray-900">
                          {user.name || "Unnamed User"}
                        </div>
                        <div className="text-[11px] text-gray-500">
                          Joined {formatISTDateTime(user.createdAt)}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 space-y-1">
                        <div className="inline-flex items-center gap-1.5 text-gray-800 font-medium text-xs">
                          <Phone className="w-3.5 h-3.5 text-gray-400" />
                          {user.phoneNumber}
                        </div>
                        {user.email && (
                          <div className="flex items-center gap-1.5 text-gray-500 text-xs">
                            <Mail className="w-3.5 h-3.5 text-gray-400" />
                            {user.email}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                          {latestSub?.plan?.name || "N/A"}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-gray-600">
                        <div className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-red-400" />
                          {formatISTDateTime(user.messagesBlockedAt)}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          disabled={unblockingId === user.id}
                          onClick={() => handleUnblock(user)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {unblockingId === user.id ? "Unblocking..." : "Unblock"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlockedUsers;
