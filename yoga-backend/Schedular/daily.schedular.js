import { CronJob } from 'cron';
import jwt from 'jsonwebtoken';
import { prisma } from '../db/db.js';
import {
    trial_expiry_notification,
    subscription_offer_day_english,
    subscription_offer_day_hindi,
    subscription_info_english,
    subscription_info_hindi,
    _free_trial_end,
    _free_trial_end_hindi,
    yoga_end_info_english,
    yoga_end_template1_hindi,
    free_trial_attnedance_remiinder_english,
    free_trial_attnedance_remiinder_hindi,
    trial_non_attendance_option_english,
    trial_non_attendance_option_hindi
} from '../utils/messages.js';
import { differenceInCalendarDays } from 'date-fns';

export const dailyJob = new CronJob('0 9 * * *', async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkDays = [1, 3, 5];

    for (const days of checkDays) {
        // Target date exactly `days` ahead
        const targetDate = new Date(today);
        targetDate.setDate(targetDate.getDate() + days);

        // Next day to use as upper bound
        const nextDay = new Date(targetDate);
        nextDay.setDate(nextDay.getDate() + 1);

        const subscriptions = await prisma.subscription.findMany({
            where: {
                plan: {
                    isFreeTrial: true
                },
                expiresAt: {
                    gte: targetDate,
                    lt: nextDay
                },
                status: "active",
                user: {
                    messagesBlock: false
                }
            },
            include: {
                user: true
            }
        });

        for (const sub of subscriptions) {
            if (sub.user) {
                trial_expiry_notification(sub.user.phoneNumber, sub.user.name);
            }
        }
    }
}, {
    scheduled: true,
    timezone: "Asia/Kolkata"
});

const TRIAL_OFFER_CONFIG = {
    5:{
        image:"https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-09-29%20at%2014.28.12_1790672410729.jpeg",
        days:"5th day"
    },
    7: {
        image: "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-09-22%20at%2010.51.04_1790138624023.jpeg",
        days: "7th day",
    },
    9: {
        image: "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-09-22%20at%2010.51.05_1790138758463.jpeg",
        days: "9th day",
    },
    12: {
        image: "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-09-22%20at%2010.51.05%20(1)_1790138871776.jpeg",
        days: "12th day",
    },
    14: {
        image: "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-09-29%20at%2014.28.15%20(1)_1790675291435.jpeg",
        days: "14th day",
    },
};

export const freeTrialOfferJob = new CronJob('0 10 * * *', async () => {
    try {
        const now = new Date();

        // 1. Fetch all active free trial subscriptions with user details
        const activeTrials = await prisma.subscription.findMany({
            where: {
                status: "active",
                expiresAt: { gte: now },
                plan: {
                    isFreeTrial: true,
                },
                user: {
                    messagesBlock: false,
                },
            },
            include: {
                user: true,
                plan: true,
            },
        });

        for (const sub of activeTrials) {
            try {
                if (!sub.user || !sub.user.phoneNumber || !sub.startDate) continue;

                // 2. Calculate day of free trial from start date (Day 1 = startDate)
                const diffDays = differenceInCalendarDays(now, new Date(sub.startDate)) + 1;
                const offer = TRIAL_OFFER_CONFIG[diffDays];

                // 3. Send offer template if diffDays is 5, 7, 9, 12, or 14
                if (offer) {
                    await subscription_offer_day_english(
                        sub.user.phoneNumber,
                        sub.user.name,
                        offer.image,
                        offer.days
                    );
                    await new Promise((resolve) => setTimeout(resolve, 100)); // Rate-limit buffer
                }
            } catch (userErr) {
                console.error(`[freeTrialOfferJob] Error sending message to ${sub.user?.phoneNumber}:`, userErr.message);
            }
        }
    } catch (err) {
        console.error("[freeTrialOfferJob] Error in free trial offer job:", err);
    }
}, {
    scheduled: true,
    timezone: "Asia/Kolkata",
});



const TRIAL_HINDI_OFFER_CONFIG = {
    5: {
        image: "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-09-29%20at%2014.28.12%20(1)_1790672714577.jpeg",
        days: "5th day"
    },
    7: {
        image: "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-09-29%20at%2014.28.13_1790672812510.jpeg",
        days: "7th day",
    },
    9: {
        image: "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-09-29%20at%2014.28.14_1790672864873.jpeg",
        days: "9th day",
    },
    12: {
        image: "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-09-29%20at%2014.28.15_1790672911214.jpeg",
        days: "12th day",
    },
    14: {
        image: "https://cdn.chatmitra.com/images/WhatsApp%20Image%202026-09-29%20at%2014.28.16_1790672956599.jpeg",
        days: "14th day",
    },
};



export const freeTrialOfferHindiJob = new CronJob('0 11 * * *', async () => {
    try {
        const now = new Date();

        // 1. Fetch all active free trial subscriptions with user details
        const activeTrials = await prisma.subscription.findMany({
            where: {
                status: "active",
                expiresAt: { gte: now },
                plan: {
                    isFreeTrial: true,
                },
                user: {
                    messagesBlock: false,
                },
            },
            include: {
                user: true,
                plan: true,
            },
        });

        for (const sub of activeTrials) {
            try {
                if (!sub.user || !sub.user.phoneNumber || !sub.startDate) continue;

                // 2. Calculate day of free trial from start date (Day 1 = startDate)
                const diffDays = differenceInCalendarDays(now, new Date(sub.startDate)) + 1;
                const offer = TRIAL_HINDI_OFFER_CONFIG[diffDays];

                // 3. Send offer template if diffDays is 5, 7, 9, 12, or 14
                if (offer) {
                    await subscription_offer_day_hindi(
                        sub.user.phoneNumber,
                        sub.user.name,
                        offer.image,
                        offer.days
                    );
                    await new Promise((resolve) => setTimeout(resolve, 100)); // Rate-limit buffer
                }
            } catch (userErr) {
                console.error(`[freeTrialOfferHindiJob] Error sending message to ${sub.user?.phoneNumber}:`, userErr.message);
            }
        }
    } catch (err) {
        console.error("[freeTrialOfferHindiJob] Error in free trial offer Hindi job:", err);
    }
}, {
    scheduled: true,
    timezone: "Asia/Kolkata",
});



export const trialExpiryNotificationJob = new CronJob('0 17 * * *', async () => {
    try {
        const now = new Date();

        // 1. Fetch all active free trial subscriptions with user details
        const activeTrials = await prisma.subscription.findMany({
            where: {
                status: "active",
                expiresAt: { gte: now },
                plan: {
                    isFreeTrial: true,
                },
                user: {
                    messagesBlock: false,
                },
            },
            include: {
                user: true,
                plan: true,
            },
        });

        for (const sub of activeTrials) {
            try {
                if (!sub.user || !sub.user.phoneNumber || !sub.startDate) continue;

                // 2. Calculate day of free trial from start date (Day 1 = startDate)
                const diffDays = differenceInCalendarDays(now, new Date(sub.startDate)) + 1;

                // 3. Send expiry notification on 10th and 13th days
                if (diffDays === 10 || diffDays === 13) {
                    await trial_expiry_notification(
                        sub.user.phoneNumber,
                        sub.user.name
                    );
                    await new Promise((resolve) => setTimeout(resolve, 100)); // Rate-limit buffer
                }
            } catch (userErr) {
                console.error(`[trialExpiryNotificationJob] Error sending message to ${sub.user?.phoneNumber}:`, userErr.message);
            }
        }
    } catch (err) {
        console.error("[trialExpiryNotificationJob] Error in trial expiry notification job:", err);
    }
}, {
    scheduled: true,
    timezone: "Asia/Kolkata",
});


// =========================================================================
// 📌 PAID SUBSCRIPTION EXPIRY NOTIFICATIONS (30, 15, 7, and 3 Days Before)
// =========================================================================

const SUBSCRIPTION_EXPIRY_NOTIFICATION_DAYS = [30, 15, 7, 3];

/**
 * Normalizes any timestamp to midnight UTC corresponding to the exact calendar date in Asia/Kolkata (IST).
 * Eliminates timezone drift and hour/minute variance across any server environment (UTC, US, etc.).
 */
export function getISTCalendarDate(date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "numeric",
        day: "numeric"
    }).formatToParts(new Date(date));
    const y = parts.find(p => p.type === "year").value;
    const m = parts.find(p => p.type === "month").value.padStart(2, "0");
    const d = parts.find(p => p.type === "day").value.padStart(2, "0");
    return new Date(`${y}-${m}-${d}T00:00:00.000Z`);
}

/**
 * Formats a Date into standard dd/MM/yyyy string in Asia/Kolkata timezone.
 */
export function formatISTDate(date) {
    return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    }).format(new Date(date));
}

/**
 * Shared executor for sending subscription expiry reminders.
 * Queries only users who purchased a plan (non-free-trial active subscriptions).
 */
export async function processSubscriptionExpiryReminders(sendTemplateFn, jobName) {
    try {
        const now = new Date();
        const todayIST = getISTCalendarDate(now);

        // Fetch all active paid plan subscriptions with user details
        const activePaidSubscriptions = await prisma.subscription.findMany({
            where: {
                status: "active",
                expiresAt: { gte: now },
                plan: {
                    isFreeTrial: false,
                },
                user: {
                    messagesBlock: false,
                },
            },
            include: {
                user: true,
                plan: true,
            },
        });

        // Group by user and pick the subscription with the latest expiresAt (handles renewals gracefully)
        const userLatestSubMap = new Map();
        for (const sub of activePaidSubscriptions) {
            if (!sub.user || !sub.user.phoneNumber || !sub.expiresAt) continue;
            const existing = userLatestSubMap.get(sub.userId);
            if (!existing || new Date(sub.expiresAt) > new Date(existing.expiresAt)) {
                userLatestSubMap.set(sub.userId, sub);
            }
        }

        for (const sub of userLatestSubMap.values()) {
            try {
                const expiryIST = getISTCalendarDate(sub.expiresAt);
                const diffDays = differenceInCalendarDays(expiryIST, todayIST);

                if (SUBSCRIPTION_EXPIRY_NOTIFICATION_DAYS.includes(diffDays)) {
                    const formattedDate = formatISTDate(sub.expiresAt);
                    await sendTemplateFn(
                        sub.user.phoneNumber,
                        sub.user.name || "Member",
                        formattedDate
                    );
                    console.log(`[${jobName}] Sent ${diffDays}-day reminder to ${sub.user.phoneNumber} (expiry: ${formattedDate})`);
                    await new Promise((resolve) => setTimeout(resolve, 150)); // Rate-limit buffer
                }
            } catch (userErr) {
                console.error(`[${jobName}] Error sending reminder to ${sub.user?.phoneNumber}:`, userErr.message);
            }
        }
    } catch (err) {
        console.error(`[${jobName}] Error in job execution:`, err);
    }
}

/**
 * 5:30 PM IST (17:30) -> subscription_info_english
 * Sent 30, 15, 7, and 3 days before subscription end to users who purchased a plan
 */
export const subscriptionInfoEnglishJob = new CronJob('30 17 * * *', async () => {
    await processSubscriptionExpiryReminders(subscription_info_english, "subscriptionInfoEnglishJob");
}, {
    scheduled: true,
    timezone: "Asia/Kolkata",
});

/**
 * 6:30 PM IST (18:30) -> subscription_info_hindi
 * Sent 30, 15, 7, and 3 days before subscription end to users who purchased a plan
 */
export const subscriptionInfoHindiJob = new CronJob('30 18 * * *', async () => {
    await processSubscriptionExpiryReminders(subscription_info_hindi, "subscriptionInfoHindiJob");
}, {
    scheduled: true,
    timezone: "Asia/Kolkata",
});

// =========================================================================
// 📌 FREE TRIAL END NOTIFICATIONS (Day 7 & 10 for Hindi, Day 8 & 12 for English at 5:30 PM IST)
// =========================================================================

/**
 * Shared executor for Free Trial End reminders.
 * Only targets active free trial subscriptions where user has NO active paid plan.
 * 
 * @param {Function} templateFn - Message sending function (_free_trial_end or _free_trial_end_hindi)
 * @param {number[]} targetDays - Target days from start date (e.g. [7, 10] or [8, 12])
 * @param {string} jobName - Identifier for logging
 */
export async function processFreeTrialEndReminders(templateFn, targetDays, jobName) {
    try {
        const now = new Date();
        const todayIST = getISTCalendarDate(now);

        // Fetch all active free trial subscriptions where user has NO active paid plan
        const activeTrials = await prisma.subscription.findMany({
            where: {
                status: "active",
                expiresAt: { gte: now },
                plan: {
                    isFreeTrial: true,
                },
                user: {
                    messagesBlock: false,
                    subscription: {
                        none: {
                            status: "active",
                            expiresAt: { gte: now },
                            plan: { isFreeTrial: false }
                        }
                    }
                }
            },
            include: {
                user: true,
                plan: true,
            },
        });

        // Group by user and pick latest subscription by startDate
        const userLatestSubMap = new Map();
        for (const sub of activeTrials) {
            if (!sub.user || !sub.user.phoneNumber || !sub.startDate) continue;
            const existing = userLatestSubMap.get(sub.userId);
            if (!existing || new Date(sub.startDate) > new Date(existing.startDate)) {
                userLatestSubMap.set(sub.userId, sub);
            }
        }

        for (const sub of userLatestSubMap.values()) {
            try {
                const startIST = getISTCalendarDate(sub.startDate);
                const diffDays = differenceInCalendarDays(todayIST, startIST) + 1;

                if (targetDays.includes(diffDays)) {
                    const expiryDateStr = formatISTDate(
                        sub.expiresAt || new Date(new Date(sub.startDate).getTime() + 14 * 24 * 60 * 60 * 1000)
                    );
                    const userName = sub.user.name || "Member";

                    if (templateFn === yoga_end_template1_hindi) {
                        // yoga_end_template1_hindi template only requires expiryDate in body parameters
                        await templateFn(sub.user.phoneNumber, expiryDateStr, userName);
                    } else {
                        await templateFn(
                            sub.user.phoneNumber,
                            userName,
                            expiryDateStr
                        );
                    }

                    console.log(`[${jobName}] Sent Day ${diffDays} free trial end template to ${sub.user.phoneNumber} (${userName}, Expiry: ${expiryDateStr})`);
                    await new Promise((resolve) => setTimeout(resolve, 150)); // Rate-limit buffer
                }
            } catch (userErr) {
                console.error(`[${jobName}] Error sending template to ${sub.user?.phoneNumber}:`, userErr.message);
            }
        }
    } catch (err) {
        console.error(`[${jobName}] Error in ${jobName} execution:`, err);
    }
}

/**
 * 5:30 PM IST (17:30) -> _free_trial_end_hindi
 * Sent on the 7th day and 10th day from the start date to active free trial users
 */
export const freeTrialEndHindiJob = new CronJob('30 17 * * *', async () => {
    await processFreeTrialEndReminders(_free_trial_end_hindi, [10], "freeTrialEndHindiJob");
}, {
    scheduled: true,
    timezone: "Asia/Kolkata",
});

/**
 * 5:30 PM IST (17:30) -> _free_trial_end (English)
 * Sent on the 8th day and 12th day from the start date to active free trial users
 */
export const freeTrialEndEnglishJob = new CronJob('30 17 * * *', async () => {
    await processFreeTrialEndReminders(_free_trial_end, [12], "freeTrialEndEnglishJob");
}, {
    scheduled: true,
    timezone: "Asia/Kolkata",
});


/**
 * 5:30 PM IST (17:30) -> yoga_end_info_english (English)
 * Sent on Day 8 and Day 14 from start date to active free trial users
 */
export const yogaEndInfoEnglishJob = new CronJob('30 17 * * *', async () => {
    await processFreeTrialEndReminders(yoga_end_info_english, [8, 14], "yogaEndInfoEnglishJob");
}, {
    scheduled: true,
    timezone: "Asia/Kolkata",
});

/**
 * 6:30 PM IST (18:30) -> yoga_end_template1_hindi (Hindi)
 * Sent on Day 7,13 from start date to active free trial users
 */
export const yoga_end_template1_hindi_job = new CronJob('30 18 * * *', async () => {
    await processFreeTrialEndReminders(
        (phone, name, expiryDate) => yoga_end_template1_hindi(phone, expiryDate, name),
        [7, 13],
        "yoga_end_template1_hindi_job"
    );
}, {
    scheduled: true,
    timezone: "Asia/Kolkata",
});

// =========================================================================
// 📌 ZERO-ATTENDANCE FREE TRIAL REMINDERS (Day 5 = startDate + 4 Days)
// 9:15 PM IST -> free_trial_attnedance_remiinder_english
// 9:30 PM IST -> free_trial_attnedance_remiinder_hindi
// =========================================================================

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Returns the exact UTC [dayStartUTC, dayEndUTC] boundaries for the IST calendar date `daysAgo`
 * days before `referenceDate`.
 */
export function getISTDayWindowOffset(daysAgo = 0, referenceDate = new Date()) {
    const todayISTMidnightUTC = getISTCalendarDate(referenceDate);
    const targetISTMidnightUTC = new Date(todayISTMidnightUTC.getTime() - daysAgo * ONE_DAY_MS);
    const dayStartUTC = new Date(targetISTMidnightUTC.getTime() - IST_OFFSET_MS);
    const dayEndUTC = new Date(dayStartUTC.getTime() + ONE_DAY_MS - 1);
    return { dayStartUTC, dayEndUTC, targetISTMidnightUTC };
}

/**
 * Queries active free-trial users whose subscription started `daysOffset` days ago (default: 4,
 * i.e. on startDate + 4 days) and who have 0 attended classes since their trial start date.
 * Drives from the narrow 24-hour Subscription startDate window in a single Prisma/SQL query
 * rather than scanning all users, minimizing scanned rows and network payload.
 */
export async function findZeroAttendanceFreeTrialUsers({
    daysOffset = 4,
    db = prisma,
    now = new Date(),
} = {}) {
    const { dayStartUTC, dayEndUTC } = getISTDayWindowOffset(daysOffset, now);

    const subscriptions = await db.subscription.findMany({
        where: {
            status: "active",
            expiresAt: { gte: now },
            startDate: {
                gte: dayStartUTC,
                lte: dayEndUTC,
            },
            plan: {
                isFreeTrial: true,
            },
            user: {
                phoneNumber: { not: "" },
                role: { not: "ADMIN" },
                messagesBlock: false,
                subscription: {
                    none: {
                        status: "active",
                        expiresAt: { gte: now },
                        plan: {
                            isFreeTrial: false,
                        },
                    },
                },
                attendance: {
                    none: {
                        attended: true,
                        OR: [
                            {
                                yogaClass: {
                                    date: {
                                        gte: dayStartUTC,
                                        lte: now,
                                    },
                                },
                            },
                            {
                                attendedAt: {
                                    gte: dayStartUTC,
                                    lte: now,
                                },
                            },
                        ],
                    },
                },
            },
        },
        distinct: ["userId"],
        select: {
            user: {
                select: {
                    id: true,
                    name: true,
                    phoneNumber: true,
                },
            },
        },
    });

    const users = subscriptions.map((s) => s.user).filter(Boolean);
    return { users, dayStartUTC, dayEndUTC };
}

/**
 * Signs a non-expiring JWT containing userId for trial non-attendance preference links.
 */
export function createTrialInterestToken(userId, secret = process.env.JWT_SECRET) {
    if (!secret) {
        throw new Error("JWT_SECRET is required to generate trial interest link");
    }
    return jwt.sign({ userId, purpose: "trial_interest_preference" }, secret);
}

/**
 * Generates the user-facing YogSaathi interest form URL for a given userId.
 */
export function createTrialInterestLink(
    userId,
    secret = process.env.JWT_SECRET,
    baseUrl = process.env.CLASS_BASE_URL || "http://yogsaathi.com"
) {
    const token = createTrialInterestToken(userId, secret);
    const normalizedBaseUrl = String(baseUrl || "http://yogsaathi.com").trim().replace(/\/+$/, "");
    return `${normalizedBaseUrl}/instrested?token=${encodeURIComponent(token)}`;
}

/**
 * Sends a WhatsApp attendance reminder template in bounded concurrent batches to active free
 * trial users with 0 recorded attendances from startDate.
 */
export async function processFreeTrialZeroAttendanceReminders({
    sendTemplateFn,
    jobName,
    daysOffset = 4,
    buildArgs = (_user, cleanPhone, displayName) => [cleanPhone, displayName],
    db = prisma,
    now = new Date(),
    batchSize = 5,
    batchDelayMs = 150,
} = {}) {
    const startedAt = Date.now();
    try {
        const { users, dayStartUTC, dayEndUTC } = await findZeroAttendanceFreeTrialUsers({
            daysOffset,
            db,
            now,
        });

        let sentCount = 0;
        let failedCount = 0;
        const normalizedBatchSize = Math.max(1, batchSize);

        for (let i = 0; i < users.length; i += normalizedBatchSize) {
            const batch = users.slice(i, i + normalizedBatchSize);

            const results = await Promise.allSettled(
                batch.map(async (user) => {
                    const cleanPhone = String(user.phoneNumber || "").trim();
                    if (!cleanPhone) {
                        return { skipped: true };
                    }
                    const displayName = String(user.name || "").trim() || "Member";
                    const args = buildArgs(user, cleanPhone, displayName);
                    await sendTemplateFn(...args);
                    return { skipped: false, phone: cleanPhone };
                })
            );

            for (const res of results) {
                if (res.status === "fulfilled") {
                    if (!res.value?.skipped) sentCount++;
                } else {
                    failedCount++;
                    console.error(`[${jobName}] Failed to send reminder:`, res.reason?.response?.data || res.reason?.message || res.reason);
                }
            }

            if (batchDelayMs > 0 && i + normalizedBatchSize < users.length) {
                await new Promise((resolve) => setTimeout(resolve, batchDelayMs));
            }
        }

        const elapsedMs = Date.now() - startedAt;
        console.log(
            `[${jobName}] Completed in ${elapsedMs}ms | Matched: ${users.length}, Sent: ${sentCount}, Failed: ${failedCount}`
        );

        return {
            totalMatched: users.length,
            sentCount,
            failedCount,
            targetDateStartUTC: dayStartUTC.toISOString(),
            targetDateEndUTC: dayEndUTC.toISOString(),
            elapsedMs,
        };
    } catch (err) {
        console.error(`[${jobName}] Error executing job:`, err);
        throw err;
    }
}

/**
 * 9:15 PM IST (21:15) -> free_trial_attnedance_remiinder_english
 * Sent on startDate + 4 days to active free trial users with 0 attendance.
 */
export const freeTrialAttendanceReminderEnglishJob = CronJob.from({
    cronTime: '15 21 * * *',
    onTick: async () => {
        try {
            await processFreeTrialZeroAttendanceReminders({
                sendTemplateFn: free_trial_attnedance_remiinder_english,
                jobName: "freeTrialAttendanceReminderEnglishJob",
            });
        } catch (err) {
            console.error("[freeTrialAttendanceReminderEnglishJob] Top-level cron error:", err);
        }
    },
    start: false,
    timeZone: "Asia/Kolkata",
});

/**
 * 9:30 PM IST (21:30) -> free_trial_attnedance_remiinder_hindi
 * Sent on startDate + 4 days to active free trial users with 0 attendance.
 */
export const freeTrialAttendanceReminderHindiJob = CronJob.from({
    cronTime: '30 21 * * *',
    onTick: async () => {
        try {
            await processFreeTrialZeroAttendanceReminders({
                sendTemplateFn: free_trial_attnedance_remiinder_hindi,
                jobName: "freeTrialAttendanceReminderHindiJob",
            });
        } catch (err) {
            console.error("[freeTrialAttendanceReminderHindiJob] Top-level cron error:", err);
        }
    },
    start: false,
    timeZone: "Asia/Kolkata",
});

// =========================================================================
// 📌 TRIAL NON-ATTENDANCE OPTION (Day 8 = startDate + 7 Days)
// 11:00 AM IST -> trial_non_attendance_option_english
// 11:30 AM IST -> trial_non_attendance_option_hindi
// =========================================================================

/**
 * 11:00 AM IST (11:00) -> trial_non_attendance_option_english
 * Sent on startDate + 7 days to active free trial users with 0 attendance,
 * including a non-expiring JWT link to capture opt-in / opt-out preference.
 */
export const trialNonAttendanceOptionEnglishJob = CronJob.from({
    cronTime: '0 11 * * *',
    onTick: async () => {
        try {
            await processFreeTrialZeroAttendanceReminders({
                sendTemplateFn: trial_non_attendance_option_english,
                jobName: "trialNonAttendanceOptionEnglishJob",
                daysOffset: 7,
                buildArgs: (user, cleanPhone, displayName) => [
                    cleanPhone,
                    displayName,
                    createTrialInterestLink(user.id),
                ],
            });
        } catch (err) {
            console.error("[trialNonAttendanceOptionEnglishJob] Top-level cron error:", err);
        }
    },
    start: false,
    timeZone: "Asia/Kolkata",
});

/**
 * 11:30 AM IST (11:30) -> trial_non_attendance_option_hindi
 * Sent on startDate + 7 days to active free trial users with 0 attendance,
 * including a non-expiring JWT link to capture opt-in / opt-out preference.
 */
export const trialNonAttendanceOptionHindiJob = CronJob.from({
    cronTime: '30 11 * * *',
    onTick: async () => {
        try {
            await processFreeTrialZeroAttendanceReminders({
                sendTemplateFn: trial_non_attendance_option_hindi,
                jobName: "trialNonAttendanceOptionHindiJob",
                daysOffset: 7,
                buildArgs: (user, cleanPhone, displayName) => [
                    cleanPhone,
                    displayName,
                    createTrialInterestLink(user.id),
                ],
            });
        } catch (err) {
            console.error("[trialNonAttendanceOptionHindiJob] Top-level cron error:", err);
        }
    },
    start: false,
    timeZone: "Asia/Kolkata",
});
