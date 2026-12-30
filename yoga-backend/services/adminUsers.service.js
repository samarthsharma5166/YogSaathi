import { prisma } from "../db/db.js";

export const VALID_DATE_FIELDS = new Set([
  "userCreatedAt",
  "subscriptionStartDate",
  "subscriptionEndDate",
  "subscriptionConfirmedAt",
]);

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

/**
 * Fetches, filters (by category, subscription/user date bounds, and search),
 * and paginates admin users along with accurate category counts.
 */
export async function queryAdminUsers({
  db = prisma,
  usertype = "ALL",
  dateField = "userCreatedAt",
  startDate = "",
  endDate = "",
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

  // 1. Fetch matching users with subscriptions + referrer
  const allUsers = await db.user.findMany({
    where: userWhere,
    include: {
      referredBy: {
        select: { id: true, name: true },
      },
      subscription: {
        orderBy: { createdAt: "desc" },
        include: { plan: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // 2. Fetch Dietician Leads (only relevant when not filtering strictly by subscription dates)
  const dieticianLeads =
    subDateKey && hasDateFilter
      ? []
      : await db.dieticianLead.findMany({
          where: hasDateFilter
            ? {
                createdAt: {
                  ...(rangeStart ? { gte: rangeStart } : {}),
                  ...(rangeEnd ? { lte: rangeEnd } : {}),
                },
              }
            : {},
        });

  // 3. Fetch Paid Dietician Registrations
  const paidDieticianRegistrations = await db.dieticianSessionRegistration.findMany({
    where: { status: "PAID" },
    select: { phone: true, email: true },
  });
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

  // Annotate each user with the subscription matching the active date filter (or latest subscription)
  const enrichedUsers = allUsers.map((user) => {
    const subs = user.subscription || [];
    const matchedSubscription =
      subDateKey && hasDateFilter
        ? subs.find((s) => isWithinDateBounds(s[subDateKey], rangeStart, rangeEnd)) || subs[0] || null
        : subs[0] || null;

    return {
      ...user,
      matchedSubscription,
    };
  });

  // When filtering by subscription dates, double-check in-memory in case mock DBs didn't apply nested `some`
  const dateScopedUsers =
    subDateKey && hasDateFilter
      ? enrichedUsers.filter((u) =>
          (u.subscription || []).some((s) => isWithinDateBounds(s[subDateKey], rangeStart, rangeEnd))
        )
      : enrichedUsers;

  // 4. Categorize users and build counts
  const categorized = {
    ALL: dateScopedUsers,
    ADMIN: [],
    "Active-Free-Trial": [],
    "Inactive-Free-Trial": [],
    "Active-Subscribers": [],
    "Inactive-Subscribers": [],
    "Active-Trial-And-Subscribers": [],
    "Blocked-Users": [],
    "Dietician-Registrants": [],
    "Free-Trial-And-Dietician-Registrants": [],
    "Dietician-Leads": dieticianLeads.map((lead) => ({
      id: lead.id,
      name: lead.name,
      phoneNumber: lead.mobile,
      email: null,
      role: "USER",
      subscription: [],
      matchedSubscription: null,
      createdAt: lead.createdAt || null,
    })),
  };

  for (const user of dateScopedUsers) {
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

  // Sort by the active subscription date when filtering by subscription dates
  const sortedUsers =
    subDateKey && hasDateFilter
      ? [...searchedUsers].sort((a, b) => {
          const aTime = new Date(a.matchedSubscription?.[subDateKey] || a.createdAt || 0).getTime();
          const bTime = new Date(b.matchedSubscription?.[subDateKey] || b.createdAt || 0).getTime();
          return bTime - aTime;
        })
      : searchedUsers;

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
 * Serializes filtered admin users into UTF-8 BOM CSV with IST subscription dates.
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
    "Account Registered At (IST)",
    "Message Block",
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
      u.createdAt ? formatISTDate(u.createdAt, true) : "",
      u.messagesBlock ? "Blocked" : "Active",
      u.referredBy?.name || "",
    ];
  });

  const csvBody = [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
  return `\uFEFF${csvBody}`;
}
