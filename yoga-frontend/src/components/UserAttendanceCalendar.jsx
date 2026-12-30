import React, { useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Sparkles,
} from "lucide-react";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function toISTDateKey(val) {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function formatISTTime(val) {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

function computeLongestStreak(sortedDayKeys) {
  if (sortedDayKeys.length === 0) return 0;
  let longest = 1;
  let current = 1;
  for (let i = 1; i < sortedDayKeys.length; i += 1) {
    const prev = new Date(`${sortedDayKeys[i - 1]}T00:00:00Z`).getTime();
    const curr = new Date(`${sortedDayKeys[i]}T00:00:00Z`).getTime();
    const diffDays = Math.round((curr - prev) / (24 * 60 * 60 * 1000));
    if (diffDays === 1) {
      current += 1;
      if (current > longest) longest = current;
    } else if (diffDays > 1) {
      current = 1;
    }
  }
  return longest;
}

const UserAttendanceCalendar = ({
  attendance = [],
  subscriptions = [],
  userName = "",
}) => {
  const todayIST = useMemo(() => toISTDateKey(new Date()), []);

  // Group attendance records by IST YYYY-MM-DD key
  const { attendanceByDay, activeMonths, sortedDayKeys, lastAttendedRecord } =
    useMemo(() => {
      const dayMap = new Map();
      const monthsMap = new Map();
      let latest = null;

      for (const rec of attendance || []) {
        if (rec.attended === false) continue;
        const rawDate = rec.yogaClass?.date || rec.attendedAt || rec.createdAt;
        const key = toISTDateKey(rawDate);
        if (!key) continue;

        if (!dayMap.has(key)) dayMap.set(key, []);
        dayMap.get(key).push(rec);

        const ym = key.slice(0, 7); // YYYY-MM
        monthsMap.set(ym, (monthsMap.get(ym) || 0) + 1);

        const ts = new Date(rec.attendedAt || rawDate).getTime();
        if (!latest || ts > latest.ts) {
          latest = { ts, date: rec.attendedAt || rawDate, key };
        }
      }

      const sortedKeys = Array.from(dayMap.keys()).sort();
      const months = Array.from(monthsMap.entries())
        .sort((a, b) => b[0].localeCompare(a[0]))
        .map(([ym, count]) => {
          const [y, m] = ym.split("-").map(Number);
          return { ym, year: y, month: m - 1, label: `${MONTH_NAMES[m - 1].slice(0, 3)} ${y}`, count };
        });

      return {
        attendanceByDay: dayMap,
        activeMonths: months,
        sortedDayKeys: sortedKeys,
        lastAttendedRecord: latest,
      };
    }, [attendance]);

  // Precompute active subscription/trial IST date ranges
  const subscriptionRanges = useMemo(() => {
    return (subscriptions || [])
      .map((sub) => {
        const startKey = toISTDateKey(sub.startDate);
        const endKey = toISTDateKey(sub.expiresAt);
        if (!startKey || !endKey) return null;
        return {
          id: sub.id,
          planName: sub.plan?.name || "Plan",
          isFreeTrial: Boolean(sub.plan?.isFreeTrial),
          startKey,
          endKey,
        };
      })
      .filter(Boolean);
  }, [subscriptions]);

  const initialYear = activeMonths[0]?.year ?? Number(todayIST.slice(0, 4));
  const initialMonth = activeMonths[0]?.month ?? Number(todayIST.slice(5, 7)) - 1;

  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth);
  const [selectedDayKey, setSelectedDayKey] = useState(
    lastAttendedRecord?.key || todayIST
  );

  const longestStreak = useMemo(
    () => computeLongestStreak(sortedDayKeys),
    [sortedDayKeys]
  );

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();

  const attendedThisMonth = useMemo(() => {
    let total = 0;
    for (const dayKey of sortedDayKeys) {
      if (dayKey.startsWith(monthPrefix)) total += 1;
    }
    return total;
  }, [sortedDayKeys, monthPrefix]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const jumpToToday = () => {
    setViewYear(Number(todayIST.slice(0, 4)));
    setViewMonth(Number(todayIST.slice(5, 7)) - 1);
    setSelectedDayKey(todayIST);
  };

  const selectedRecords = attendanceByDay.get(selectedDayKey) || [];
  const selectedMatchingPlans = subscriptionRanges.filter(
    (r) => selectedDayKey >= r.startKey && selectedDayKey <= r.endKey
  );

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-5 sm:p-6 space-y-5">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              Attendance Calendar {userName ? `— ${userName}` : ""}
            </h2>
            <p className="text-xs text-gray-500">
              Click any date to inspect attended classes and active subscription coverage (IST).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
            <div className="text-[10px] font-bold uppercase text-emerald-700">Total Attended</div>
            <div className="text-base font-black text-emerald-950">{sortedDayKeys.length} days</div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
            <div className="text-[10px] font-bold uppercase text-blue-700">This Month</div>
            <div className="text-base font-black text-blue-950">{attendedThisMonth} days</div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            <div className="text-[10px] font-bold uppercase text-amber-700 flex items-center gap-1">
              <Flame className="w-3 h-3" /> Best Streak
            </div>
            <div className="text-base font-black text-amber-950">{longestStreak} days</div>
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
            <div className="text-[10px] font-bold uppercase text-gray-500">Last Attended</div>
            <div className="text-xs font-bold text-gray-900 mt-0.5 truncate">
              {lastAttendedRecord ? lastAttendedRecord.key : "Never"}
            </div>
          </div>
        </div>
      </div>

      {/* Month Switcher & Quick Active Months */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrevMonth}
            className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 cursor-pointer"
            title="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="min-w-[140px] text-center text-sm sm:text-base font-extrabold text-gray-900">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            onClick={goNextMonth}
            className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 cursor-pointer"
            title="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={jumpToToday}
            className="ml-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-bold text-gray-700 cursor-pointer"
          >
            Today
          </button>
        </div>

        {activeMonths.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-gray-400">Active months:</span>
            {activeMonths.slice(0, 6).map((m) => {
              const isCurrent = m.year === viewYear && m.month === viewMonth;
              return (
                <button
                  key={m.ym}
                  type="button"
                  onClick={() => {
                    setViewYear(m.year);
                    setViewMonth(m.month);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                    isCurrent
                      ? "bg-[#27500A] text-white border-[#27500A]"
                      : "bg-emerald-50/70 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                  }`}
                >
                  {m.label} ({m.count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Calendar Grid */}
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-[11px] font-extrabold uppercase tracking-wider text-gray-500"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 bg-gray-100 gap-px">
          {Array.from({ length: firstWeekday }).map((_, idx) => (
            <div key={`empty-${idx}`} className="bg-gray-50/60 min-h-[60px] sm:min-h-[72px]" />
          ))}

          {Array.from({ length: daysInMonth }, (_, i) => {
            const dayNum = i + 1;
            const dayKey = `${monthPrefix}-${String(dayNum).padStart(2, "0")}`;
            const records = attendanceByDay.get(dayKey) || [];
            const attended = records.length > 0;
            const inPlanWindow = subscriptionRanges.some(
              (r) => dayKey >= r.startKey && dayKey <= r.endKey
            );
            const isToday = dayKey === todayIST;
            const isSelected = dayKey === selectedDayKey;

            return (
              <button
                key={dayKey}
                type="button"
                onClick={() => setSelectedDayKey(dayKey)}
                className={`min-h-[60px] sm:min-h-[72px] p-1.5 sm:p-2 text-left flex flex-col justify-between transition cursor-pointer relative ${
                  attended
                    ? "bg-emerald-50 hover:bg-emerald-100/90"
                    : inPlanWindow
                    ? "bg-amber-50/50 hover:bg-amber-50"
                    : "bg-white hover:bg-gray-50"
                } ${isSelected ? "ring-2 ring-inset ring-[#27500A] z-10" : ""}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-xs font-bold inline-flex items-center justify-center w-6 h-6 rounded-full ${
                      isToday
                        ? "bg-blue-600 text-white"
                        : attended
                        ? "text-emerald-900"
                        : "text-gray-700"
                    }`}
                  >
                    {dayNum}
                  </span>

                  {attended && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-emerald-700 bg-emerald-200/80 px-1.5 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      {records.length > 1 ? `×${records.length}` : ""}
                    </span>
                  )}
                </div>

                <div className="mt-1">
                  {attended ? (
                    <span className="text-[10px] font-bold text-emerald-800 block truncate">
                      {records[0]?.yogaClass?.focusArea || records[0]?.yogaClass?.title || "Present"}
                    </span>
                  ) : inPlanWindow ? (
                    <span className="text-[9px] font-semibold text-amber-700/80 block truncate">
                      Plan Active
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend + Selected Day Details */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-gray-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-emerald-200 border border-emerald-400 inline-block" /> Attended Class
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-amber-100 border border-amber-300 inline-block" /> Plan / Trial Active (No Attendance)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> Today (IST)
        </span>
      </div>

      {/* Selected Day Inspector */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs sm:text-sm font-extrabold text-gray-900 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-emerald-700" />
            Details for {selectedDayKey}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {selectedMatchingPlans.map((p) => (
              <span
                key={p.id}
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  p.isFreeTrial
                    ? "bg-amber-100 text-amber-800"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                <Sparkles className="w-2.5 h-2.5 inline mr-1" />
                {p.planName}
              </span>
            ))}
          </div>
        </div>

        {selectedRecords.length > 0 ? (
          <div className="space-y-2">
            {selectedRecords.map((rec, idx) => (
              <div
                key={rec.id || idx}
                className="bg-white border border-emerald-200 rounded-lg px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
              >
                <div>
                  <span className="font-bold text-gray-900">
                    {rec.yogaClass?.title || "Yoga Session"}
                  </span>
                  {rec.yogaClass?.focusArea && (
                    <span className="ml-2 text-emerald-700 font-semibold">
                      ({rec.yogaClass.focusArea})
                    </span>
                  )}
                </div>
                <span className="text-gray-500 font-medium">
                  Joined: {formatISTTime(rec.attendedAt || rec.createdAt || rec.yogaClass?.date)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-500">
            {selectedMatchingPlans.length > 0
              ? "Subscription was active on this date, but no class attendance was recorded."
              : "No attendance or active subscription recorded on this date."}
          </p>
        )}
      </div>
    </div>
  );
};

export default UserAttendanceCalendar;
