import test from "node:test";
import assert from "node:assert/strict";
import {
    getISTDayWindowOffset,
    findZeroAttendanceFreeTrialUsers,
    processFreeTrialZeroAttendanceReminders,
    freeTrialAttendanceReminderEnglishJob,
    freeTrialAttendanceReminderHindiJob,
} from "../Schedular/daily.schedular.js";

test("getISTDayWindowOffset(4) computes exact UTC bounds for IST date 4 days ago", () => {
    // 2026-12-26 21:15:00 IST == 2026-12-26 15:45:00 UTC
    const now = new Date("2026-12-26T21:15:00+05:30");
    const { dayStartUTC, dayEndUTC, targetISTMidnightUTC } = getISTDayWindowOffset(4, now);

    // 4 days before 2026-12-26 is 2026-12-22 IST
    assert.equal(targetISTMidnightUTC.toISOString(), "2026-12-22T00:00:00.000Z");
    assert.equal(dayStartUTC.toISOString(), new Date("2026-12-22T00:00:00.000+05:30").toISOString());
    assert.equal(dayEndUTC.toISOString(), new Date("2026-12-22T23:59:59.999+05:30").toISOString());
});

test("getISTDayWindowOffset handles early-morning IST (when UTC date is previous day)", () => {
    // 2026-12-26 02:30:00 IST == 2026-12-25 21:00:00 UTC
    const now = new Date("2026-12-26T02:30:00+05:30");
    const { dayStartUTC, dayEndUTC } = getISTDayWindowOffset(4, now);

    // Still 2026-12-26 in IST -> 4 days ago is 2026-12-22 IST
    assert.equal(dayStartUTC.toISOString(), "2026-12-21T18:30:00.000Z");
    assert.equal(dayEndUTC.toISOString(), "2026-12-22T18:29:59.999Z");
});

test("findZeroAttendanceFreeTrialUsers builds single optimized subscription query with active-trial and 0-attendance filters", async () => {
    const now = new Date("2026-12-26T21:15:00+05:30");
    let capturedArgs = null;

    const mockDb = {
        subscription: {
            findMany: async (args) => {
                capturedArgs = args;
                return [
                    { user: { id: "u1", name: "Aarav", phoneNumber: "919876543210" } },
                    { user: { id: "u2", name: "Meera", phoneNumber: "919811112222" } },
                ];
            },
        },
    };

    const { users, dayStartUTC, dayEndUTC } = await findZeroAttendanceFreeTrialUsers({
        daysOffset: 4,
        db: mockDb,
        now,
    });

    assert.equal(users.length, 2);
    assert.deepEqual(capturedArgs.distinct, ["userId"]);
    assert.deepEqual(capturedArgs.select, {
        user: { select: { id: true, name: true, phoneNumber: true } },
    });

    // Narrow 24-hour active free trial window
    assert.equal(capturedArgs.where.status, "active");
    assert.deepEqual(capturedArgs.where.expiresAt, { gte: now });
    assert.deepEqual(capturedArgs.where.startDate, { gte: dayStartUTC, lte: dayEndUTC });
    assert.deepEqual(capturedArgs.where.plan, { isFreeTrial: true });

    // Only active pure free trial users (no active paid plan) & 0 attended classes
    assert.deepEqual(capturedArgs.where.user.phoneNumber, { not: "" });
    assert.deepEqual(capturedArgs.where.user.role, { not: "ADMIN" });
    assert.deepEqual(capturedArgs.where.user.subscription, {
        none: {
            status: "active",
            expiresAt: { gte: now },
            plan: { isFreeTrial: false },
        },
    });
    assert.deepEqual(capturedArgs.where.user.attendance, {
        none: {
            attended: true,
            OR: [
                { yogaClass: { date: { gte: dayStartUTC, lte: now } } },
                { attendedAt: { gte: dayStartUTC, lte: now } },
            ],
        },
    });
});

test("processFreeTrialZeroAttendanceReminders sends batched templates and isolates individual failures", async () => {
    const now = new Date("2026-12-26T21:30:00+05:30");
    const mockDb = {
        subscription: {
            findMany: async () => [
                { user: { id: "u1", name: "  Priya ", phoneNumber: " 919800000001 " } },
                { user: { id: "u2", name: "", phoneNumber: "919800000002" } },
                { user: { id: "u3", name: "Failing User", phoneNumber: "919800000003" } },
                { user: { id: "u4", name: "No Phone", phoneNumber: "   " } },
            ],
        },
    };

    const sentCalls = [];
    const mockTemplateFn = async (phone, name) => {
        if (phone === "919800000003") {
            throw new Error("Simulated WhatsApp API error");
        }
        sentCalls.push({ phone, name });
        return { data: { ok: true } };
    };

    const summary = await processFreeTrialZeroAttendanceReminders({
        sendTemplateFn: mockTemplateFn,
        jobName: "testReminderJob",
        db: mockDb,
        now,
        batchSize: 2,
        batchDelayMs: 0,
    });

    assert.equal(summary.totalMatched, 4);
    assert.equal(summary.sentCount, 2);
    assert.equal(summary.failedCount, 1);
    assert.deepEqual(sentCalls, [
        { phone: "919800000001", name: "Priya" },
        { phone: "919800000002", name: "Member" },
    ]);
});

test("CronJobs are scheduled at 9:15 PM IST (English) and 9:30 PM IST (Hindi)", () => {
    assert.equal(freeTrialAttendanceReminderEnglishJob.cronTime.source, "15 21 * * *");
    assert.equal(freeTrialAttendanceReminderEnglishJob.cronTime.timeZone, "Asia/Kolkata");
    const nextEn = freeTrialAttendanceReminderEnglishJob.nextDate();
    assert.equal(nextEn.hour, 21);
    assert.equal(nextEn.minute, 15);
    assert.equal(nextEn.zoneName, "Asia/Kolkata");

    assert.equal(freeTrialAttendanceReminderHindiJob.cronTime.source, "30 21 * * *");
    assert.equal(freeTrialAttendanceReminderHindiJob.cronTime.timeZone, "Asia/Kolkata");
    const nextHi = freeTrialAttendanceReminderHindiJob.nextDate();
    assert.equal(nextHi.hour, 21);
    assert.equal(nextHi.minute, 30);
    assert.equal(nextHi.zoneName, "Asia/Kolkata");
});
