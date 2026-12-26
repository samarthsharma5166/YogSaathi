import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import {
    getISTDayWindowOffset,
    findZeroAttendanceFreeTrialUsers,
    processFreeTrialZeroAttendanceReminders,
    createTrialInterestToken,
    createTrialInterestLink,
    freeTrialAttendanceReminderEnglishJob,
    freeTrialAttendanceReminderHindiJob,
    trialNonAttendanceOptionEnglishJob,
    trialNonAttendanceOptionHindiJob,
} from "../Schedular/daily.schedular.js";
import { verifyTrialInterestToken } from "../controllers/user.controller.js";

test("getISTDayWindowOffset(4) and (7) compute exact UTC bounds for IST dates", () => {
    // 2026-12-26 11:00:00 IST
    const now = new Date("2026-12-26T11:00:00+05:30");

    const day5 = getISTDayWindowOffset(4, now);
    assert.equal(day5.targetISTMidnightUTC.toISOString(), "2026-12-22T00:00:00.000Z");
    assert.equal(day5.dayStartUTC.toISOString(), new Date("2026-12-22T00:00:00.000+05:30").toISOString());
    assert.equal(day5.dayEndUTC.toISOString(), new Date("2026-12-22T23:59:59.999+05:30").toISOString());

    const day8 = getISTDayWindowOffset(7, now);
    assert.equal(day8.targetISTMidnightUTC.toISOString(), "2026-12-19T00:00:00.000Z");
    assert.equal(day8.dayStartUTC.toISOString(), new Date("2026-12-19T00:00:00.000+05:30").toISOString());
    assert.equal(day8.dayEndUTC.toISOString(), new Date("2026-12-19T23:59:59.999+05:30").toISOString());
});

test("findZeroAttendanceFreeTrialUsers enforces active trial, messagesBlock=false, and 0 attendance", async () => {
    const now = new Date("2026-12-26T11:00:00+05:30");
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
        daysOffset: 7,
        db: mockDb,
        now,
    });

    assert.equal(users.length, 2);
    assert.deepEqual(capturedArgs.distinct, ["userId"]);
    assert.equal(capturedArgs.where.status, "active");
    assert.deepEqual(capturedArgs.where.expiresAt, { gte: now });
    assert.deepEqual(capturedArgs.where.startDate, { gte: dayStartUTC, lte: dayEndUTC });
    assert.deepEqual(capturedArgs.where.plan, { isFreeTrial: true });

    // Crucial: excludes blocked users & admins & active paid subscribers
    assert.equal(capturedArgs.where.user.messagesBlock, false);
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

test("createTrialInterestToken & createTrialInterestLink generate non-expiring JWT link verified by controller", () => {
    const secret = "unit-test-secret";
    const token = createTrialInterestToken("user-123", secret);
    const decoded = jwt.verify(token, secret);

    assert.equal(decoded.userId, "user-123");
    assert.equal(decoded.purpose, "trial_interest_preference");
    assert.equal(decoded.exp, undefined); // No expiry

    const link = createTrialInterestLink("user-123", secret, "http://yogsaathi.com/");
    const parsedUrl = new URL(link);
    assert.equal(parsedUrl.origin, "http://yogsaathi.com");
    assert.equal(parsedUrl.pathname, "/instrested");
    const tokenFromUrl = parsedUrl.searchParams.get("token");

    const verified = verifyTrialInterestToken(tokenFromUrl, secret);
    assert.equal(verified.userId, "user-123");

    assert.throws(() => verifyTrialInterestToken("invalid.jwt.token", secret));
});

test("processFreeTrialZeroAttendanceReminders passes generated interest link for Day-8 templates", async () => {
    const now = new Date("2026-12-26T11:00:00+05:30");
    const secret = "test-secret";
    const mockDb = {
        subscription: {
            findMany: async () => [
                { user: { id: "u-10", name: "Rohan", phoneNumber: "919800000010" } },
            ],
        },
    };

    const calls = [];
    const mockTemplate = async (phone, name, link) => {
        calls.push({ phone, name, link });
    };

    const summary = await processFreeTrialZeroAttendanceReminders({
        sendTemplateFn: mockTemplate,
        jobName: "day8TestJob",
        daysOffset: 7,
        buildArgs: (user, cleanPhone, displayName) => [
            cleanPhone,
            displayName,
            createTrialInterestLink(user.id, secret, "http://yogsaathi.com"),
        ],
        db: mockDb,
        now,
        batchSize: 5,
        batchDelayMs: 0,
    });

    assert.equal(summary.totalMatched, 1);
    assert.equal(summary.sentCount, 1);
    assert.equal(summary.failedCount, 0);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].phone, "919800000010");
    assert.equal(calls[0].name, "Rohan");
    assert.ok(calls[0].link.startsWith("http://yogsaathi.com/instrested?token="));
});

test("CronJobs have exact IST schedules (9:15 PM, 9:30 PM, 11:00 AM, 11:30 AM)", () => {
    const checks = [
        { job: freeTrialAttendanceReminderEnglishJob, cron: "15 21 * * *", hour: 21, minute: 15 },
        { job: freeTrialAttendanceReminderHindiJob, cron: "30 21 * * *", hour: 21, minute: 30 },
        { job: trialNonAttendanceOptionEnglishJob, cron: "0 11 * * *", hour: 11, minute: 0 },
        { job: trialNonAttendanceOptionHindiJob, cron: "30 11 * * *", hour: 11, minute: 30 },
    ];

    for (const { job, cron, hour, minute } of checks) {
        assert.equal(job.cronTime.source, cron);
        assert.equal(job.cronTime.timeZone, "Asia/Kolkata");
        const next = job.nextDate();
        assert.equal(next.hour, hour);
        assert.equal(next.minute, minute);
        assert.equal(next.zoneName, "Asia/Kolkata");
    }
});
