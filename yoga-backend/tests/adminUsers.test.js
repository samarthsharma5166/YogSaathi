import test from "node:test";
import assert from "node:assert/strict";
import {
  buildAdminUsersCsv,
  parseISTDateBounds,
  queryAdminUsers,
} from "../services/adminUsers.service.js";

function createMockDb(users, leads = [], dieticianRegs = []) {
  return {
    user: {
      findMany: async () => users,
    },
    dieticianLead: {
      findMany: async () => leads,
    },
    dieticianSessionRegistration: {
      findMany: async () => dieticianRegs,
    },
  };
}

test("parseISTDateBounds converts YYYY-MM-DD bounds to full IST day UTC boundaries and handles single-sided bounds", () => {
  const sameDay = parseISTDateBounds("2026-12-30", "2026-12-30");
  assert.equal(sameDay.rangeStart.toISOString(), "2026-12-29T18:30:00.000Z");
  assert.equal(sameDay.rangeEnd.toISOString(), "2026-12-30T18:29:59.999Z");

  const startOnly = parseISTDateBounds("2027-01-04", "");
  assert.equal(startOnly.rangeStart.toISOString(), "2027-01-03T18:30:00.000Z");
  assert.equal(startOnly.rangeEnd, null);

  const endOnly = parseISTDateBounds("", "2027-01-17");
  assert.equal(endOnly.rangeStart, null);
  assert.equal(endOnly.rangeEnd.toISOString(), "2027-01-17T18:29:59.999Z");
});

test("queryAdminUsers extracts users by subscription start date, end date, and confirmed/created date", async () => {
  const now = new Date("2026-12-30T12:00:00+05:30");
  const sampleUsers = [
    {
      id: "u-confirmed-today",
      name: "Asha",
      email: "asha@example.com",
      phoneNumber: "9811100001",
      role: "USER",
      messagesBlock: false,
      createdAt: new Date("2026-01-10T10:00:00+05:30"),
      referredBy: null,
      subscription: [
        {
          id: "sub-new",
          createdAt: new Date("2026-12-30T10:45:00+05:30"),
          startDate: new Date("2027-01-04T01:00:00+05:30"),
          expiresAt: new Date("2027-01-17T21:00:00+05:30"),
          status: "active",
          plan: { name: "14 Days Free Trial", isFreeTrial: true },
        },
        {
          id: "sub-old",
          createdAt: new Date("2026-01-10T10:00:00+05:30"),
          startDate: new Date("2026-01-11T01:00:00+05:30"),
          expiresAt: new Date("2026-01-24T21:00:00+05:30"),
          status: "active",
          plan: { name: "14 Days Free Trial", isFreeTrial: true },
        },
      ],
    },
    {
      id: "u-paid-ending-dec",
      name: "Vikram",
      email: "vikram@example.com",
      phoneNumber: "9811100002",
      role: "USER",
      messagesBlock: false,
      createdAt: new Date("2026-11-30T10:00:00+05:30"),
      referredBy: { id: "u-ref", name: "Rohan" },
      subscription: [
        {
          id: "sub-paid",
          createdAt: new Date("2026-11-30T10:00:00+05:30"),
          startDate: new Date("2026-12-01T01:00:00+05:30"),
          expiresAt: new Date("2026-12-31T21:00:00+05:30"),
          status: "active",
          plan: { name: "1 Month Plan", isFreeTrial: false },
        },
      ],
    },
  ];

  const db = createMockDb(sampleUsers);

  // 1. Confirmed today (30 Dec 2026) matches Asha even though her trial starts 04 Jan 2027
  const confirmedToday = await queryAdminUsers({
    db,
    dateField: "subscriptionConfirmedAt",
    startDate: "2026-12-30",
    endDate: "2026-12-30",
    now,
  });
  assert.equal(confirmedToday.users.length, 1);
  assert.equal(confirmedToday.users[0].id, "u-confirmed-today");
  assert.equal(confirmedToday.users[0].matchedSubscription.id, "sub-new");

  // 2. Starting on 04 Jan 2027 matches Asha
  const startingJan4 = await queryAdminUsers({
    db,
    dateField: "subscriptionStartDate",
    startDate: "2027-01-04",
    endDate: "2027-01-04",
    now,
  });
  assert.equal(startingJan4.users.length, 1);
  assert.equal(startingJan4.users[0].id, "u-confirmed-today");

  // 3. Ending on or before 31 Dec 2026 matches Vikram (single-sided endDate)
  const endingDec = await queryAdminUsers({
    db,
    dateField: "subscriptionEndDate",
    startDate: "2026-12-25",
    endDate: "2026-12-31",
    now,
  });
  assert.equal(endingDec.users.length, 1);
  assert.equal(endingDec.users[0].id, "u-paid-ending-dec");
});

test("queryAdminUsers supports server-side search, pagination, and CSV generation", async () => {
  const now = new Date("2026-12-30T12:00:00+05:30");
  const manyUsers = Array.from({ length: 12 }, (_, idx) => ({
    id: `user-${idx + 1}`,
    name: idx === 10 ? "Special Yogi" : `Member ${idx + 1}`,
    email: `member${idx + 1}@example.com`,
    phoneNumber: `98000000${String(idx + 1).padStart(2, "0")}`,
    role: "USER",
    messagesBlock: false,
    createdAt: new Date("2026-12-30T09:00:00+05:30"),
    referredBy: null,
    subscription: [
      {
        id: `sub-${idx + 1}`,
        createdAt: new Date("2026-12-30T09:00:00+05:30"),
        startDate: new Date("2027-01-04T01:00:00+05:30"),
        expiresAt: new Date("2027-01-17T21:00:00+05:30"),
        status: "active",
        plan: { name: "14 Days Free Trial", isFreeTrial: true },
      },
    ],
  }));

  const db = createMockDb(manyUsers);

  const page2 = await queryAdminUsers({ db, page: 2, limit: 5, now });
  assert.equal(page2.users.length, 5);
  assert.equal(page2.users[0].id, "user-6");
  assert.deepEqual(page2.pagination, {
    page: 2,
    limit: 5,
    total: 12,
    totalPages: 3,
  });

  const searchRes = await queryAdminUsers({ db, search: "Special", page: 1, limit: 5, now });
  assert.equal(searchRes.users.length, 1);
  assert.equal(searchRes.users[0].id, "user-11");
  assert.equal(searchRes.pagination.total, 1);

  const exportRes = await queryAdminUsers({ db, paginate: false, now });
  assert.equal(exportRes.users.length, 12);

  const csv = buildAdminUsersCsv([exportRes.users[0]]);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.ok(csv.includes("Subscription Start Date (IST)"));
  assert.ok(csv.includes("14 Days Free Trial"));
  assert.ok(csv.includes("04 Jan 2027"));
});
