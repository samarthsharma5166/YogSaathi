import { prisma } from "../db/db.js";
import { subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { Parser } from 'json2csv';

// ----------Get All Users----------
export const getAllUsersAdmin = async (req, res) => {
  try {
    const { usertype = "ALL", startDate, endDate } = req.query;
    const now = new Date();

    const whereClause = {};
    if (startDate && endDate) {
      whereClause.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    // 1. Fetch all users with their subscriptions
    const allUsers = await prisma.user.findMany({
      where: whereClause,
      include: {
        subscription: {
          orderBy: { createdAt: 'desc' },
          include: { plan: true },
        },
      },
    });

    // 2. Fetch Dietician Leads
    const dieticianLeads = await prisma.dieticianLead.findMany({
      where: startDate && endDate ? {
        createdAt: {
          gte: new Date(startDate),
          lte: new Date(endDate)
        }
      } : {}
    });

    // 3. Fetch Paid Dietician Registrations
    const paidDieticianRegistrations = await prisma.dieticianSessionRegistration.findMany({
      where: { status: "PAID" },
      select: { phone: true, email: true },
    });
    const dieticianPhones = new Set(paidDieticianRegistrations.map(r => r.phone).filter(Boolean));
    const cleanDieticianPhones = new Set(paidDieticianRegistrations.map(r => r.phone?.replace(/^\+91/, "")).filter(Boolean));
    const dieticianEmails = new Set(paidDieticianRegistrations.map(r => r.email?.toLowerCase()).filter(Boolean));

    const isDieticianMatch = (user) => {
      const userPhone = user.phoneNumber;
      const cleanPhone = userPhone ? userPhone.replace(/^\+91/, "") : null;
      const userEmail = user.email ? user.email.toLowerCase() : null;

      return (
        (userPhone && (dieticianPhones.has(userPhone) || dieticianPhones.has(`+91${userPhone}`))) ||
        (cleanPhone && cleanDieticianPhones.has(cleanPhone)) ||
        (userEmail && dieticianEmails.has(userEmail))
      );
    };

    // 4. Categorize users and build counts
    const categorized = {
      "ALL": allUsers,
      "ADMIN": [],
      "Active-Free-Trial": [],
      "Inactive-Free-Trial": [],
      "Active-Subscribers": [],
      "Inactive-Subscribers": [],
      "Active-Trial-And-Subscribers": [],
      "Blocked-Users": [],
      "Dietician-Registrants": [],
      "Free-Trial-And-Dietician-Registrants": [],
      "Dietician-Leads": dieticianLeads.map(lead => ({
        id: lead.id,
        name: lead.name,
        phoneNumber: lead.mobile,
        email: null,
        role: "USER",
        subscription: []
      })),
    };

    for (const user of allUsers) {
      if (user.role === "ADMIN") {
        categorized["ADMIN"].push(user);
      }

      // In Admin Dashboard Manage Users: include all current and upcoming paid subscribers (expiresAt >= now)
      const activePaidSub = user.subscription?.find(s => 
        !s.plan.isFreeTrial && 
        (s.status === "active" || !s.status) && 
        new Date(s.expiresAt) >= now
      );
      // In Admin Dashboard Manage Users: include all current and upcoming free trial users (expiresAt >= now)
      const activeTrialSub = user.subscription?.find(s => 
        s.plan.isFreeTrial && 
        (s.status === "active" || !s.status) && 
        new Date(s.expiresAt) >= now
      );
      const hasTrial = user.subscription?.some(s => s.plan.isFreeTrial);
      const hasPaid = user.subscription?.some(s => !s.plan.isFreeTrial);

      if (activeTrialSub && !activePaidSub) {
        categorized["Active-Free-Trial"].push(user);
      }
      if (hasTrial && !activeTrialSub && !activePaidSub) {
        categorized["Inactive-Free-Trial"].push(user);
      }
      if (activePaidSub) {
        categorized["Active-Subscribers"].push(user);
      }
      if (hasPaid && !activePaidSub) {
        categorized["Inactive-Subscribers"].push(user);
      }
      if (activeTrialSub || activePaidSub) {
        categorized["Active-Trial-And-Subscribers"].push(user);
      }
      if (user.messagesBlock) {
        categorized["Blocked-Users"].push(user);
      }

      if (isDieticianMatch(user)) {
        categorized["Dietician-Registrants"].push(user);
        if (hasTrial) {
          categorized["Free-Trial-And-Dietician-Registrants"].push(user);
        }
      }
    }

    const counts = {
      "ALL": categorized["ALL"].length,
      "ADMIN": categorized["ADMIN"].length,
      "Active-Free-Trial": categorized["Active-Free-Trial"].length,
      "Inactive-Free-Trial": categorized["Inactive-Free-Trial"].length,
      "Active-Subscribers": categorized["Active-Subscribers"].length,
      "Inactive-Subscribers": categorized["Inactive-Subscribers"].length,
      "Active-Trial-And-Subscribers": categorized["Active-Trial-And-Subscribers"].length,
      "Blocked-Users": categorized["Blocked-Users"].length,
      "Dietician-Registrants": categorized["Dietician-Registrants"].length,
      "Free-Trial-And-Dietician-Registrants": categorized["Free-Trial-And-Dietician-Registrants"].length,
      "Dietician-Leads": categorized["Dietician-Leads"].length,
    };

    // Normalize usertype for singular/plural
    const normalizedType = usertype === "Inactive-Subscriber" ? "Inactive-Subscribers" : usertype;
    const users = categorized[normalizedType] || categorized["ALL"];

    return res.status(200).json({ success: true, users, counts });
  } catch (err) {
    console.error("Error in getAllUsersAdmin:", err);
    res.status(500).json({
      error: "Failed to fetch users.",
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
          plan: {
            isFreeTrial: false,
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

// ----------Get Analytics----------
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
    }).reverse(); // To make it chronological

    const userGrowth = [];
    const subscriptionGrowth = [];

    for (const month of months) {
      const usersCount = await prisma.user.count({
        where: {
          createdAt: {
            gte: month.start,
            lte: month.end,
          },
        },
      });

      const subscriptions = await prisma.subscription.findMany({
        where: {
          createdAt: {
            gte: month.start,
            lte: month.end,
          },
        },
        include: {
          plan: true,
        },
      });

      const freeTrialCount = subscriptions.filter(sub => sub.plan.isFreeTrial).length;
      const paidCount = subscriptions.filter(sub => !sub.plan.isFreeTrial).length;

      userGrowth.push({
        month: month.label,
        usersRegistered: usersCount,
      });

      subscriptionGrowth.push({
        month: month.label,
        totalSubscriptions: subscriptions.length,
        freeTrial: freeTrialCount,
        paid: paidCount,
      });
    }

    return res.json({
      userGrowth,
      subscriptionGrowth,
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
          include: {
            plan: true,
          },
        },
        referrals: true,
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
