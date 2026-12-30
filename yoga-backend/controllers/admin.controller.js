import { prisma } from "../db/db.js";
import { subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { Parser } from 'json2csv';
import { buildAdminUsersCsv, queryAdminUsers } from "../services/adminUsers.service.js";

// ----------Get All Users (with subscription/date filters + advanced filters + pagination)----------
export const getAllUsersAdmin = async (req, res) => {
  try {
    const {
      usertype = "ALL",
      dateField = "userCreatedAt",
      startDate = "",
      endDate = "",
      expiryWindow = "ALL",
      lifecycle = "ALL",
      planFilter = "ALL",
      attendanceRange = "ALL",
      inviteStatus = "ALL",
      referralFilter = "ALL",
      excludeBlocked = "false",
      sortBy = "default",
      search = "",
      page = "1",
      limit = "25",
    } = req.query;

    const paginate = String(limit).toLowerCase() !== "all";
    const result = await queryAdminUsers({
      db: prisma,
      usertype,
      dateField,
      startDate,
      endDate,
      expiryWindow,
      lifecycle,
      planFilter,
      attendanceRange,
      inviteStatus,
      referralFilter,
      excludeBlocked: String(excludeBlocked).toLowerCase() === "true",
      sortBy,
      search,
      page,
      limit,
      paginate,
    });

    return res.status(200).json({
      success: true,
      users: result.users,
      counts: result.counts,
      pagination: result.pagination,
    });
  } catch (err) {
    console.error("Error in getAllUsersAdmin:", err);
    res.status(500).json({
      error: "Failed to fetch users.",
      details: err.message,
    });
  }
};

// ----------Export Filtered Users CSV----------
export const exportAllUsersAdmin = async (req, res) => {
  try {
    const {
      usertype = "ALL",
      dateField = "userCreatedAt",
      startDate = "",
      endDate = "",
      expiryWindow = "ALL",
      lifecycle = "ALL",
      planFilter = "ALL",
      attendanceRange = "ALL",
      inviteStatus = "ALL",
      referralFilter = "ALL",
      excludeBlocked = "false",
      sortBy = "default",
      search = "",
    } = req.query;

    const result = await queryAdminUsers({
      db: prisma,
      usertype,
      dateField,
      startDate,
      endDate,
      expiryWindow,
      lifecycle,
      planFilter,
      attendanceRange,
      inviteStatus,
      referralFilter,
      excludeBlocked: String(excludeBlocked).toLowerCase() === "true",
      sortBy,
      search,
      paginate: false,
    });

    const csv = buildAdminUsersCsv(result.users);
    const stamp = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="users_${String(usertype).replace(/[^a-zA-Z0-9_-]/g, "_")}_${stamp}.csv"`
    );
    return res.status(200).send(csv);
  } catch (err) {
    console.error("Error in exportAllUsersAdmin:", err);
    return res.status(500).json({
      error: "Failed to export users.",
      details: err.message,
    });
  }
};
// ----------Get All Users That Subscribed To A Plan----------
export const getPaidSubscribers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        subscription: {
          some: {
            plan: {
              isFreeTrial: false,
            },
          },
        },
      },
      include: {
        subscription: {
          include: {
            plan: true,
          },
        },
      },
    });

    res.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Error fetching paid subscribers:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ----------Get Analytics (Batched Queries + Live KPI Summary + Campaign Funnel)----------
export const getAnalytics = async (req, res) => {
  try {
    const numberOfMonths = 6; // Last 6 months
    const now = new Date();

    const months = Array.from({ length: numberOfMonths }, (_, i) => {
      const date = subMonths(now, i);
      return {
        label: date.toLocaleString('default', { month: 'short', year: 'numeric' }),
        start: startOfMonth(date),
        end: endOfMonth(date),
      };
    }).reverse();

    const windowStart = months[0].start;
    const windowEnd = months[months.length - 1].end;

    const todayISTStr = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
    const monthISTStart = new Date(`${todayISTStr.slice(0, 7)}-01T00:00:00+05:30`);
    const todayISTStart = new Date(`${todayISTStr}T00:00:00+05:30`);
    const todayISTEnd = new Date(`${todayISTStr}T23:59:59.999+05:30`);
    const in7DaysIST = new Date(
      `${new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000))}T23:59:59.999+05:30`
    );

    const [
      windowUsers,
      windowSubscriptions,
      totalUsers,
      blockedUsers,
      activeSubscriptions,
      todayAttendanceRows,
      monthPayments,
      inviteGroups,
    ] = await Promise.all([
      prisma.user.findMany({
        where: { createdAt: { gte: windowStart, lte: windowEnd } },
        select: { createdAt: true },
      }),
      prisma.subscription.findMany({
        where: { createdAt: { gte: windowStart, lte: windowEnd } },
        select: {
          createdAt: true,
          plan: { select: { isFreeTrial: true } },
        },
      }),
      prisma.user.count(),
      prisma.user.count({ where: { messagesBlock: true } }),
      prisma.subscription.findMany({
        where: { status: "active", expiresAt: { gte: now } },
        select: {
          userId: true,
          expiresAt: true,
          plan: { select: { isFreeTrial: true } },
        },
      }),
      prisma.attendance.findMany({
        where: {
          attended: true,
          OR: [
            { attendedAt: { gte: todayISTStart, lte: todayISTEnd } },
            { yogaClass: { date: { gte: todayISTStart, lte: todayISTEnd } } },
          ],
        },
        select: { userId: true },
      }),
      prisma.payment.findMany({
        where: {
          status: "COMPLETED",
          createdAt: { gte: monthISTStart, lte: todayISTEnd },
        },
        select: { amount: true, currency: true, createdAt: true },
      }),
      prisma.trialRestartInvite.groupBy({
        by: ["templateName", "status"],
        _count: { _all: true },
      }),
    ]);

    const userGrowth = months.map((m) => {
      const startMs = m.start.getTime();
      const endMs = m.end.getTime();
      const usersRegistered = windowUsers.filter((u) => {
        const t = new Date(u.createdAt).getTime();
        return t >= startMs && t <= endMs;
      }).length;
      return { month: m.label, usersRegistered };
    });

    const subscriptionGrowth = months.map((m) => {
      const startMs = m.start.getTime();
      const endMs = m.end.getTime();
      let freeTrial = 0;
      let paid = 0;
      for (const sub of windowSubscriptions) {
        const t = new Date(sub.createdAt).getTime();
        if (t >= startMs && t <= endMs) {
          if (sub.plan?.isFreeTrial) freeTrial += 1;
          else paid += 1;
        }
      }
      return {
        month: m.label,
        totalSubscriptions: freeTrial + paid,
        freeTrial,
        paid,
      };
    });

    const activePaidUserIds = new Set();
    const activeTrialUserIds = new Set();
    const expiringSoonUserIds = new Set();
    for (const s of activeSubscriptions) {
      if (s.plan?.isFreeTrial) {
        activeTrialUserIds.add(s.userId);
      } else {
        activePaidUserIds.add(s.userId);
      }
      if (new Date(s.expiresAt) <= in7DaysIST) {
        expiringSoonUserIds.add(s.userId);
      }
    }
    // Active Free Trial count excludes users who already have an active paid subscription
    for (const paidUid of activePaidUserIds) {
      activeTrialUserIds.delete(paidUid);
    }

    const todayAttendanceCount = new Set(todayAttendanceRows.map((a) => a.userId)).size;

    let monthInr = 0;
    let monthUsd = 0;
    let todayInr = 0;
    let todayUsd = 0;
    for (const p of monthPayments) {
      const amt = Number(p.amount) || 0;
      const isUsd = String(p.currency || "").toUpperCase() === "USD";
      const isToday = new Date(p.createdAt) >= todayISTStart;
      if (isUsd) {
        monthUsd += amt;
        if (isToday) todayUsd += amt;
      } else {
        monthInr += amt;
        if (isToday) todayInr += amt;
      }
    }

    const funnelMap = new Map();
    for (const row of inviteGroups) {
      const tpl = row.templateName || "unknown";
      if (!funnelMap.has(tpl)) {
        funnelMap.set(tpl, {
          templateName: tpl,
          total: 0,
          SENT: 0,
          ACCEPTED: 0,
          SHARED: 0,
          DECLINED: 0,
        });
      }
      const bucket = funnelMap.get(tpl);
      const c = row._count?._all || 0;
      bucket.total += c;
      if (row.status in bucket) {
        bucket[row.status] += c;
      }
    }
    const campaignFunnel = Array.from(funnelMap.values()).map((b) => ({
      ...b,
      confirmedCount: b.ACCEPTED + b.SHARED,
      confirmationRate: b.total > 0 ? Math.round(((b.ACCEPTED + b.SHARED) / b.total) * 1000) / 10 : 0,
    }));

    return res.json({
      userGrowth,
      subscriptionGrowth,
      summary: {
        totalUsers,
        activePaidSubscribers: activePaidUserIds.size,
        activeFreeTrials: activeTrialUserIds.size,
        expiringIn7Days: expiringSoonUserIds.size,
        blockedUsers,
        todayAttendanceCount,
        revenue: { monthInr, monthUsd, todayInr, todayUsd },
      },
      campaignFunnel,
    });
  } catch (error) {
    console.error('Analytics fetch error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};

export const getUserDetails = async (req, res) => {
  try {

    const { userId } = req.params;
    const user = await prisma.user.findUnique({
      where: {
        id: userId
      },
      include: {
        referredBy: true,
        subscription: {
          orderBy: { createdAt: "desc" },
          include: {
            plan: true,
          },
        },
        referrals: true,
        attendance: {
          where: { attended: true },
          orderBy: [
            { attendedAt: "desc" },
            { createdAt: "desc" },
          ],
          include: {
            yogaClass: {
              select: {
                id: true,
                title: true,
                focusArea: true,
                date: true,
              },
            },
          },
        },
        trialRestartInvites: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      }
      
    })

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ user });
  } catch (error) {
    console.error("❌ Error in getAllUsers:", error.message);
    res.status(500).json({ message: "Failed to fetch users" });
  }
}

export const removeUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Safety check: Prevent admin from deleting their own account
    if (req.user?.id === userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own logged-in admin account.",
      });
    }

    await prisma.$transaction(async (tx) => {
      // 1. Delete all attendance records associated with this user
      await tx.attendance.deleteMany({
        where: { userId },
      });

      // 2. Delete all payments associated with this user
      await tx.payment.deleteMany({
        where: { userId },
      });

      // 3. Delete all subscriptions associated with this user
      await tx.subscription.deleteMany({
        where: { userId },
      });

      // 4. Delete blogs authored by this user
      await tx.blog.deleteMany({
        where: { authorId: userId },
      });

      // 5. Unlink referred users (users who were referred by this user)
      await tx.user.updateMany({
        where: { referredById: userId },
        data: { referredById: null },
      });

      // 6. Delete the user
      await tx.user.delete({
        where: { id: userId },
      });
    });

    return res.status(200).json({
      success: true,
      id: user.id,
      message: `User ${user.name} deleted successfully`,
    });
  } catch (error) {
    console.error("❌ Error in removeUser:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete user",
      details: error.message,
    });
  }
};


export const downloadAttendance = async (req, res) => {
  try {
    const { 
      usertype = "ALL", 
      startDate, 
      endDate, 
      userStartDate, 
      userEndDate, 
      attendanceStartDate, 
      attendanceEndDate 
    } = req.query;

    // Normalize parameter names for backward compatibility:
    // Filter 1: User cohort window (defaults to startDate/endDate if userStartDate/userEndDate are not passed)
    const uStartStr = userStartDate || startDate;
    const uEndStr = userEndDate || endDate;

    // Filter 2: Attendance tracking cutoff (defaults to user cohort end date if not specified)
    const aEndStr = attendanceEndDate || uEndStr;
    const aStartStr = attendanceStartDate || uStartStr;

    // Parse date boundaries into strict IST (+05:30) timestamps.
    // Setting uStart/aStart to 00:00:00 and uEnd/aEnd to 23:59:59.999 IST ensures full-day coverage.
    const uStart = uStartStr ? new Date(`${uStartStr}T00:00:00+05:30`) : null;
    const uEnd = uEndStr ? new Date(`${uEndStr}T23:59:59.999+05:30`) : null;
    const aStart = aStartStr ? new Date(`${aStartStr}T00:00:00+05:30`) : null;
    const aEnd = aEndStr ? new Date(`${aEndStr}T23:59:59.999+05:30`) : null;

    const now = new Date();

    // =========================================================================
    // ⚡ STEP 1: DATABASE-LEVEL FILTERING (Indexed SQL Queries via Prisma)
    // Avoids loading all users into Node.js RAM; lets MySQL filter with indexes.
    // =========================================================================
    const userWhere = {
      role: usertype === "ADMIN" ? "ADMIN" : { not: "ADMIN" }
    };

    // Helper: builds Prisma subscription condition for active status / date window.
    // Checks both startDate and createdAt within [uStart, uEnd] to accurately match
    // users who registered in that date range (free trials start tomorrow upon signup).
    const activeSubCondition = (isTrial) => {
      const cond = { plan: { isFreeTrial: isTrial } };
      if (uStart || uEnd) {
        // User registration / subscription start must lie strictly during [uStart, uEnd]
        cond.OR = [
          {
            startDate: {
              ...(uStart && { gte: uStart }),
              ...(uEnd && { lte: uEnd }),
            }
          },
          {
            createdAt: {
              ...(uStart && { gte: uStart }),
              ...(uEnd && { lte: uEnd }),
            }
          }
        ];
      } else {
        // Default to currently active if no cohort date filter is provided
        cond.status = "active";
        cond.expiresAt = { gte: now };
      }
      return cond;
    };

    if (usertype === "Active-Free-Trial") {
      userWhere.subscription = {
        some: activeSubCondition(true),
        none: {
          plan: { isFreeTrial: false },
          status: "active",
          expiresAt: { gte: now }
        }, // Exclude users who converted to an active paid plan
      };
    } else if (usertype === "Active-Subscribers") {
      userWhere.subscription = {
        some: activeSubCondition(false),
      };
    } else if (usertype === "Inactive-Free-Trial") {
      userWhere.subscription = {
        some: {
          plan: { isFreeTrial: true },
          ...(uStart || uEnd ? {
            OR: [
              {
                startDate: {
                  ...(uStart && { gte: uStart }),
                  ...(uEnd && { lte: uEnd }),
                }
              },
              {
                createdAt: {
                  ...(uStart && { gte: uStart }),
                  ...(uEnd && { lte: uEnd }),
                }
              }
            ]
          } : {})
        },
        none: { expiresAt: { gte: uEnd || now } }, // Has trial, but none active
      };
    } else if (usertype === "Inactive-Subscribers" || usertype === "Inactive-Subscriber") {
      userWhere.subscription = {
        some: {
          plan: { isFreeTrial: false },
          ...(uStart || uEnd ? {
            OR: [
              {
                startDate: {
                  ...(uStart && { gte: uStart }),
                  ...(uEnd && { lte: uEnd }),
                }
              },
              {
                createdAt: {
                  ...(uStart && { gte: uStart }),
                  ...(uEnd && { lte: uEnd }),
                }
              }
            ]
          } : {})
        },
        none: { expiresAt: { gte: uEnd || now } }, // Has paid plan, but none active
      };
    } else if (usertype === "Blocked-Users") {
      userWhere.messagesBlock = true;
    } else if (usertype === "New-Users") {
      userWhere.subscription = { none: {} };
      if (uStart || uEnd) {
        userWhere.createdAt = {
          ...(uStart && { gte: uStart }),
          ...(uEnd && { lte: uEnd }),
        };
      }
    } else if (usertype === "ALL" && (uStart || uEnd)) {
      userWhere.OR = [
        {
          createdAt: {
            ...(uStart && { gte: uStart }),
            ...(uEnd && { lte: uEnd }),
          }
        },
        {
          subscription: {
            some: {
              OR: [
                {
                  startDate: {
                    ...(uStart && { gte: uStart }),
                    ...(uEnd && { lte: uEnd }),
                  }
                },
                {
                  createdAt: {
                    ...(uStart && { gte: uStart }),
                    ...(uEnd && { lte: uEnd }),
                  }
                }
              ]
            }
          }
        }
      ];
    }

    // Query ONLY the matched cohort from MySQL with lean field selection
    const users = await prisma.user.findMany({
      where: userWhere,
      select: {
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
        createdAt: true,
        subscription: {
          orderBy: { createdAt: "desc" },
          take: 1, // Retrieve latest subscription for plan labels and active dates
          select: {
            startDate: true,
            expiresAt: true,
            plan: { 
              select: { 
                name: true, 
                isFreeTrial: true 
              } 
            }
          }
        }
      },
      orderBy: { createdAt: "asc" },
    });

    if (users.length === 0) {
      return res.status(404).json({
        error: "No users found matching the selected user criteria and duration."
      });
    }

    // =========================================================================
    // ⚡ STEP 2: LEAN ATTENDANCE QUERY (Selective Fields, No Redundant Joins)
    // Pulls only the attendance records for the matched user IDs within cutoff
    // =========================================================================
    const userIDs = users.map(u => u.id);
    const attendanceWhere = { userId: { in: userIDs } };

    if (aStart || aEnd) {
      attendanceWhere.yogaClass = {
        date: {
          ...(aStart && { gte: aStart }),
          ...(aEnd && { lte: aEnd }),
        }
      };
    }

    const attendanceRecords = await prisma.attendance.findMany({
      where: attendanceWhere,
      select: {
        userId: true,
        attended: true,
        attendedAt: true,
        createdAt: true,
        yogaClass: {
          select: { date: true }
        }
      },
      orderBy: [
        { yogaClass: { date: "asc" } },
        { attendedAt: "asc" },
        { createdAt: "asc" }
      ]
    });

    if (attendanceRecords.length === 0) {
      return res.status(404).json({
        error: "No attendance records found for the selected users and date range."
      });
    }

    // =========================================================================
    // ⚡ STEP 3: O(1) HASH MAP GROUPING (Eliminates O(N*M) Quadratic Bottleneck)
    // Pre-indexes attendance records by userId in a single O(M) pass.
    // =========================================================================
    const datesSet = new Set();
    const attendanceByUser = new Map();

    for (const record of attendanceRecords) {
      const dateStr = getISTDateString(record.yogaClass.date);
      datesSet.add(dateStr);

      let userRecords = attendanceByUser.get(record.userId);
      if (!userRecords) {
        userRecords = { totalPresent: 0, byDate: {}, timesByDate: {} };
        attendanceByUser.set(record.userId, userRecords);
      }

      if (record.attended) {
        const joinTime = formatISTTime(record.attendedAt || record.createdAt);

        // Only increment totalPresent once per calendar day (deduplicate multiple classes in a single day)
        if (userRecords.byDate[dateStr] !== "Present") {
          userRecords.totalPresent += 1;
          userRecords.byDate[dateStr] = "Present";
          userRecords.timesByDate[dateStr] = joinTime ? [joinTime] : [];
        } else if (joinTime && !userRecords.timesByDate[dateStr].includes(joinTime)) {
          // If already marked present today from another slot, append this slot's joining time
          userRecords.timesByDate[dateStr].push(joinTime);
        }
      } else if (!userRecords.byDate[dateStr]) {
        userRecords.byDate[dateStr] = "Absent";
      }
    }

    // Unique sorted class dates for CSV column headers
    const uniqueDates = Array.from(datesSet).sort();

    // =========================================================================
    // ⚡ STEP 4: BUILD CSV DATA (O(N) Rapid Linear Mapping)
    // Fast O(1) hash map lookup for each user; fills absent/empty days cleanly.
    // =========================================================================
    const attendanceData = users.map(user => {
      const userData = attendanceByUser.get(user.id) || { totalPresent: 0, byDate: {}, timesByDate: {} };
      const latestSub = user.subscription?.[0];
      const planName = latestSub?.plan?.name || (latestSub?.plan?.isFreeTrial ? "Free Trial" : "N/A");
      const userTypeLabel = latestSub?.plan?.isFreeTrial ? "Free Trial" : (latestSub ? "Subscriber" : "Registered User");

      // Populate each date column: "Present (06:00 AM)" or "Present (06:00 AM, 07:46 PM)", "Absent", or "-"
      const dateColumns = {};
      for (const d of uniqueDates) {
        const status = userData.byDate[d];
        if (status === "Present") {
          const times = userData.timesByDate?.[d];
          dateColumns[d] = times && times.length > 0 
            ? `Present (${times.join(", ")})` 
            : "Present";
        } else {
          dateColumns[d] = status || "-";
        }
      }

      return {
        Name: user.name || "N/A",
        Phone: user.phoneNumber,
        Email: user.email || "N/A",
        "Registration Date": formatISTDate(user.createdAt),
        "Plan Start Date": latestSub?.startDate ? formatISTDate(latestSub.startDate) : "-",
        "Plan Expiry Date": latestSub?.expiresAt ? formatISTDate(latestSub.expiresAt) : "-",
        "User Type": userTypeLabel,
        "Plan Name": planName,
        "Total Attendance": userData.totalPresent,
        ...dateColumns,
      };
    });

    // Final CSV Header Ordering
    const fields = [
      "Name",
      "Phone",
      "Email",
      "Registration Date",
      "Plan Start Date",
      "Plan Expiry Date",
      "User Type",
      "Plan Name",
      "Total Attendance",
      ...uniqueDates
    ];

    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(attendanceData);

    // Dynamic descriptive filename
    const filename = `attendance_${usertype}_${uStartStr || 'all'}_to_${aEndStr || 'latest'}.csv`;
    res.header("Content-Type", "text/csv");
    res.attachment(filename);
    return res.send(csv);

  } catch (err) {
    console.error("Error in downloadAttendance:", err);
    return res.status(500).json({
      error: "Failed to download attendance.",
      details: err.message,
    });
  }
};

// High-performance reusable DateTimeFormatters (instantiated once to prevent GC overhead on large datasets)
const istDateStringFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const istDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const istTimeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

/**
 * Helper: Converts any date to a standard YYYY-MM-DD string in Asia/Kolkata (IST).
 * Prevents morning class timestamps (e.g. 5:00 AM IST) from shifting to the previous UTC day.
 */
function getISTDateString(date) {
  if (!date) return "";
  try {
    return istDateStringFormatter.format(new Date(date));
  } catch {
    return "";
  }
}

/**
 * Helper: Formats a Date object into a readable DD/MM/YYYY string in Asia/Kolkata (IST).
 */
function formatISTDate(date) {
  if (!date) return "";
  try {
    return istDateFormatter.format(new Date(date));
  } catch {
    return "";
  }
}

/**
 * Helper: Formats an attendance timestamp into a readable 12-hour IST time (e.g. "06:00 AM").
 */
function formatISTTime(date) {
  if (!date) return "";
  try {
    return istTimeFormatter.format(new Date(date));
  } catch {
    return "";
  }
}

/**
 * Helper: Extracts unique sorted dates (YYYY-MM-DD in IST) from an array of attendance records.
 */
function getUniqueDates(records) {
  const dates = new Set();
  records.forEach(r => {
    if (r.yogaClass?.date) {
      dates.add(getISTDateString(r.yogaClass.date));
    }
  });
  return Array.from(dates).sort();
}

// =========================================================================
// 🚫 BLOCKED USERS LIST & UNBLOCK MANAGEMENT
// =========================================================================

/**
 * GET /api/admin/blocked-users
 * Fast indexed query fetching only users with messagesBlock = true.
 */
export const getBlockedUsers = async (req, res) => {
  try {
    const search = String(req.query.search || "").trim();

    const where = {
      messagesBlock: true,
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { phoneNumber: { contains: search } },
              { email: { contains: search } },
            ],
          }
        : {}),
    };

    const blockedUsers = await prisma.user.findMany({
      where,
      orderBy: [{ messagesBlockedAt: "desc" }, { updatedAt: "desc" }],
      select: {
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
        messagesBlock: true,
        messagesBlockedAt: true,
        createdAt: true,
        subscription: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            id: true,
            status: true,
            startDate: true,
            expiresAt: true,
            plan: {
              select: {
                name: true,
                isFreeTrial: true,
              },
            },
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      total: blockedUsers.length,
      users: blockedUsers,
    });
  } catch (error) {
    console.error("Error fetching blocked users:", error);
    return res.status(500).json({ error: "Failed to fetch blocked users" });
  }
};

async function updateUserMessageBlockState(userId, nextBlockedState) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      messagesBlock: nextBlockedState,
      messagesBlockedAt: nextBlockedState ? new Date() : null,
    },
    select: {
      id: true,
      name: true,
      phoneNumber: true,
      messagesBlock: true,
      messagesBlockedAt: true,
    },
  });
}

/**
 * PATCH /api/admin/blocked-users/:userId/unblock
 * Re-enables automated WhatsApp messages for a blocked user.
 */
export const unblockUserMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const updated = await updateUserMessageBlockState(userId, false);

    return res.status(200).json({
      success: true,
      message: `${updated.name || "User"} has been unblocked from messaging restrictions.`,
      user: updated,
    });
  } catch (error) {
    console.error("Error unblocking user:", error);
    if (error.code === "P2025") {
      return res.status(404).json({ error: "User not found" });
    }
    return res.status(500).json({ error: "Failed to unblock user" });
  }
};

/**
 * PATCH /api/admin/user/:userId/message-block
 * Toggles (or sets) messagesBlock status for any user from the Admin Dashboard.
 */
export const toggleUserMessageBlock = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const existing = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, messagesBlock: true },
    });

    if (!existing) {
      return res.status(404).json({ error: "User not found" });
    }

    const nextState =
      typeof req.body?.messagesBlock === "boolean"
        ? req.body.messagesBlock
        : !existing.messagesBlock;

    const updated = await updateUserMessageBlockState(userId, nextState);

    return res.status(200).json({
      success: true,
      message: updated.messagesBlock
        ? `Messages blocked for ${updated.name || "user"}.`
        : `Messages enabled for ${updated.name || "user"}.`,
      user: updated,
    });
  } catch (error) {
    console.error("Error toggling user message block:", error);
    return res.status(500).json({ error: "Failed to update message block status" });
  }
};

/**
 * PATCH /api/admin/users/bulk-message-block
 * Bulk sets messagesBlock for multiple selected users.
 */
export const bulkToggleMessageBlock = async (req, res) => {
  try {
    const { userIds, messagesBlock } = req.body || {};
    if (!Array.isArray(userIds) || userIds.length === 0 || typeof messagesBlock !== "boolean") {
      return res.status(400).json({ error: "userIds array and boolean messagesBlock are required" });
    }

    const result = await prisma.user.updateMany({
      where: { id: { in: userIds } },
      data: {
        messagesBlock,
        messagesBlockedAt: messagesBlock ? new Date() : null,
      },
    });

    return res.status(200).json({
      success: true,
      updatedCount: result.count,
      message: messagesBlock
        ? `Blocked WhatsApp messages for ${result.count} user(s).`
        : `Unblocked WhatsApp messages for ${result.count} user(s).`,
    });
  } catch (error) {
    console.error("Error in bulkToggleMessageBlock:", error);
    return res.status(500).json({ error: "Failed to bulk update message block status" });
  }
};

/**
 * PATCH /api/admin/user/:userId
 * Updates basic profile fields (name, email, phoneNumber, role) for a user.
 */
export const updateUserAdmin = async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email, phoneNumber, role } = req.body || {};

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const updateData = {};
    if (typeof name === "string" && name.trim()) updateData.name = name.trim();
    if (typeof email === "string") updateData.email = email.trim() || null;
    if (typeof phoneNumber === "string" && phoneNumber.trim()) updateData.phoneNumber = phoneNumber.trim();
    if (role === "USER" || role === "ADMIN") updateData.role = role;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: "No valid fields provided to update" });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        referredBy: true,
        subscription: {
          orderBy: { createdAt: "desc" },
          include: { plan: true },
        },
        referrals: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "User details updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    if (error.code === "P2002") {
      return res.status(409).json({ error: "Phone number already belongs to another user" });
    }
    if (error.code === "P2025") {
      return res.status(404).json({ error: "User not found" });
    }
    return res.status(500).json({ error: "Failed to update user details" });
  }
};

/**
 * PATCH /api/admin/subscription/:subscriptionId/extend
 * Extends a subscription's expiresAt by `extraDays` or updates its `status`.
 */
export const extendUserSubscription = async (req, res) => {
  try {
    const { subscriptionId } = req.params;
    const { extraDays = 0, status } = req.body || {};
    const daysToAdd = Number.parseInt(extraDays, 10) || 0;

    const existing = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: { plan: true },
    });

    if (!existing) {
      return res.status(404).json({ error: "Subscription not found" });
    }

    const updateData = {};
    if (daysToAdd !== 0) {
      const baseExpiry = new Date(existing.expiresAt);
      const nextExpiry = new Date(baseExpiry.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
      updateData.expiresAt = nextExpiry;
      updateData.extraDays = (existing.extraDays || 0) + daysToAdd;
    }
    if (status === "active" || status === "inactive") {
      updateData.status = status;
    }

    const updated = await prisma.subscription.update({
      where: { id: subscriptionId },
      data: updateData,
      include: { plan: true },
    });

    return res.status(200).json({
      success: true,
      message: daysToAdd ? `Subscription extended by ${daysToAdd} day(s).` : "Subscription updated.",
      subscription: updated,
    });
  } catch (error) {
    console.error("Error extending subscription:", error);
    return res.status(500).json({ error: "Failed to update subscription" });
  }
};

/**
 * POST /api/admin/user/:userId/subscription
 * Manually assigns a plan to a user (e.g., offline payment or complimentary access).
 */
export const assignUserPlan = async (req, res) => {
  try {
    const { userId } = req.params;
    const { planId, startDate: rawStartDate } = req.body || {};

    if (!userId || !planId) {
      return res.status(400).json({ error: "userId and planId are required" });
    }

    const [user, plan] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { id: true } }),
      prisma.plan.findUnique({ where: { id: planId } }),
    ]);

    if (!user) return res.status(404).json({ error: "User not found" });
    if (!plan) return res.status(404).json({ error: "Plan not found" });

    const istToday = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const startDay = rawStartDate ? String(rawStartDate).slice(0, 10) : istToday;
    const startDate = new Date(`${startDay}T01:00:00+05:30`);
    if (Number.isNaN(startDate.getTime())) {
      return res.status(400).json({ error: "Invalid start date" });
    }

    const durationDays =
      plan.durationType === "MONTH" ? (plan.duration || 1) * 30 : plan.duration || 14;
    const expiryBase = new Date(startDate.getTime() + Math.max(1, durationDays - 1) * 24 * 60 * 60 * 1000);
    const expiryDay = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(expiryBase);
    const expiresAt = new Date(`${expiryDay}T21:00:00+05:30`);

    const subscription = await prisma.subscription.create({
      data: {
        userId: user.id,
        planId: plan.id,
        startDate,
        baseDuration: durationDays,
        expiresAt,
        status: "active",
      },
      include: { plan: true },
    });

    return res.status(201).json({
      success: true,
      message: `${plan.name} assigned starting ${startDay}.`,
      subscription,
    });
  } catch (error) {
    console.error("Error assigning user plan:", error);
    return res.status(500).json({ error: "Failed to assign plan" });
  }
};
