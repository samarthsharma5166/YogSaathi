import React, { useState } from "react";
import { downloadAttendance } from "../services/api.js";
import toast from "react-hot-toast";
import { Filter, Download, Calendar, Users, FileSpreadsheet, Loader2, Sparkles, CheckCircle2 } from "lucide-react";

const userType = {
  "Active-Free-Trial": "Active Free Trial",
  "Inactive-Free-Trial": "Inactive Free Trial",
  "Active-Subscribers": "Active Subscribers",
  "Inactive-Subscribers": "Inactive Subscribers",
  "Blocked-Users": "Blocked Users",
  "ALL": "All Users",
  "ADMIN": "Admin",
};

const DownloadAttendance = () => {
  const [filter, setFilter] = useState("Active-Free-Trial");
  
  // Filter 1: User Selection Criteria (e.g. 1 Jan 2025 to 2 Feb 2025)
  const [userStartDate, setUserStartDate] = useState("");
  const [userEndDate, setUserEndDate] = useState("");

  // Filter 2: Attendance Cutoff Criteria (e.g. Attendance till 12 Feb 2025)
  const [attendanceEndDate, setAttendanceEndDate] = useState("");
  const [attendanceStartDate, setAttendanceStartDate] = useState("");

  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    try {
      setIsDownloading(true);

      const params = {
        usertype: filter,
        userStartDate: userStartDate || undefined,
        userEndDate: userEndDate || undefined,
        attendanceStartDate: attendanceStartDate || userStartDate || undefined,
        attendanceEndDate: attendanceEndDate || userEndDate || undefined,
      };

      const res = await downloadAttendance(params);

      // Extract filename from response headers or fallback
      const contentDisposition = res.headers?.["content-disposition"] || "";
      let filename = `attendance_${filter}_${userStartDate || "all"}_to_${attendanceEndDate || userEndDate || "latest"}.csv`;
      const match = contentDisposition.match(/filename="?([^"]+)"?/);
      if (match && match[1]) {
        filename = match[1];
      }

      const url = window.URL.createObjectURL(new Blob([res.data], { type: "text/csv;charset=utf-8;" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("Attendance report downloaded successfully!");
    } catch (err) {
      console.error("Error downloading attendance:", err);
      let errorMsg = "Failed to download attendance.";

      // Handle Blob error response from Axios
      if (err.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text();
          const json = JSON.parse(text);
          if (json.error) errorMsg = json.error;
        } catch {
          // ignore json parse error
        }
      } else if (err.response?.data?.error) {
        errorMsg = err.response.data.error;
      }

      toast.error(errorMsg);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8 font-sans">
      {/* Header */}
      <div className="border-b border-gray-100 pb-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 bg-green-50 text-green-700 rounded-lg">
              <FileSpreadsheet className="h-6 w-6" />
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
              Download Attendance Report
            </h2>
          </div>
          <p className="text-xs md:text-sm text-gray-500 ml-10">
            Export comprehensive attendance sheets with registration dates, plan information, total attendance counts, and session-by-session records.
          </p>
        </div>

        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed text-sm self-start sm:self-auto shrink-0"
        >
          {isDownloading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating Sheet...
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Download Excel / CSV
            </>
          )}
        </button>
      </div>

      {/* 2 Custom Filter Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* FILTER 1: User Cohort & Duration Filter */}
        <div className="bg-[#FAFDF8] border border-green-100 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-green-100/80 pb-3">
            <Users className="w-4 h-4 text-green-700" />
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
              1. User Selection & Registration Duration
            </h3>
          </div>
          
          <p className="text-xs text-gray-600 leading-relaxed">
            Select the category of users and their registration window (e.g., <strong>1 Jan 2025 to 2 Feb 2025</strong>). Only users whose registration / trial start date falls strictly within these dates are included.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Target User Category
              </label>
              <div className="relative">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg shadow-2xs focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-xs md:text-sm font-semibold text-gray-800 cursor-pointer"
                >
                  <option value="Active-Free-Trial">{userType["Active-Free-Trial"]}</option>
                  <option value="Inactive-Free-Trial">{userType["Inactive-Free-Trial"]}</option>
                  <option value="Active-Subscribers">{userType["Active-Subscribers"]}</option>
                  <option value="Inactive-Subscribers">{userType["Inactive-Subscribers"]}</option>
                  <option value="Blocked-Users">{userType["Blocked-Users"]}</option>
                  <option value="ALL">{userType.ALL}</option>
                  <option value="ADMIN">{userType.ADMIN}</option>
                </select>
                <Filter className="absolute left-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  User Start Date (Registration From)
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={userStartDate}
                    onChange={(e) => setUserStartDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-xs md:text-sm font-medium text-gray-700 shadow-2xs focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  />
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  User End Date (Registration To)
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={userEndDate}
                    onChange={(e) => setUserEndDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-xs md:text-sm font-medium text-gray-700 shadow-2xs focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  />
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FILTER 2: Attendance Period & Cutoff Filter */}
        <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Calendar className="w-4 h-4 text-slate-700" />
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
              2. Attendance Date Range Filter (Optional)
            </h3>
          </div>

          <p className="text-xs text-gray-600 leading-relaxed">
            Specify the end date up to which attendance records should be collected (e.g., <strong>attendance till 12 Feb 2025</strong>). If left empty, attendance is strictly collected between User Start Date and User End Date.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Attendance Till Date (Optional - Defaults to User End Date)
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={attendanceEndDate}
                  onChange={(e) => setAttendanceEndDate(e.target.value)}
                  placeholder="e.g. 12 Feb 2025"
                  className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-300 rounded-lg text-xs md:text-sm font-medium text-gray-700 shadow-2xs focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                />
                <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
              <p className="text-[11px] text-gray-500 mt-1">
                Leave empty to only export attendance between User Start Date and User End Date.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Attendance From Date (Optional)
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={attendanceStartDate}
                  onChange={(e) => setAttendanceStartDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-xs md:text-sm font-medium text-gray-700 shadow-2xs focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                />
                <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
              <p className="text-[11px] text-gray-500 mt-1">
                Optional. Defaults to User Start Date ({userStartDate || "beginning"}).
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Active Export Scope Preview Banner */}
      <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-green-50 via-emerald-50 to-teal-50 border border-green-200/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-green-800">
            <Sparkles className="w-3.5 h-3.5 text-green-600" />
            <span>Active Export Summary:</span>
          </div>
          <p className="text-xs text-gray-700 leading-relaxed">
            Will export <strong>{userType[filter]}</strong> users
            {userStartDate && userEndDate ? (
              <> registered between <strong>{userStartDate}</strong> and <strong>{userEndDate}</strong></>
            ) : (
              <> (all registration periods)</>
            )}
            {attendanceEndDate ? (
              <>, with attendance records tracked from <strong>{attendanceStartDate || userStartDate || "the start"}</strong> up to <strong>{attendanceEndDate}</strong>.</>
            ) : userEndDate ? (
              <>, with attendance records tracked between <strong>{attendanceStartDate || userStartDate || "the start"}</strong> and <strong>{userEndDate}</strong>.</>
            ) : (
              <>, with all available class attendance records.</>
            )}
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-gray-600">
            <span className="inline-flex items-center gap-1 text-green-700 font-medium">
              <CheckCircle2 className="w-3 h-3" /> Registration Date
            </span>
            <span className="inline-flex items-center gap-1 text-green-700 font-medium">
              <CheckCircle2 className="w-3 h-3" /> Plan Start & Expiry
            </span>
            <span className="inline-flex items-center gap-1 text-green-700 font-medium">
              <CheckCircle2 className="w-3 h-3" /> Total Attendance Count
            </span>
            <span className="inline-flex items-center gap-1 text-green-700 font-medium">
              <CheckCircle2 className="w-3 h-3" /> Daily Present / Absent Breakdown
            </span>
          </div>
        </div>

        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className="shrink-0 w-full md:w-auto px-5 py-2.5 bg-green-700 hover:bg-green-800 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isDownloading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5" />
          )}
          Export CSV
        </button>
      </div>
    </div>
  );
};

export default DownloadAttendance;
