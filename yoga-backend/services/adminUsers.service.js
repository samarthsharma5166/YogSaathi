import { prisma } from "../db/db.js";

export const VALID_DATE_FIELDS = new Set([
  "userCreatedAt",
  "subscriptionStartDate",
  "subscriptionEndDate",
  "subscriptionConfirmedAt",
]);

function getISTDateString(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/**
 * Parses YYYY-MM-DD strings into full-day IST (+05:30) UTC Date bounds.
 * Supports single-sided filtering (startDate only or endDate only) as well as ranges.
 */
export function parseISTDateBounds(startDate, endDate) {
  const cleanStart = String(startDate || "").trim();
  const cleanEnd = String(endDate || "").trim();

  let rangeStart = null;
  let rangeEnd = null;

  if (cleanStart) {
    const parsed = new Date(`${cleanStart}T00:00:00+05:30`);
    if (!Number.isNaN(parsed.getTime())) {
      rangeStart = parsed;
    }
  }

  if (cleanEnd) {
    const parsed = new Date(`${cleanEnd}T23:59:59.999+05:30`);
    if (!Number.isNaN(parsed.getTime())) {
      rangeEnd = parsed;
    }
  }

  return { rangeStart, rangeEnd };
}

function isWithinDateBounds(dateVal, rangeStart, rangeEnd) {
  if (!rangeStart && !rangeEnd) return true;
  if (!dateVal) return false;
  const time = new Date(dateVal).getTime();
  if (Number.isNaN(time)) return false;
  if (rangeStart && time < rangeStart.getTime()) return false;
  if (rangeEnd && time > rangeEnd.getTime()) return false;
  return true;
}

function getSubscriptionDateKey(dateField) {
  switch (dateField) {
    case "subscriptionStartDate":
      return "startDate";
    case "subscriptionEndDate":
      return "expiresAt";
    case "subscriptionConfirmedAt":
      return "createdAt";
    default:
      return null;
  }
}

export function formatISTDate(value, withTime = false) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", hour12: true } : {}),
  }).format(d);
}

function matchesPlanFilter(sub, planFilter) {
  if (!sub) return false;
  if (!planFilter || planFilter === "ALL") return true;
  const isTrial = Boolean(sub.plan?.isFreeTrial);
  const duration = Number(sub.plan?.duration ?? sub.baseDuration ?? 0);

  switch (planFilter) {
    case "FREE_TRIAL":
      return isTrial;
    case "PAID_ANY":
      return !isTrial;
    case "PAID_1M":
      return !isTrial && duration === 1;
    case "PAID_3M":
      return !isTrial && duration === 3;
    case "PAID_6M":
      return !isTrial && duration === 6;
    case "PAID_12M":
      return !isTrial && duration === 12;
    default:
      return sub.planId === planFilter || sub.plan?.id === planFilter;
  }
}

function matchesExpiryWindow(subs, expiryWindow, now) {
  if (!expiryWindow || expiryWindow === "ALL") return true;
  const match = String(expiryWindow).match(/^(expiring|expired)_(\d+)$/);
  if (!match) return true;

  const mode = match[1];
  const days = Number(match[2]);
  const todayIST = getISTDateString(now);

  if (mode === "expiring") {
    const endDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const endIST = getISTDateString(endDate);
    const winStart = now.getTime();
    const winEnd = new Date(`${endIST}T23:59:59.999+05:30`).getTime();
    return subs.some((s) => {
      const exp = new Date(s.expiresAt).getTime();
      return (s.status === "active" || !s.status) && exp >= winStart && exp <= winEnd;
    });
  }

  // expired_N: latest expiration was within the last N days and user currently has no active sub >= now
  const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const startIST = getISTDateString(startDate);
  const winStart = new Date(`${startIST}T00:00:00+05:30`).getTime();
  const winEnd = now.getTime();
  const hasCurrentActive = subs.some(
    (s) => (s.status === "active" || !s.status) && new Date(s.expiresAt).getTime() >= winEnd
  );
  if (hasCurrentActive) return false;
  return subs.some((s) => {
    const exp = new Date(s.expiresAt).getTime();
    return exp >= winStart && exp <= winEnd;
  });
}

function matchesLifecycle(subs, lifecycle, now) {
  if (!lifecycle || lifecycle === "ALL") return true;
  const nowMs = now.getTime();
  if (lifecycle === "NONE") return subs.length === 0;
  if (lifecycle === "UPCOMING") {
    return subs.some(
      (s) =>
        (s.status === "active" || !s.status) &&
        new Date(s.startDate).getTime() > nowMs &&
        new Date(s.expiresAt).getTime() >= nowMs
    );
  }
  if (lifecycle === "RUNNING") {
    return subs.some(
      (s) =>
        (s.status === "active" || !s.status) &&
        new Date(s.startDate).getTime() <= nowMs &&
        new Date(s.expiresAt).getTime() >= nowMs
    );
  }
  if (lifecycle === "EXPIRED") {
    return (
      subs.length > 0 &&
      subs.every((s) => new Date(s.expiresAt).getTime() < nowMs)
    );
  }
  return true;
}

function matchesAttendanceRange(attendanceCount, attendanceRange) {
  if (!attendanceRange || attendanceRange === "ALL") return true;
  switch (attendanceRange) {
    case "0":
      return attendanceCount === 0;
    case "1_3":
      return attendanceCount >= 1 && attendanceCount <= 3;
    case "4_9":
      return attendanceCount >= 4 && attendanceCount <= 9;
    case "10_PLUS":
      return attendanceCount >= 10;
    default:
      return true;
  }
}

function matchesInviteStatus(latestInvite, inviteStatus) {
  if (!inviteStatus || inviteStatus === "ALL") return true;
  if (inviteStatus === "NO_INVITE") return !latestInvite;
  if (inviteStatus === "ANY_INVITE") return Boolean(latestInvite);
  return latestInvite?.status === inviteStatus;
}

function matchesReferralFilter(user, referralFilter) {
  if (!referralFilter || referralFilter === "ALL") return true;
  if (referralFilter === "REFERRED") return Boolean(user.referredById);
  if (referralFilter === "DIRECT") return !user.referredById;
  if (referralFilter === "TOP_REFERRERS") return (user.referralPoints || 0) >= 1;
  return true;
}

/**
 * Fetches, filters (by category, subscription/user date bounds, advanced filters, and search),
 * sorts, and paginates admin users along with accurate category counts.
 */
export async function queryAdminUsers({
  db = prisma,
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
  excludeBlocked = false,
  sortBy = "newest",
  search = "",
  page = 1,
  limit = 25,
  paginate = true,
  now = new Date(),
} = {}) {
  const safeDateField = VALID_DATE_FIELDS.has(dateField) ? dateField : "userCreatedAt";
  const { rangeStart, rangeEnd } = parseISTDateBounds(startDate, endDate);
  const hasDateFilter = Boolean(rangeStart || rangeEnd);
  const subDateKey = getSubscriptionDateKey(safeDateField);

  const userWhere = {};
  if (hasDateFilter) {
    const dateRangeCondition = {
      ...(rangeStart ? { gte: rangeStart } : {}),
      ...(rangeEnd ? { lte: rangeEnd } : {}),
    };

    if (subDateKey) {
      userWhere.subscription = {
        some: {
          [subDateKey]: dateRangeCondition,
        },
      };
    } else {
      userWhere.createdAt = dateRangeCondition;
    }
  }

  // 1. Fetch matching users with slim select (avoids loading OTPs / unnecessary fields)
  const allUsers = await db.user.findMany({
    where: userWhere,
    select: {
      id: true,
      name: true,
      email: true,
      phoneNumber: true,
      role: true,
      referralCode: true,
      referredById: true,
      referralPoints: true,
      messagesBlock: true,
      messagesBlockedAt: true,
      createdAt: true,
      updatedAt: true,
      referredBy: {
        select: { id: true, name: true },
      },
      subscription: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          planId: true,
          startDate: true,
          expiresAt: true,
          baseDuration: true,
          extraDays: true,
          status: true,
          createdAt: true,
          plan: {
            select: {
              id: true,
              name: true,
              duration: true,
              isFreeTrial: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const scopedUserIds = allUsers.map((u) => u.id).filter(Boolean);

  // 2. Batch fetch unique attendance days + latest TrialRestartInvite for scoped users (zero N+1)
  const [attendanceRows, inviteRows, dieticianLeads, paidDieticianRegistrations] =
    await Promise.all([
      scopedUserIds.length > 0 && db.attendance?.findMany
        ? db.attendance.findMany({
            where: { userId: { in: scopedUserIds }, attended: true },
            select: {
              userId: true,
              attendedAt: true,
              createdAt: true,
              yogaClass: { select: { date: true } },
            },
          })
        : Promise.resolve([]),
      scopedUserIds.length > 0 && db.trialRestartInvite?.findMany
        ? db.trialRestartInvite.findMany({
            where: { userId: { in: scopedUserIds } },
            orderBy: { createdAt: "desc" },
            select: {
              userId: true,
              templateName: true,
              status: true,
              trialStartDate: true,
              respondedAt: true,
              createdAt: true,
            },
          })
        : Promise.resolve([]),
      subDateKey && hasDateFilter
        ? Promise.resolve([])
        : db.dieticianLead.findMany({
            where: hasDateFilter
              ? {
                  createdAt: {
                    ...(rangeStart ? { gte: rangeStart } : {}),
                    ...(rangeEnd ? { lte: rangeEnd } : {}),
                  },
                }
              : {},
          }),
      db.dieticianSessionRegistration.findMany({
        where: { status: "PAID" },
        select: { phone: true, email: true },
      }),
    ]);

  // Build per-user unique IST attendance day sets + last attended timestamp
  const attendanceMap = new Map();
  for (const rec of attendanceRows || []) {
    const dateVal = rec.yogaClass?.date || rec.attendedAt || rec.createdAt;
    if (!dateVal) continue;
    const istDay = getISTDateString(dateVal);
    if (!istDay) continue;
    let entry = attendanceMap.get(rec.userId);
    if (!entry) {
      entry = { days: new Set(), lastAttendedAt: null };
      attendanceMap.set(rec.userId, entry);
    }
    entry.days.add(istDay);
    const ts = new Date(rec.attendedAt || dateVal);
    if (!entry.lastAttendedAt || ts > entry.lastAttendedAt) {
      entry.lastAttendedAt = ts;
    }
  }

  // Build per-user latest TrialRestartInvite map
  const latestInviteMap = new Map();
  for (const inv of inviteRows || []) {
    if (!latestInviteMap.has(inv.userId)) {
      latestInviteMap.set(inv.userId, inv);
    }
  }

  const dieticianPhones = new Set(paidDieticianRegistrations.map((r) => r.phone).filter(Boolean));
  const cleanDieticianPhones = new Set(
    paidDieticianRegistrations.map((r) => r.phone?.replace(/^\+91/, "")).filter(Boolean)
  );
  const dieticianEmails = new Set(
    paidDieticianRegistrations.map((r) => r.email?.toLowerCase()).filter(Boolean)
  );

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

  // Annotate each user with matchedSubscription, attendance stats, and latest campaign invite
  const enrichedUsers = allUsers.map((user) => {
    const subs = user.subscription || [];
    const matchedSubscription =
      subDateKey && hasDateFilter
        ? subs.find(
            (s) =>
              isWithinDateBounds(s[subDateKey], rangeStart, rangeEnd) &&
              matchesPlanFilter(s, planFilter)
          ) || subs.find((s) => isWithinDateBounds(s[subDateKey], rangeStart, rangeEnd)) || subs[0] || null
        : (planFilter !== "ALL" ? subs.find((s) => matchesPlanFilter(s, planFilter)) : null) ||
          subs[0] ||
          null;

    const attEntry = attendanceMap.get(user.id);
    const latestInvite = latestInviteMap.get(user.id) || null;

    return {
      ...user,
      matchedSubscription,
      attendanceCount: attEntry ? attEntry.days.size : 0,
      lastAttendedAt: attEntry?.lastAttendedAt || null,
      latestInvite,
    };
  });

  // Apply date-window double-check + advanced attribute filters
  const hasAdvancedSubFilter =
    (expiryWindow && expiryWindow !== "ALL") ||
    (lifecycle && lifecycle !== "ALL") ||
    (planFilter && planFilter !== "ALL") ||
    (attendanceRange && attendanceRange !== "ALL") ||
    (inviteStatus && inviteStatus !== "ALL") ||
    (referralFilter && referralFilter !== "ALL") ||
    Boolean(excludeBlocked);

  const scopedUsers = enrichedUsers.filter((u) => {
    const subs = u.subscription || [];
    if (subDateKey && hasDateFilter) {
      const hasSubInDateWindow = subs.some((s) =>
        isWithinDateBounds(s[subDateKey], rangeStart, rangeEnd)
      );
      if (!hasSubInDateWindow) return false;
    }
    if (excludeBlocked && u.messagesBlock) return false;
    if (planFilter && planFilter !== "ALL" && !subs.some((s) => matchesPlanFilter(s, planFilter))) {
      return false;
    }
    if (!matchesExpiryWindow(subs, expiryWindow, now)) return false;
    if (!matchesLifecycle(subs, lifecycle, now)) return false;
    if (!matchesAttendanceRange(u.attendanceCount, attendanceRange)) return false;
    if (!matchesInviteStatus(u.latestInvite, inviteStatus)) return false;
    if (!matchesReferralFilter(u, referralFilter)) return false;
    return true;
  });

  // 4. Categorize users and build counts
  const categorized = {
    ALL: scopedUsers,
    ADMIN: [],
    "Active-Free-Trial": [],
    "Inactive-Free-Trial": [],
    "Active-Subscribers": [],
    "Inactive-Subscribers": [],
    "Active-Trial-And-Subscribers": [],
    "Blocked-Users": [],
    "Dietician-Registrants": [],
    "Free-Trial-And-Dietician-Registrants": [],
    "Dietician-Leads": hasAdvancedSubFilter
      ? []
      : dieticianLeads.map((lead) => ({
          id: lead.id,
          name: lead.name,
          phoneNumber: lead.mobile,
          email: null,
          role: "USER",
          subscription: [],
          matchedSubscription: null,
          attendanceCount: 0,
          lastAttendedAt: null,
          latestInvite: null,
          createdAt: lead.createdAt || null,
        })),
  };

  for (const user of scopedUsers) {
    if (user.role === "ADMIN") {
      categorized["ADMIN"].push(user);
    }

    const activePaidSub = user.subscription?.find(
      (s) =>
        !s.plan?.isFreeTrial &&
        (s.status === "active" || !s.status) &&
        new Date(s.expiresAt) >= now
    );
    const activeTrialSub = user.subscription?.find(
      (s) =>
        s.plan?.isFreeTrial &&
        (s.status === "active" || !s.status) &&
        new Date(s.expiresAt) >= now
    );
    const hasTrial = user.subscription?.some((s) => s.plan?.isFreeTrial);
    const hasPaid = user.subscription?.some((s) => !s.plan?.isFreeTrial);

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
    ALL: categorized["ALL"].length,
    ADMIN: categorized["ADMIN"].length,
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

  const normalizedType = usertype === "Inactive-Subscriber" ? "Inactive-Subscribers" : usertype;
  const bucketUsers = categorized[normalizedType] || categorized["ALL"];

  // 5. Search filter (server-side so pagination works across entire dataset)
  const searchLower = String(search || "").trim().toLowerCase();
  const searchedUsers = searchLower
    ? bucketUsers.filter(
        (u) =>
          u.name?.toLowerCase().includes(searchLower) ||
          u.email?.toLowerCase().includes(searchLower) ||
          String(u.phoneNumber || "").toLowerCase().includes(searchLower)
      )
    : bucketUsers;

  // 6. Sorting
  const effectiveSort =
    sortBy && sortBy !== "default"
      ? sortBy
      : subDateKey && hasDateFilter
      ? "matchedSubDateDesc"
      : "newest";

  const sortedUsers = [...searchedUsers].sort((a, b) => {
    const aSub = a.matchedSubscription || a.subscription?.[0] || null;
    const bSub = b.matchedSubscription || b.subscription?.[0] || null;
    switch (effectiveSort) {
      case "matchedSubDateDesc": {
        const aTime = new Date(aSub?.[subDateKey] || a.createdAt || 0).getTime();
        const bTime = new Date(bSub?.[subDateKey] || b.createdAt || 0).getTime();
        return bTime - aTime;
      }
      case "startDateAsc":
        return (
          new Date(aSub?.startDate || Number.MAX_SAFE_INTEGER).getTime() -
          new Date(bSub?.startDate || Number.MAX_SAFE_INTEGER).getTime()
        );
      case "startDateDesc":
        return (
          new Date(bSub?.startDate || 0).getTime() - new Date(aSub?.startDate || 0).getTime()
        );
      case "expiresAtAsc":
        return (
          new Date(aSub?.expiresAt || Number.MAX_SAFE_INTEGER).getTime() -
          new Date(bSub?.expiresAt || Number.MAX_SAFE_INTEGER).getTime()
        );
      case "attendanceDesc":
        return (b.attendanceCount || 0) - (a.attendanceCount || 0);
      case "referralsDesc":
        return (b.referralPoints || 0) - (a.referralPoints || 0);
      case "newest":
      default:
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    }
  });

  const total = sortedUsers.length;
  if (!paginate) {
    return {
      users: sortedUsers,
      counts,
      pagination: {
        page: 1,
        limit: total || 1,
        total,
        totalPages: 1,
      },
    };
  }

  const parsedLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 25, 1), 200);
  const totalPages = Math.max(1, Math.ceil(total / parsedLimit));
  const parsedPage = Math.min(Math.max(Number.parseInt(page, 10) || 1, 1), totalPages);
  const startIdx = (parsedPage - 1) * parsedLimit;
  const pagedUsers = sortedUsers.slice(startIdx, startIdx + parsedLimit);

  return {
    users: pagedUsers,
    counts,
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages,
    },
  };
}

/**
 * Serializes filtered admin users into UTF-8 BOM CSV with IST subscription, attendance, and campaign columns.
 */
export function buildAdminUsersCsv(users = []) {
  const headers = [
    "Name",
    "Phone Number",
    "Email",
    "Role",
    "Plan Name",
    "Plan Type",
    "Subscription Status",
    "Subscription Start Date (IST)",
    "Subscription End Date (IST)",
    "Subscription Confirmed / Created (IST)",
    "Attended Days",
    "Last Attended (IST)",
    "WhatsApp Campaign Status",
    "Account Registered At (IST)",
    "Message Block",
    "Referral Points",
    "Referred By",
  ];

  const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;

  const rows = users.map((u) => {
    const sub = u.matchedSubscription || u.subscription?.[0] || null;
    const planType = sub ? (sub.plan?.isFreeTrial ? "Free Trial" : "Paid") : "None";
    return [
      u.name || "",
      u.phoneNumber || "",
      u.email || "",
      u.role || "USER",
      sub?.plan?.name || "No Plan",
      planType,
      sub?.status || (sub ? "active" : "N/A"),
      sub?.startDate ? formatISTDate(sub.startDate) : "",
      sub?.expiresAt ? formatISTDate(sub.expiresAt) : "",
      sub?.createdAt ? formatISTDate(sub.createdAt, true) : "",
      u.attendanceCount ?? 0,
      u.lastAttendedAt ? formatISTDate(u.lastAttendedAt, true) : "",
      u.latestInvite ? `${u.latestInvite.status} (${u.latestInvite.templateName})` : "",
      u.createdAt ? formatISTDate(u.createdAt, true) : "",
      u.messagesBlock ? "Blocked" : "Active",
      u.referralPoints ?? 0,
      u.referredBy?.name || "",
    ];
  });

  const csvBody = [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
  return `\uFEFF${csvBody}`;
}
