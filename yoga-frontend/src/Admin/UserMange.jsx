// 📁 src/pages/Admin/ManageUsers.jsx
import React, { useEffect, useState } from "react";
import {
  getAllUsersFromDb,
  exportAdminUsersCsv,
  getUserDetails,
  deleteUser,
  toggleUserMessageBlock,
  bulkToggleMessageBlock,
} from "../services/api.js";
import toast from "react-hot-toast";
import { useNavigate, useSearchParams } from "react-router-dom";
import ConfirmationPopUp from "../components/ConfirmationPopUp.jsx";
import UserAttendanceCalendar from "../components/UserAttendanceCalendar.jsx";
import {
  Search,
  Users,
  Filter,
  Eye,
  Trash2,
  Clock,
  CheckCircle2,
  AlertCircle,
  PhoneCall,
  Sparkles,
  UserX,
  RefreshCw,
  BellOff,
  Download,
  Calendar,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
} from "lucide-react";

const DATE_FIELD_OPTIONS = [
  { value: "userCreatedAt", label: "Account Registered Date" },
  { value: "subscriptionConfirmedAt", label: "Subscription Confirmed / Created On" },
  { value: "subscriptionStartDate", label: "Subscription Start Date" },
  { value: "subscriptionEndDate", label: "Subscription End / Expiry Date" },
];

const EXPIRY_WINDOW_OPTIONS = [
  { value: "ALL", label: "Any Expiry Window" },
  { value: "expiring_3", label: "Expiring in Next 3 Days" },
  { value: "expiring_7", label: "Expiring in Next 7 Days" },
  { value: "expiring_15", label: "Expiring in Next 15 Days" },
  { value: "expiring_30", label: "Expiring in Next 30 Days" },
  { value: "expired_7", label: "Expired in Last 7 Days" },
  { value: "expired_14", label: "Expired in Last 14 Days" },
  { value: "expired_30", label: "Expired in Last 30 Days" },
];

const LIFECYCLE_OPTIONS = [
  { value: "ALL", label: "All Plan States" },
  { value: "UPCOMING", label: "Upcoming / Scheduled" },
  { value: "RUNNING", label: "Currently Running" },
  { value: "EXPIRED", label: "Expired" },
  { value: "NONE", label: "No Subscription" },
];

const PLAN_FILTER_OPTIONS = [
  { value: "ALL", label: "All Plans" },
  { value: "FREE_TRIAL", label: "14 Days Free Trial" },
  { value: "PAID_ANY", label: "Any Paid Plan" },
  { value: "PAID_1M", label: "Paid — 1 Month" },
  { value: "PAID_3M", label: "Paid — 3 Months" },
  { value: "PAID_6M", label: "Paid — 6 Months" },
  { value: "PAID_12M", label: "Paid — 12 Months" },
];

const ATTENDANCE_RANGE_OPTIONS = [
  { value: "ALL", label: "Any Attendance" },
  { value: "0", label: "0 Classes Attended" },
  { value: "1_3", label: "1–3 Classes Attended" },
  { value: "4_9", label: "4–9 Classes Attended" },
  { value: "10_PLUS", label: "10+ Classes Attended" },
];

const INVITE_STATUS_OPTIONS = [
  { value: "ALL", label: "Any Campaign Status" },
  { value: "SENT", label: "Invite Sent (Not Clicked)" },
  { value: "ACCEPTED", label: "Confirmed Trial (Accepted)" },
  { value: "SHARED", label: "Shared Referral" },
  { value: "DECLINED", label: "Declined" },
  { value: "ANY_INVITE", label: "Received Any Invite" },
  { value: "NO_INVITE", label: "Never Invited" },
];

const REFERRAL_FILTER_OPTIONS = [
  { value: "ALL", label: "All Signups" },
  { value: "REFERRED", label: "Referred Users Only" },
  { value: "DIRECT", label: "Direct Signups Only" },
  { value: "TOP_REFERRERS", label: "Referrers (1+ Points)" },
];

const SORT_OPTIONS = [
  { value: "default", label: "Smart Default" },
  { value: "newest", label: "Newest Registered" },
  { value: "startDateAsc", label: "Start Date (Soonest First)" },
  { value: "startDateDesc", label: "Start Date (Latest First)" },
  { value: "expiresAtAsc", label: "Expiring Soonest" },
  { value: "attendanceDesc", label: "Most Classes Attended" },
  { value: "referralsDesc", label: "Highest Referral Points" },
];

const getTodayIST = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const formatShortIST = (val) => {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "2-digit",
  }).format(d);
};

const getPageNumbers = (current, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(totalPages - 1, current + 1);
  if (left > 2) pages.push("...");
  for (let p = left; p <= right; p += 1) pages.push(p);
  if (right < totalPages - 1) pages.push("...");
  pages.push(totalPages);
  return pages;
};

const userType = {
  "ALL": "ALL",
  "ADMIN": "Admin",
  "Active-Free-Trial": "Active Free Trial",
  "Inactive-Free-Trial": "Inactive Free Trial",
  "Active-Subscribers": "Active Subscribers",
  "Inactive-Subscribers": "Inactive Subscribers",
  "Active-Trial-And-Subscribers": "Active Free Trial & Active Subscribers",
  "Blocked-Users": "Blocked Users",
  "Dietician-Registrants": "Dietician Session Registrants",
  "Free-Trial-And-Dietician-Registrants": "Free Trial & Dietician Session Registrants",
  "Dietician-Leads": "Dietician Session Leads",
};

const ManageUsers = () => {
  const [searchParams] = useSearchParams();
  const initialFilter = searchParams.get("filter") || "ALL";
  const initialExpiryWindow = searchParams.get("expiryWindow") || "ALL";
  const initialInviteStatus = searchParams.get("inviteStatus") || "ALL";
  const initialLifecycle = searchParams.get("lifecycle") || "ALL";

  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({});
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filter, setFilter] = useState(initialFilter);
  const [dateField, setDateField] = useState("userCreatedAt");
  const [expiryWindow, setExpiryWindow] = useState(initialExpiryWindow);
  const [lifecycle, setLifecycle] = useState(initialLifecycle);
  const [planFilter, setPlanFilter] = useState("ALL");
  const [attendanceRange, setAttendanceRange] = useState("ALL");
  const [inviteStatus, setInviteStatus] = useState(initialInviteStatus);
  const [referralFilter, setReferralFilter] = useState("ALL");
  const [excludeBlocked, setExcludeBlocked] = useState(false);
  const [sortBy, setSortBy] = useState("default");
  const [showAdvanced, setShowAdvanced] = useState(
    initialExpiryWindow !== "ALL" || initialInviteStatus !== "ALL" || initialLifecycle !== "ALL"
  );
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, totalPages: 1 });

  const [selectedUser, setSelectedUser] = useState(null);
  const [togglingBlockId, setTogglingBlockId] = useState(null);
  const [calendarModalUser, setCalendarModalUser] = useState(null);
  const [loadingCalendar, setLoadingCalendar] = useState(false);
  const navigate = useNavigate();

  // Debounce search query and reset to page 1 when search changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchUsers();
  }, [
    filter,
    dateField,
    startDate,
    endDate,
    expiryWindow,
    lifecycle,
    planFilter,
    attendanceRange,
    inviteStatus,
    referralFilter,
    excludeBlocked,
    sortBy,
    debouncedSearch,
    page,
    limit,
  ]);

  const activeAdvancedCount = [
    expiryWindow !== "ALL",
    lifecycle !== "ALL",
    planFilter !== "ALL",
    attendanceRange !== "ALL",
    inviteStatus !== "ALL",
    referralFilter !== "ALL",
    excludeBlocked,
    sortBy !== "default",
  ].filter(Boolean).length;

  const buildFilterParams = (extra = {}) => ({
    usertype: filter,
    dateField,
    startDate,
    endDate,
    expiryWindow,
    lifecycle,
    planFilter,
    attendanceRange,
    inviteStatus,
    referralFilter,
    excludeBlocked,
    sortBy,
    search: debouncedSearch,
    ...extra,
  });

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await getAllUsersFromDb(
        buildFilterParams({ page, limit })
      );
      setUsers(res.data.users || []);
      if (res.data.counts) {
        setCounts(res.data.counts);
      }
      if (res.data.pagination) {
        setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "Failed to fetch users.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportCSV = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const res = await exportAdminUsersCsv(buildFilterParams());
      const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const todayIST = getTodayIST();
      link.href = url;
      link.setAttribute("download", `users_${filter}_${dateField}_${todayIST}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("User list exported to CSV!");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "Failed to export CSV.");
    } finally {
      setIsExporting(false);
    }
  };

  const openAttendanceCalendar = async (user) => {
    if (!user?.id || filter === "Dietician-Leads") return;
    setCalendarModalUser({ ...user, attendance: [], subscription: user.subscription || [] });
    setLoadingCalendar(true);
    try {
      const res = await getUserDetails(user.id);
      if (res.data?.user) {
        setCalendarModalUser(res.data.user);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load user attendance calendar.");
    } finally {
      setLoadingCalendar(false);
    }
  };

  const applyQuickPreset = (nextDateField) => {
    const todayIST = getTodayIST();
    setDateField(nextDateField);
    setStartDate(todayIST);
    setEndDate(todayIST);
    setPage(1);
  };

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    setPage(1);
  };

  const handleResetFilters = () => {
    setStartDate("");
    setEndDate("");
    setDateField("userCreatedAt");
    setExpiryWindow("ALL");
    setLifecycle("ALL");
    setPlanFilter("ALL");
    setAttendanceRange("ALL");
    setInviteStatus("ALL");
    setReferralFilter("ALL");
    setExcludeBlocked(false);
    setSortBy("default");
    setFilter("ALL");
    setSearch("");
    setDebouncedSearch("");
    setPage(1);
  };

  const handleDeletePopUp = (user) => {
    setSelectedUser(user);
    setDeleteModal(true);
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    setIsDeleting(true);
    try {
      const res = await deleteUser(selectedUser.id);
      if (res && res.success) {
        setDeleteModal(false);
        setSelectedUser(null);
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleMessageBlock = async (user) => {
    if (!user?.id || togglingBlockId) return;
    const nextState = !user.messagesBlock;
    setTogglingBlockId(user.id);
    try {
      const res = await toggleUserMessageBlock(user.id, nextState);
      const updatedUser = res.data?.user;
      toast.success(res.data?.message || "Message block status updated.");

      setUsers((prev) => {
        if (filter === "Blocked-Users" && !nextState) {
          return prev.filter((item) => item.id !== user.id);
        }
        return prev.map((item) =>
          item.id === user.id
            ? {
                ...item,
                messagesBlock: updatedUser?.messagesBlock ?? nextState,
                messagesBlockedAt: updatedUser?.messagesBlockedAt ?? (nextState ? new Date().toISOString() : null),
              }
            : item
        );
      });

      setCounts((prev) => {
        if (typeof prev["Blocked-Users"] !== "number") return prev;
        return {
          ...prev,
          "Blocked-Users": Math.max(0, prev["Blocked-Users"] + (nextState ? 1 : -1)),
        };
      });
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update message block status.");
    } finally {
      setTogglingBlockId(null);
    }
  };

  // Server already returns the paginated, search-filtered users for the current page.
  const displayedUsers = users;
  const totalCount = pagination.total ?? displayedUsers.length;
  const totalPages = pagination.totalPages || 1;
  const currentPage = pagination.page || page;
  const showingFrom = totalCount === 0 ? 0 : (currentPage - 1) * limit + 1;
  const showingTo = Math.min(currentPage * limit, totalCount);

  const getStatusBadge = (role) => {
    const baseClasses = "px-3 py-1 rounded-full text-xs font-medium";
    switch (role?.toLowerCase()) {
      case 'subscribed':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'freetrial':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'admin':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const statCards = [
    { key: "ALL", label: "All Users", icon: Users, color: "text-gray-700", activeBg: "border-green-600 bg-green-50/70" },
    { key: "Active-Free-Trial", label: "Active Free Trial", icon: Clock, color: "text-amber-700", activeBg: "border-amber-600 bg-amber-50/70" },
    { key: "Active-Subscribers", label: "Active Subscribers", icon: CheckCircle2, color: "text-emerald-700", activeBg: "border-emerald-600 bg-emerald-50/70" },
    { key: "Inactive-Free-Trial", label: "Inactive Free Trial", icon: AlertCircle, color: "text-orange-700", activeBg: "border-orange-600 bg-orange-50/70" },
    { key: "Inactive-Subscribers", label: "Inactive Subscribers", icon: UserX, color: "text-rose-700", activeBg: "border-rose-600 bg-rose-50/70" },
    { key: "Active-Trial-And-Subscribers", label: "Active Trial & Paid", icon: Sparkles, color: "text-teal-700", activeBg: "border-teal-600 bg-teal-50/70" },
    { key: "Blocked-Users", label: "Blocked Users", icon: BellOff, color: "text-red-700", activeBg: "border-red-600 bg-red-50/70" },
    { key: "Dietician-Registrants", label: "Dietician Regs", icon: Sparkles, color: "text-blue-700", activeBg: "border-blue-600 bg-blue-50/70" },
    { key: "Dietician-Leads", label: "Dietician Leads", icon: PhoneCall, color: "text-purple-700", activeBg: "border-purple-600 bg-purple-50/70" },
  ];

  const handleBulkMessageBlock = async (messagesBlock) => {
    if (selectedIds.length === 0 || bulkUpdating) return;
    setBulkUpdating(true);
    try {
      const res = await bulkToggleMessageBlock(selectedIds, messagesBlock);
      toast.success(res.data?.message || "Bulk message preference updated.");
      setSelectedIds([]);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || "Bulk update failed.");
    } finally {
      setBulkUpdating(false);
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allOnPageSelected =
    displayedUsers.length > 0 && displayedUsers.every((u) => selectedIds.includes(u.id));

  const toggleSelectAllOnPage = () => {
    if (allOnPageSelected) {
      const pageIdSet = new Set(displayedUsers.map((u) => u.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIdSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...displayedUsers.map((u) => u.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
      {deleteModal && (
        <ConfirmationPopUp
          title="Delete User Account"
          message={`Are you sure you want to delete "${selectedUser?.name || "this user"}" (${selectedUser?.email || selectedUser?.phoneNumber || "No contact info"})?`}
          subMessage="⚠️ This will permanently remove all associated subscriptions, attendance records, blogs, and payment transactions. This action cannot be undone."
          confirmText="Delete User"
          cancelText="Cancel"
          isLoading={isDeleting}
          isDanger={true}
          confirmHandler={handleDeleteUser}
          closeHandler={() => {
            if (!isDeleting) {
              setDeleteModal(false);
              setSelectedUser(null);
            }
          }}
        />
      )}

      {/* Header Section */}
      <div className="bg-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4 rounded-xl shadow-xs border border-gray-200 p-5 mb-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-black bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            Manage Users
          </h2>
          <p className="text-xs text-gray-500 font-medium mt-1">
            Filter, search, and manage all users and membership statuses
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <Filter className="h-4 w-4 text-gray-500 flex-shrink-0" />
          <select
            onChange={(e) => handleFilterChange(e.target.value)}
            value={filter}
            className="w-full sm:w-auto px-4 py-2.5 bg-white border border-gray-300 rounded-lg shadow-2xs focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm font-semibold cursor-pointer hover:border-green-400 transition-colors"
          >
            <option value="ALL">All Users ({counts["ALL"] ?? totalCount})</option>
            <option value="Active-Free-Trial">Active Free Trial ({counts["Active-Free-Trial"] ?? 0})</option>
            <option value="Active-Subscribers">Active Subscribers ({counts["Active-Subscribers"] ?? 0})</option>
            <option value="Inactive-Free-Trial">Inactive Free Trial ({counts["Inactive-Free-Trial"] ?? 0})</option>
            <option value="Inactive-Subscribers">Inactive Subscribers ({counts["Inactive-Subscribers"] ?? 0})</option>
            <option value="Active-Trial-And-Subscribers">Active Trial & Subscribers ({counts["Active-Trial-And-Subscribers"] ?? 0})</option>
            <option value="Blocked-Users">Blocked Users ({counts["Blocked-Users"] ?? 0})</option>
            <option value="Dietician-Registrants">Dietician Registrants ({counts["Dietician-Registrants"] ?? 0})</option>
            <option value="Free-Trial-And-Dietician-Registrants">Free Trial & Dietician ({counts["Free-Trial-And-Dietician-Registrants"] ?? 0})</option>
            <option value="Dietician-Leads">Dietician Leads ({counts["Dietician-Leads"] ?? 0})</option>
            <option value="ADMIN">Admin ({counts["ADMIN"] ?? 0})</option>
          </select>

          <button
            type="button"
            onClick={handleExportCSV}
            disabled={isExporting || totalCount === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#27500A] hover:bg-[#1e3e08] disabled:opacity-50 text-white rounded-lg shadow-2xs text-sm font-bold transition-colors cursor-pointer"
          >
            {isExporting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Export CSV ({totalCount})
          </button>
        </div>
      </div>

      {/* Quick Filter Counts Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2.5 mb-6">
        {statCards.map((item) => {
          const Icon = item.icon;
          const isSelected = filter === item.key;
          const count = counts[item.key] ?? (item.key === "ALL" ? totalCount : 0);

          const handleBulkMessageBlock = async (messagesBlock) => {
    if (selectedIds.length === 0 || bulkUpdating) return;
    setBulkUpdating(true);
    try {
      const res = await bulkToggleMessageBlock(selectedIds, messagesBlock);
      toast.success(res.data?.message || "Bulk message preference updated.");
      setSelectedIds([]);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || "Bulk update failed.");
    } finally {
      setBulkUpdating(false);
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allOnPageSelected =
    displayedUsers.length > 0 && displayedUsers.every((u) => selectedIds.includes(u.id));

  const toggleSelectAllOnPage = () => {
    if (allOnPageSelected) {
      const pageIdSet = new Set(displayedUsers.map((u) => u.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIdSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...displayedUsers.map((u) => u.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  return (
            <button
              key={item.key}
              onClick={() => handleFilterChange(item.key)}
              className={`p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? "ring-2 ring-green-600 border-green-600 bg-green-50/80 shadow-xs scale-[1.02]"
                  : "bg-gray-50/60 hover:bg-white hover:border-gray-300 border-gray-200"
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span className={`text-[11px] font-bold truncate ${isSelected ? "text-green-900" : "text-gray-600"}`}>
                  {item.label}
                </span>
                <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? "text-green-600" : "text-gray-400"}`} />
              </div>
              <div className="flex items-baseline gap-1">
                <span className={`text-xl font-black ${isSelected ? "text-green-950" : "text-gray-900"}`}>
                  {count}
                </span>
                <span className="text-[10px] text-gray-400 font-medium">users</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Date Range, Subscription Date Mode & Quick Presets Bar */}
      <div className="bg-gray-50/70 border border-gray-200 rounded-xl p-4 mb-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-green-700" />
              <label className="text-xs font-bold text-gray-700">Date By:</label>
              <select
                value={dateField}
                onChange={(e) => {
                  setDateField(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg shadow-2xs focus:ring-2 focus:ring-green-500 text-xs font-semibold cursor-pointer"
              >
                {DATE_FIELD_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label className="text-xs font-semibold text-gray-600">From:</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg shadow-2xs focus:ring-2 focus:ring-green-500 text-xs font-medium"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <label className="text-xs font-semibold text-gray-600">To:</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg shadow-2xs focus:ring-2 focus:ring-green-500 text-xs font-medium"
              />
            </div>

            <button
              onClick={fetchUsers}
              disabled={isLoading}
              className="px-4 py-1.5 bg-green-600 text-white rounded-lg shadow-2xs hover:bg-green-700 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              {isLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
              Apply
            </button>

            {(startDate || endDate || dateField !== "userCreatedAt" || filter !== "ALL" || search || activeAdvancedCount > 0) && (
              <button
                onClick={handleResetFilters}
                className="px-3 py-1.5 bg-white border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-100 text-xs font-semibold transition-all cursor-pointer"
              >
                Reset All
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                showAdvanced || activeAdvancedCount > 0
                  ? "bg-emerald-50 text-emerald-900 border-emerald-400"
                  : "bg-white text-gray-700 border-gray-300 hover:border-green-500"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Advanced Filters
              {activeAdvancedCount > 0 && (
                <span className="bg-[#27500A] text-white text-[10px] font-black px-1.5 py-0.2 rounded-full">
                  {activeAdvancedCount}
                </span>
              )}
            </button>
          </div>

          <div className="text-xs font-bold text-gray-500 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
            Current Filter: <span className="text-green-700">{userType[filter] || filter}</span> ({totalCount} matched)
          </div>
        </div>

        {/* Collapsible Advanced Data Filtering Panel */}
        {showAdvanced && (
          <div className="pt-3 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Renewal / Expiry Window</label>
              <select
                value={expiryWindow}
                onChange={(e) => {
                  setExpiryWindow(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-semibold cursor-pointer"
              >
                {EXPIRY_WINDOW_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Subscription State</label>
              <select
                value={lifecycle}
                onChange={(e) => {
                  setLifecycle(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-semibold cursor-pointer"
              >
                {LIFECYCLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Plan Type / Duration</label>
              <select
                value={planFilter}
                onChange={(e) => {
                  setPlanFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-semibold cursor-pointer"
              >
                {PLAN_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Attendance Level</label>
              <select
                value={attendanceRange}
                onChange={(e) => {
                  setAttendanceRange(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-semibold cursor-pointer"
              >
                {ATTENDANCE_RANGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">WhatsApp Invite Status</label>
              <select
                value={inviteStatus}
                onChange={(e) => {
                  setInviteStatus(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-semibold cursor-pointer"
              >
                {INVITE_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Referral Source</label>
              <select
                value={referralFilter}
                onChange={(e) => {
                  setReferralFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-semibold cursor-pointer"
              >
                {REFERRAL_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-semibold cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end pb-1">
              <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-bold text-gray-700 cursor-pointer w-full">
                <input
                  type="checkbox"
                  checked={excludeBlocked}
                  onChange={(e) => {
                    setExcludeBlocked(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer"
                />
                <span>Exclude Blocked Users (Safe Export)</span>
              </label>
            </div>
          </div>
        )}

        {/* Instant 1-Click Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-200/80">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Quick Extract:</span>
          <button
            type="button"
            onClick={() => applyQuickPreset("subscriptionConfirmedAt")}
            className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
              dateField === "subscriptionConfirmedAt" && startDate === getTodayIST() && endDate === getTodayIST()
                ? "bg-[#27500A] text-white border-[#27500A]"
                : "bg-white text-gray-700 border-gray-300 hover:border-green-500 hover:text-green-800"
            }`}
          >
            Confirmed / Subscribed Today
          </button>
          <button
            type="button"
            onClick={() => applyQuickPreset("subscriptionStartDate")}
            className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
              dateField === "subscriptionStartDate" && startDate === getTodayIST() && endDate === getTodayIST()
                ? "bg-[#27500A] text-white border-[#27500A]"
                : "bg-white text-gray-700 border-gray-300 hover:border-green-500 hover:text-green-800"
            }`}
          >
            Subscription Starting Today
          </button>
          <button
            type="button"
            onClick={() => applyQuickPreset("subscriptionEndDate")}
            className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
              dateField === "subscriptionEndDate" && startDate === getTodayIST() && endDate === getTodayIST()
                ? "bg-[#27500A] text-white border-[#27500A]"
                : "bg-white text-gray-700 border-gray-300 hover:border-green-500 hover:text-green-800"
            }`}
          >
            Subscription Ending Today
          </button>
        </div>
      </div>

      {/* Search Section */}
      <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-3.5 mb-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by name, email, or phone number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full !pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm transition-colors"
          />
        </div>
      </div>

      {/* Table */}
      {/* <div className="overflow-x-auto shadow-lg rounded-xl border">
        <table className="min-w-full border-collapse">
          <thead className="bg-blue-50">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Phone</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Referred By</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr
                key={user.id}
                className="border-t hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3">{user.name}</td>
                <td className="px-4 py-3">{user.email}</td>
                <td className="px-4 py-3">{user.phoneNumber}</td>
                <td className="px-4 py-3">{user.role}</td>
                <td className="px-4 py-3">{user.referredBy?.name || "—"}</td>
                <td className="px-4 py-3 flex justify-center gap-3">
                  <button
                    onClick={()=>navigate("/admin/user/"+user.id)}
                    className="p-2 rounded-full hover:bg-blue-100 text-blue-600"
                  >
                    <AiOutlineEye size={20} />
                  </button>
                  
                  <button
                    onClick={() => handleDeletePopUp(user.id)}
                    className="p-2 rounded-full hover:bg-red-100 text-red-600"
                  >
                    <CiTrash size={20} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div> */}

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && filter !== "Dietician-Leads" && (
        <div className="mb-4 bg-emerald-950 text-white rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-md">
          <span className="text-xs sm:text-sm font-bold">
            {selectedIds.length} user(s) selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={bulkUpdating}
              onClick={() => handleBulkMessageBlock(true)}
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              Block WhatsApp
            </button>
            <button
              type="button"
              disabled={bulkUpdating}
              onClick={() => handleBulkMessageBlock(false)}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              Unblock WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {filter !== "Dietician-Leads" && (
                  <th className="px-4 py-4 text-left w-10">
                    <input
                      type="checkbox"
                      checked={allOnPageSelected}
                      onChange={toggleSelectAllOnPage}
                      className="rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer"
                      title="Select all on this page"
                    />
                  </th>
                )}
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subscription Dates
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Attendance &amp; Campaign
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Message Block
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Referred By
                </th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {displayedUsers.length > 0 ? (
                displayedUsers.map((user, index) => {
                  const sub = user.matchedSubscription || user.subscription?.[0] || null;
                  const handleBulkMessageBlock = async (messagesBlock) => {
    if (selectedIds.length === 0 || bulkUpdating) return;
    setBulkUpdating(true);
    try {
      const res = await bulkToggleMessageBlock(selectedIds, messagesBlock);
      toast.success(res.data?.message || "Bulk message preference updated.");
      setSelectedIds([]);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || "Bulk update failed.");
    } finally {
      setBulkUpdating(false);
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allOnPageSelected =
    displayedUsers.length > 0 && displayedUsers.every((u) => selectedIds.includes(u.id));

  const toggleSelectAllOnPage = () => {
    if (allOnPageSelected) {
      const pageIdSet = new Set(displayedUsers.map((u) => u.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIdSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...displayedUsers.map((u) => u.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  return (
                  <tr
                    key={user.id}
                    className={`hover:bg-gray-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                      }`}
                  >
                    {filter !== "Dietician-Leads" && (
                      <td className="px-4 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(user.id)}
                          onChange={() => toggleSelectRow(user.id)}
                          className="rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer"
                        />
                      </td>
                    )}
                    {/* User Info */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-medium text-sm">
                            {user.name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: #{user.id}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Contact Info */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{user.email}</div>
                      <div className="text-sm text-gray-500">{user.phoneNumber || '—'}</div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={getStatusBadge(user.role)}>
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                    </td>

                    {/* Subscription Dates */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs">
                      {sub ? (
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-gray-800">{sub.plan?.name || "Plan"}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                sub.plan?.isFreeTrial
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-emerald-100 text-emerald-800"
                              }`}
                            >
                              {sub.plan?.isFreeTrial ? "Trial" : "Paid"}
                            </span>
                          </div>
                          <div className="text-[11px] text-gray-600">
                            Start: <strong className="text-gray-800">{formatShortIST(sub.startDate)}</strong> • End:{" "}
                            <strong className="text-gray-800">{formatShortIST(sub.expiresAt)}</strong>
                          </div>
                          <div className="text-[10px] text-gray-400">
                            Confirmed: {formatShortIST(sub.createdAt)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">No subscription</span>
                      )}
                    </td>

                    {/* Attendance & Campaign */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs">
                      {filter === "Dietician-Leads" ? (
                        <span className="text-xs text-gray-400 italic">—</span>
                      ) : (
                        <div className="space-y-1">
                          <button
                            type="button"
                            onClick={() => openAttendanceCalendar(user)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-[11px] cursor-pointer transition"
                            title="View Attendance Calendar"
                          >
                            <Calendar className="w-3 h-3" />
                            <span>{user.attendanceCount ?? 0} days</span>
                          </button>
                          {user.latestInvite && (
                            <div className="text-[10px] font-semibold text-gray-500">
                              Invite:{" "}
                              <span
                                className={
                                  user.latestInvite.status === "ACCEPTED" || user.latestInvite.status === "SHARED"
                                    ? "text-emerald-700 font-bold"
                                    : user.latestInvite.status === "DECLINED"
                                    ? "text-red-600 font-bold"
                                    : "text-amber-700 font-bold"
                                }
                              >
                                {user.latestInvite.status}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Message Block Switch */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {filter === "Dietician-Leads" ? (
                        <span className="text-xs text-gray-400 italic">Lead only</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={Boolean(user.messagesBlock)}
                            disabled={togglingBlockId === user.id}
                            onClick={() => handleToggleMessageBlock(user)}
                            title={
                              user.messagesBlock
                                ? "Click to allow WhatsApp reminders"
                                : "Click to block WhatsApp reminders"
                            }
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                              user.messagesBlock ? "bg-red-500" : "bg-emerald-500"
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
                                user.messagesBlock ? "translate-x-5" : "translate-x-0"
                              }`}
                            />
                          </button>
                          <span
                            className={`text-xs font-bold ${
                              user.messagesBlock ? "text-red-700" : "text-emerald-700"
                            }`}
                          >
                            {user.messagesBlock ? "Blocked" : "Active"}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Referred By */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.referredBy?.name ? (
                        <span className="text-gray-900">{user.referredBy.name}</span>
                      ) : (
                        <span className="italic">Direct signup</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        {filter !== "Dietician-Leads" && (
                          <button
                            onClick={() => openAttendanceCalendar(user)}
                            className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors group cursor-pointer"
                            title="Open Attendance Calendar"
                          >
                            <Calendar size={16} className="group-hover:scale-110 transition-transform" />
                          </button>
                        )}

                        <button
                          onClick = {()=>navigate("/admin/user/"+user.id)}
                          className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors group cursor-pointer"
                          title="View user details"
                        >
                          <Eye size={16} className="group-hover:scale-110 transition-transform" />
                        </button>

                        <button
                          onClick={() => handleDeletePopUp(user)}
                          className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors group cursor-pointer"
                          title="Delete user"
                        >
                          <Trash2 size={16} className="group-hover:scale-110 transition-transform" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="9" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <Users className="h-12 w-12 text-gray-300 mb-4" />
                      <h3 className="text-sm font-medium text-gray-900 mb-1">No users found</h3>
                      <p className="text-sm text-gray-500">
                        {search ? 'Try adjusting your search criteria.' : 'No users match the current filter.'}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 bg-gray-50/70 border-t border-gray-200 text-xs">
          <div className="flex items-center gap-3 text-gray-600 font-medium">
            <span>
              Showing <strong>{showingFrom}</strong>–<strong>{showingTo}</strong> of{" "}
              <strong>{totalCount}</strong> users
            </span>
            <div className="flex items-center gap-1.5">
              <span>Per page:</span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="px-2 py-1 bg-white border border-gray-300 rounded-md font-semibold cursor-pointer"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              disabled={currentPage <= 1 || isLoading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white text-gray-700 font-semibold hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>

            {getPageNumbers(currentPage, totalPages).map((pg, idx) =>
              pg === "..." ? (
                <span key={`ellipsis-${idx}`} className="px-2 text-gray-400 font-bold">
                  ...
                </span>
              ) : (
                <button
                  key={pg}
                  type="button"
                  disabled={isLoading}
                  onClick={() => setPage(pg)}
                  className={`min-w-[32px] px-2.5 py-1.5 rounded-lg border font-bold transition cursor-pointer ${
                    pg === currentPage
                      ? "bg-[#27500A] text-white border-[#27500A] shadow-2xs"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {pg}
                </button>
              )
            )}

            <button
              type="button"
              disabled={currentPage >= totalPages || isLoading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white text-gray-700 font-semibold hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>


      {/* Attendance Calendar Quick-View Modal */}
      {calendarModalUser && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto relative p-4 sm:p-6">
            <button
              type="button"
              onClick={() => setCalendarModalUser(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer"
              title="Close calendar"
            >
              <X className="w-4 h-4" />
            </button>

            {loadingCalendar ? (
              <div className="py-16 text-center text-sm text-gray-500 flex flex-col items-center gap-3">
                <RefreshCw className="w-6 h-6 animate-spin text-green-700" />
                <span>Loading {calendarModalUser.name}'s attendance calendar...</span>
              </div>
            ) : (
              <UserAttendanceCalendar
                attendance={calendarModalUser.attendance || []}
                subscriptions={calendarModalUser.subscription || []}
                userName={calendarModalUser.name}
              />
            )}
          </div>
        </div>
      )}
    
    </div>
  );
};

export default ManageUsers;
