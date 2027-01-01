import { CronJob } from 'cron';
import { prisma } from '../db/db.js';
import { _14_days_free_yoga_2027, _14_days_free_yoga_2027_hindi, class_reminder, class_reminder_free_yoga_for_all, confirmation_regn, days_yoga_trial_intimation_hindi, festival_greetings, festival_greetings_christmas_new_year, free_online_yoga_trial_reminder, giftwellness_yogsaathi, ignore_template, info_yoga_end_template1, inputs, join_session__mark_attendance, new_year_offer_free_active_subscribers, onetoone_yoga_support, online_free_yoga_trial__joining_details, opi, orientation_program__new, regularity_key_hindi, retreat_info_brochure, session_info, session_particulars, session_reminder, session_reminder__orientation_for_free_trial, session_schedule_notification, share_wellness_14_days_of_free_yoga, subscription_invitation, subscription_offer_, subscription_plan_new_year_offer, template_session_20260627022218, trial_expiry_notification, vijayadashami_greetings, vijaydashmi_greetings_and_referrals, weekly_attendance_status__yogsaathi_sessions, world_meditation_day_greetings, yoga_class_time_details_as_per_ist, yoga_end_info_english, yoga_end_template1_hindi, yoga_info_1_hindi, yoga_offer_reminder, yoga_session_info_f, yoga_subscription_offer, yoga_trail_intimation_, yoga_training_1ram, yoga_training_2, yoga_trial_enrolment, yoga_trial_midway_update__reminder, yoga_trial_participation_reminder, yoga_wt_loss_info, yoga_wt_loss_info_hindi, yogsaathi_class_attendance_reminder, yogsaathi_communication_channels, yogsaathi_contact_detail, yogsaathi_group_access_update, yogsaathi_payment_link_share, yogsaathi_training_brochure_share, your_weekly_yoga_schedule__access_details } from '../utils/messages.js';
import { startOfWeek, addDays, format } from "date-fns";

export const hourlyJob = new CronJob('*/10 * * * *', async () => {
    const now = new Date();

    const scheduledMessages = await prisma.scheduledMessage.findMany({
        where: {
            scheduledDate: {
                gte: new Date(now.getTime() - 15 * 60 * 1000), // within last 15 min
                lte: new Date(now.getTime() + 15 * 60 * 1000)  // or upcoming 15 min
            },
            sent: false
        }
    });

    scheduledMessages.forEach(async (message) => {
        // session_reminder__orientation_for_free_trial
        if (message.templateName === "session_reminder__orientation_for_free_trial") {

            const users = await getUsers(message);

            const { date, time, sessionLink } = message.payload;
            users.map((user) => {

                session_reminder__orientation_for_free_trial(user.phoneNumber, user.name, date, time, sessionLink);
            })

        }

        // class_reminder
        if (message.templateName === "class_reminder") {

            const yogaClass = await prisma.yogaClass.findFirst({
                where: {
                    id: message.payload.classId,
                    isActive: true
                }
            })

            const users = await getUsers(message);
            // const link = await prisma.commonLink.findFirst();
            users.map((user) => {
                // class_reminder_free_yoga_for_all(user.phoneNumber, user.name, yogaClass.focusArea, user.referralCode, user.referralPoints);
                class_reminder(user.phoneNumber, user.name, yogaClass.focusArea, user.referralCode, user.referralPoints);
            })

            await prisma.yogaClass.update({
                where: { id: yogaClass.id },
                data: { isActive: false }
            })


        }

        if (message.templateName === "your_weekly_yoga_schedule__access_details") {
            const users = await getUsers(message);
            const { monday, tuesday, wednesday, thursday, friday, saturday, sunday } = message.payload;
            users.map((user) => {
                your_weekly_yoga_schedule__access_details(user.phoneNumber, user.name, monday, tuesday, wednesday, thursday, friday, saturday, sunday, user.referralCode, user.referralPoints);
            })
        }

        if (message.templateName === "join_session__mark_attendance") {
            const users = await getUsers(message);
            const { sessionLink } = message.payload;
            users.map((user) => {
                join_session__mark_attendance(user.phoneNumber, user.name, user.referralCode, user.referralPoints);
            })
        }

        if (message.templateName === "session_reminder__orientation_for_free_trial") {
            const users = await getUsers(message);
            const { date, time, sessionLink } = message.payload;
            const convertedTime = formatTo12Hour(time);
            users.map((user) => {
                session_reminder__orientation_for_free_trial(user.phoneNumber, user.name, convertedTime, time, sessionLink);
            })
        }

        if (message.templateName === "session_reminder") {
            const users = await getUsers(message);

            const { date, time, sessionLink } = message.payload;
            const convertedTime = formatTo12Hour(time);
            users.map((user) => {
                const classLink = `${process.env.CLASS_BASE_URL}/class/join?ref=${user.referralCode}_${user.referralPoints}`
                session_reminder(user.phoneNumber, user.name, date, convertedTime, classLink);
            })
        }


        if (message.templateName === "giftwellness_yogsaathi") {
            const users = await getUsers(message);
            users.map((user) => {
                giftwellness_yogsaathi(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "yoga_subscription_offer") {

            const users = await getUsers(message);
            for (const user of users) {
                try {
                    await yoga_subscription_offer(user.phoneNumber, user.name);
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending share_wellness_14_days_of_free_yoga to ${user.phoneNumber}:`, error.message);
                }
            }
        }

        if (message.templateName === "weekly_attendance_status__yogsaathi_sessions") {
            const users = await getUsers(message);

            for (const user of users) {
                const records = await getWeeklyAttendance(user.id);
                const weekAttendance = formatAttendance(records);

                await weekly_attendance_status__yogsaathi_sessions(
                    user.phoneNumber,
                    user.name,
                    weekAttendance.Mon,
                    weekAttendance.Tue,
                    weekAttendance.Wed,
                    weekAttendance.Thu,
                    weekAttendance.Fri,
                    weekAttendance.Sat,
                    weekAttendance.Sun
                );

                await new Promise(resolve => setTimeout(resolve, 100));
            }

        }

        if (message.templateName === "subscription_invitation") {
            const users = await getUsers(message);
            users.map((user) => {
                subscription_invitation(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "share_wellness_14_days_of_free_yoga") {

            const users = await getUsers(message);
            for (const user of users) {
                try {
                    await share_wellness_14_days_of_free_yoga(user.phoneNumber, user.name, user.referralCode, user.referralPoints);
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending share_wellness_14_days_of_free_yoga to ${user.phoneNumber}:`, error.message);
                }
            }
        }

        if (message.templateName === "vijayadashami_greetings") {
            const users = await getUsers(message);
            users.map((user) => {
                vijayadashami_greetings(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "vijaydashmi_greetings_and_referrals") {
            const users = await getUsers(message);
            users.map((user) => {
                vijaydashmi_greetings_and_referrals(user.phoneNumber, user.name, user.referralCode, user.referralPoints);
            })
        }

        if (message.templateName === "yoga_trial_midway_update__reminder") {
            const users = await getUsers(message);
            users.map((user) => {
                // yoga_trial_midway_update__reminder(user.phoneNumber,user.name);
                yoga_trial_midway_update__reminder(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "yogsaathi_contact_detail") {
            const users = await getUsers(message);
            users.map((user) => {
                // yoga_trial_midway_update__reminder(user.phoneNumber,user.name);
                yogsaathi_contact_detail(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "yoga_offer_reminder") {
            const users = await getUsers(message);
            users.map((user) => {
                yoga_offer_reminder(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "festival_greetings") {
            const users = await getUsers(message);
            users.map((user) => {
                festival_greetings(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "yogsaathi_communication_channels") {
            const users = await getUsers(message);
            for (const user of users) {
                try {
                    await yogsaathi_communication_channels(user.phoneNumber, user.name);
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending yogsaathi_communication_channels to ${user.phoneNumber}:`, error.message);
                }
            }
        }

        if (message.templateName === "free_online_yoga_trial_reminder") {
            const users = await getUsers(message);
            users.map((user) => {
                free_online_yoga_trial_reminder(user.phoneNumber, user.name);

            })
        }

        if (message.templateName === "yoga_class_time_details_as_per_ist") {
            const users = await getUsers(message);
            users.map((user) => {
                yoga_class_time_details_as_per_ist(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "yoga_trial_participation_reminder") {
            const users = await getUsers(message);
            const { Link } = message.payload;
            users.map((user) => {
                yoga_trial_participation_reminder(user.phoneNumber, user.name, Link);
            })
        }

        if (message.templateName === "21_days_yoga_trial_intimation_hindi") {
            const users = await getUsers(message);
            const link = await prisma.commonLink.findFirst();
            users.map((user) => {
                days_yoga_trial_intimation_hindi(user.phoneNumber, user.name, link.link);
            })
        }

        if (message.templateName === "world_meditation_day_greetings") {
            const users = await getUsers(message);
            users.map((user) => {
                world_meditation_day_greetings(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "festival_greetings_christmas_new_year") {
            const users = await getUsers(message);
            users.map((user) => {
                festival_greetings_christmas_new_year(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "online_free_yoga_trial__joining_details") {
            const users = await getUsers(message);
            const link = await prisma.commonLink.findFirst();
            users.map((user) => {
                online_free_yoga_trial__joining_details(user.phoneNumber, user.name, link.link);
            })
        }

        if (message.templateName === "class_reminder_free_yoga_for_all") {
            const yogaClass = await prisma.yogaClass.findFirst({
                where: {
                    id: message.payload.classId,
                    isActive: true
                }
            })
            const users = await getUsers(message);
            // const link = await prisma.commonLink.findFirst();
            // number, name, link, focusArea
            // users.map((user) => {
            //     // class_reminder(user.phoneNumber, user.name, link.link, yogaClass.focusArea);
            //     class_reminder_free_yoga_for_all(user.phoneNumber, user.name, yogaClass.focusArea, user.referralCode, user.referralPoints);
            //     // class_reminder_free_yoga_for_all(user.phoneNumber, user.name, link.link, yogaClass.focusArea);
            // })

            const today = new Date();
            const tommorow = new Date(today)
            tommorow.setDate(tommorow.getDate() + 1);
            const date = new Intl.DateTimeFormat("en-GB", {
                timeZone: "Asia/Kolkata",
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
            }).format(tommorow);
            
            for (const user of users) {
                try {
                    await class_reminder_free_yoga_for_all(user.phoneNumber, user.name, yogaClass.focusArea, user.referralCode, user.referralPoints,date);
                    await new Promise(resolve => setTimeout(resolve, 200));
                } catch (error) {
                    console.error(`Error sending yogsaathi_class_attendance_reminder to ${user.phoneNumber}:`, error.message);
                }
            }
        }

        if (message.templateName === "subscription_plan_new_year_offer") {
            const users = await getUsers(message);
            users.map((user) => {
                subscription_plan_new_year_offer(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "yoga_training_1ram") {
            const users = await getUsers(message);
            users.map((user) => {
                yoga_training_1ram(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "yoga_training_2") {
            const users = await getUsers(message);
            users.map((user) => {
                yoga_training_2(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "yoga_trail_intimation_") {
            const users = await getUsers(message);
            users.map((user) => {
                yoga_trail_intimation_(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "yogsaathi_payment_link_share") {
            const users = await getUsers(message);
            users.map((user) => {
                yogsaathi_payment_link_share(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "yogsaathi_training_brochure_share") {
            const users = await getUsers(message);
            users.map((user) => {
                yogsaathi_training_brochure_share(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "yoga_trial_enrolment") {
            const users = await getUsers(message);
            users.map((user) => {
                yoga_trial_enrolment(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "opi") {
            const users = await getUsers(message);
            users.map((user) => {
                opi(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "yogsaathi_group_access_update") {
            const users = await getUsers(message);
            for (const user of users) {
                try {
                    await yogsaathi_group_access_update(user.phoneNumber, user.name);
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending yogsaathi_group_access_update to ${user.phoneNumber}:`, error.message);
                }
            }
        }

        if (message.templateName === "inputs") {
            const users = await getUsers(message);
            users.map((user) => {
                inputs(user.phoneNumber, user.name);
            })
        }

        if (message.templateName === "retreat_info_brochure") {
            const users = await getUsers(message);
            users.map((user) => retreat_info_brochure(user.phoneNumber, user.name))
        }

        if (message.templateName === "trial_expiry_notification") {
            const users = await getUsers(message);
            users.map((user) => trial_expiry_notification(user.phoneNumber, user.name))
        }

        if (message.templateName === "session_schedule_notification") {
            const users = await getUsers(message);
            users.map((user) => session_schedule_notification(user.phoneNumber, user.name, message.payload.title, message.payload.speaker, message.payload.date, message.payload.link))
        }

        if (message.templateName === "orientation_program__new") {
            const users = await getUsers(message);
            for (const user of users) {
                try {
                    const classLink = `${process.env.CLASS_BASE_URL}/class/join?ref=${user.referralCode}_${user.referralPoints}`
                    await orientation_program__new(user.phoneNumber, user.name, message.payload.date, message.payload.time, classLink)
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending yogsaathi_class_attendance_reminder to ${user.phoneNumber}:`, error.message);
                }
            }
        }

        if (message.templateName === "regularity_key_hindi") {
            const users = await getUsers(message);
            users.map(user => regularity_key_hindi(user.phoneNumber, user.name))
        }

        if (message.templateName === "session_particulars") {
            const users = await getUsers(message);
            users.map(user => session_particulars(user.phoneNumber, user.name, message.payload.date, message.payload.time, message.payload.link, message.payload.topic, message.payload.durationstart, message.payload.durationend))
        }

        if (message.templateName === "subscription_offer_") {

            const users = await getUsers(message);
            for (const user of users) {
                try {
                    await subscription_offer_(user.phoneNumber, user.name);
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending subscription_offer_ to ${user.phoneNumber}:`, error.message);
                }
            }
        }

        if (message.templateName === "template_session_20260627022218") {
            const users = await getUsers(message);
            users.map(user => template_session_20260627022218(user.phoneNumber, user.name, message.payload.topic, message.payload.date, message.payload.time, message.payload.duration, message.payload.instructor, message.payload.link))
        }

        if (message.templateName === "session_info") {
            const formattedDate = message.payload.date && !isNaN(new Date(message.payload.date))
                ? format(new Date(message.payload.date), "dd/MM/yyyy")
                : message.payload.date;
            const users = await getUsers(message);
            for (const user of users) {
                try {
                    await session_info(user.phoneNumber, user.name, message.payload.topic, formattedDate, message.payload.time, message.payload.duration, message.payload.instructor, message.payload.link);
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending yoga_session_info_f to ${user.phoneNumber}:`, error.message);
                }
            }
        }

        if (message.templateName === "confirmation_regn") {
            const users = await getUsers(message);
            users.map(user => confirmation_regn(user.phoneNumber, user.name, message.payload.date, message.payload.time, message.payload.link))
        }

        if (message.templateName === "onetoone_yoga_support") {
            const users = await getUsers(message);
            users.map(user => onetoone_yoga_support(user.phoneNumber, user.name))
        }

        if (message.templateName === "yoga_session_info_f") {
            const users = await getUsers(message);
            for (const user of users) {
                try {
                    await yoga_session_info_f(user.phoneNumber, user.name);
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending yoga_session_info_f to ${user.phoneNumber}:`, error.message);
                }
            }
        }

        if (message.templateName === "yogsaathi_class_attendance_reminder") {
            const users = await getUsers(message);
            for (const user of users) {
                try {
                    await yogsaathi_class_attendance_reminder(user.phoneNumber, user.name || "Yogi");
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending yogsaathi_class_attendance_reminder to ${user.phoneNumber}:`, error.message);
                }
            }
        }

        if (message.templateName === "ignore_template") {
            const users = await getUsers(message);
            for (const user of users) {
                try {
                    await ignore_template(user.phoneNumber, user.name || "Yogi");
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending ignore_template to ${user.phoneNumber}:`, error.message);
                }
            }
        }

        if (message.templateName === "info_yoga_end_template1"){
            const users = await getUsers(message);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            for (const user of users) {
                try {
                    // Check using expiresAt >= today instead of status
                    const activeSub = 
                        user.subscription?.find(s => s.plan?.isFreeTrial && new Date(s.expiresAt) >= today) ||
                        user.subscription?.find(s => !s.plan?.isFreeTrial && new Date(s.expiresAt) >= today) ||
                        user.subscription?.[0];

                    const expiryDate = activeSub?.expiresAt
                        ? new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(activeSub.expiresAt))
                        : "today";

                    await info_yoga_end_template1(user.phoneNumber, user.name || "Yogi", expiryDate);
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending info_yoga_end_template1 to ${user.phoneNumber}:`, error.response?.data || error.message);
                }
            }
        }


        if (message.templateName === "yoga_end_template1_hindi"){
            const users = await getUsers(message);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            for (const user of users) {
                try {
                    // Check using expiresAt >= today instead of status
                    const activeSub =
                        user.subscription?.find(s => s.plan?.isFreeTrial && new Date(s.expiresAt) >= today) ||
                        user.subscription?.find(s => !s.plan?.isFreeTrial && new Date(s.expiresAt) >= today) ||
                        user.subscription?.[0];

                    const expiryDate = activeSub?.expiresAt
                        ? new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(activeSub.expiresAt))
                        : "today";
                    console.log("expiryDate", expiryDate);
                    await yoga_end_template1_hindi(user.phoneNumber, expiryDate, user.name || "Yogi");
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending yoga_end_template1_hindi to ${user.phoneNumber}:`, error.response?.data || error.message);
                }
            }
        }


        if (message.templateName === "yoga_end_info_english") {
            const users = await getUsers(message);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            for (const user of users) {
                try {
                    // Check using expiresAt >= today instead of status
                    const activeSub =
                        user.subscription?.find(s => s.plan?.isFreeTrial && new Date(s.expiresAt) >= today) ||
                        user.subscription?.find(s => !s.plan?.isFreeTrial && new Date(s.expiresAt) >= today) ||
                        user.subscription?.[0];

                    const expiryDate = activeSub?.expiresAt
                        ? new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(activeSub.expiresAt))
                        : "today";
                    console.log("expiryDate",expiryDate);
                    await yoga_end_info_english(user.phoneNumber, user.name || "Yogi", expiryDate);
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending yoga_end_info_english to ${user.phoneNumber}:`, error.response?.data || error.message);
                }
            }
        }


        if (message.templateName === "_14_days_free_yoga_2027") {
            await dispatchTrialRestartInvites(message, _14_days_free_yoga_2027, "14_days_free_yoga_2027");
        }

        if (message.templateName === "_14_days_free_yoga_2027_hindi") {
            await dispatchTrialRestartInvites(message, _14_days_free_yoga_2027_hindi, "14_days_free_yoga_2027_hindi");
        }

        if (message.templateName === "yoga_wt_loss_info") {
            await dispatchSimpleTemplateBroadcast(message, yoga_wt_loss_info, "yoga_wt_loss_info");
        }

        if (message.templateName === "yoga_wt_loss_info_hindi") {
            await dispatchSimpleTemplateBroadcast(message, yoga_wt_loss_info_hindi, "yoga_wt_loss_info_hindi");
        }

        if (message.templateName === "new_year_offer_free_active_subscribers") {
            const users = await getUsers(message);
            for (const user of users) {
                try {
                    await new_year_offer_free_active_subscribers(user.phoneNumber, user.name || "Yogi");
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending new_year_offer_free_active_subscribers to ${user.phoneNumber}:`, error.message);
                }
            }
        }

        if (message.templateName === "yoga_info_1_hindi") {
            const users = await getUsers(message);
            for (const user of users) {
                try {
                    await yoga_info_1_hindi(user.phoneNumber, user.name || "Yogi");
                    await new Promise(resolve => setTimeout(resolve, 100));
                } catch (error) {
                    console.error(`Error sending yoga_info_1_hindi to ${user.phoneNumber}:`, error.message);
                }
            }
        }

    });

    scheduledMessages.forEach(async (message) => {
        await prisma.scheduledMessage.update({
            where: { id: message.id },
            data: { sent: true }
        });
    });
}, {
    scheduled: true,
    timezone: "Asia/Kolkata"
});


/**
 * Shared dispatcher for simple scheduled templates requiring only (phoneNumber, name).
 */
async function dispatchSimpleTemplateBroadcast(message, sendTemplateFn, templateLabel) {
    const users = await getUsers(message);
    for (const user of users) {
        try {
            const cleanPhone = String(user.phoneNumber || "").trim();
            if (!cleanPhone) continue;
            await sendTemplateFn(cleanPhone, user.name || "Yogi");
            await new Promise((resolve) => setTimeout(resolve, 100));
        } catch (error) {
            console.error(`Error sending ${templateLabel} to ${user.phoneNumber}:`, error.response?.data || error.message);
        }
    }
}

/**
 * Shared dispatcher for English and Hindi 14-day trial restart templates.
 */
async function dispatchTrialRestartInvites(message, sendTemplateFn, metaTemplateName) {
    const rawDate = message.payload?.date || "2027-01-04";
    const trialStartDate = new Date(`${String(rawDate).slice(0, 10)}T01:00:00+05:30`);
    const users = await getUsers(message);

    for (const user of users) {
        try {
            const cleanPhone = String(user.phoneNumber || "").trim();
            if (!cleanPhone) continue;

            const response = await sendTemplateFn(cleanPhone, user.name || "Yogi");
            const rawWamid =
                response?.data?.message_id ||
                response?.data?.wamid ||
                response?.data?.messages?.[0]?.id ||
                null;
            const wamid = rawWamid && String(rawWamid).trim() ? String(rawWamid).trim() : null;

            const invitePayload = {
                userId: user.id,
                phoneNumber: cleanPhone,
                templateName: metaTemplateName,
                wamid,
                trialStartDate,
                status: "SENT",
            };

            try {
                await prisma.trialRestartInvite.create({ data: invitePayload });
            } catch (dbErr) {
                // If ChatMitra returns a non-unique batch/placeholder ID across recipients, still record invite without wamid
                if (dbErr?.code === "P2002" && wamid) {
                    await prisma.trialRestartInvite.create({
                        data: { ...invitePayload, wamid: null },
                    });
                } else {
                    throw dbErr;
                }
            }

            await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
            console.error(`Error sending ${metaTemplateName} to ${user.phoneNumber}:`, error.response?.data || error.message);
        }
    }
}

function getWeekRange() {
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 }); // Monday
    return { weekStart, today };
}

async function getWeeklyAttendance(userId) {
    const { weekStart, today } = getWeekRange();

    const records = await prisma.attendance.findMany({
        where: {
            userId,
            yogaClass: {
                date: {
                    gte: weekStart,
                    lte: today,
                },
            },
        },
        include: { yogaClass: true },
    });

    return records;
}

function formatAttendance(records) {
    const today = new Date();
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const attendanceMap = {};

    // Default `_`
    days.forEach((day) => (attendanceMap[day] = "_"));

    records.forEach((rec) => {
        const day = format(rec.yogaClass.date, "EEE"); // "Mon", "Tue"...
        if (rec.attended) {
            attendanceMap[day] = "P";
        }
        if (!rec.attended && rec.yogaClass.date < today) {
            attendanceMap[day] = "A";
        }
    });

    // Now ensure: Past days with no record = "A"
    days.forEach((day, idx) => {
        const weekDayDate = addDays(startOfWeek(today, { weekStartsOn: 1 }), idx);

        if (weekDayDate < today && attendanceMap[day] === "_") {
            attendanceMap[day] = "A";   // 🔥 mark absent if no record in past
        }

        if (weekDayDate > today) {
            attendanceMap[day] = "_";   // 🔥 keep future days blank
        }
    });

    return attendanceMap;
}

/**
 * Filters out lead/registrant recipients whose phone number belongs to a user with messagesBlock = true.
 */
async function filterOutBlockedByPhone(recipients) {
    if (!recipients || recipients.length === 0) return recipients;
    const blockedUsers = await prisma.user.findMany({
        where: { messagesBlock: true },
        select: { phoneNumber: true },
    });
    if (blockedUsers.length === 0) return recipients;

    const blockedPhones = new Set();
    for (const u of blockedUsers) {
        if (!u.phoneNumber) continue;
        const clean = String(u.phoneNumber).trim();
        blockedPhones.add(clean);
        blockedPhones.add(clean.replace(/^\+91/, ""));
        if (/^\d{10}$/.test(clean)) blockedPhones.add(`+91${clean}`);
    }

    return recipients.filter((r) => {
        const phone = String(r.phoneNumber || "").trim();
        if (!phone) return false;
        const noPrefix = phone.replace(/^\+91/, "");
        return !blockedPhones.has(phone) && !blockedPhones.has(noPrefix);
    });
}

export async function getUsers(message) {
    const now = new Date();
    const audience = message.targetAudience;

    // Timezone-safe IST (+5:30) calculation for "end of tomorrow in IST" (23:59:59.999 IST)
    // Ensures active subscriptions and any trial/subscription starting tomorrow are always included regardless of server UTC time
    const istOffsetMs = 5.5 * 60 * 60 * 1000;
    const nowIST = new Date(Date.now() + istOffsetMs);
    const tomorrowIST = new Date(nowIST.getTime() + 24 * 60 * 60 * 1000);
    const tYear = tomorrowIST.getUTCFullYear();
    const tMonth = String(tomorrowIST.getUTCMonth() + 1).padStart(2, '0');
    const tDay = String(tomorrowIST.getUTCDate()).padStart(2, '0');
    const tomorrowEndOfDayIST = new Date(`${tYear}-${tMonth}-${tDay}T23:59:59.999+05:30`);

    // Extract optional start & end date bounds for filtering user group
    const filterStartDate = message.filterStartDate || message.payload?.filterStartDate || message.payload?.startDateFilter;
    const filterEndDate = message.filterEndDate || message.payload?.filterEndDate || message.payload?.endDateFilter;

    let startBound = null;
    let endBound = null;

    if (filterStartDate) {
        if (typeof filterStartDate === 'string' && filterStartDate.length === 10) {
            startBound = new Date(`${filterStartDate}T00:00:00+05:30`);
        } else {
            startBound = new Date(filterStartDate);
        }
    }

    if (filterEndDate) {
        if (typeof filterEndDate === 'string' && filterEndDate.length === 10) {
            endBound = new Date(`${filterEndDate}T23:59:59.999+05:30`);
        } else {
            endBound = new Date(filterEndDate);
        }
    }

    const isWithinDateRange = (dateToCheck) => {
        if (!startBound && !endBound) return true;
        if (!dateToCheck) return false;
        const d = new Date(dateToCheck);
        if (startBound && d < startBound) return false;
        if (endBound && d > endBound) return false;
        return true;
    };

    // 1. Handle Simple Cases
    if (audience === "Leads") {
        const where = {};
        if (startBound || endBound) {
            where.createdAt = {};
            if (startBound) where.createdAt.gte = startBound;
            if (endBound) where.createdAt.lte = endBound;
        }
        const leads = await prisma.lead.findMany({});
        return filterOutBlockedByPhone(leads);
    }

    if (audience === "Dietician-Leads") {
        const where = {};
        if (startBound || endBound) {
            where.createdAt = {};
            if (startBound) where.createdAt.gte = startBound;
            if (endBound) where.createdAt.lte = endBound;
        }
        const leads = await prisma.dieticianLead.findMany({ where });
        return filterOutBlockedByPhone(leads.map(lead => ({
            id: lead.id,
            name: lead.name,
            phoneNumber: lead.mobile,
            email: null
        })));
    }

    if (audience === "Blocked-Users") {
        const where = { messagesBlock: true };
        if (startBound || endBound) {
            where.createdAt = {};
            if (startBound) where.createdAt.gte = startBound;
            if (endBound) where.createdAt.lte = endBound;
        }
        return await prisma.user.findMany({ where });
    }

    if (audience === "ALL") {
        const where = { messagesBlock: false };
        if (startBound || endBound) {
            where.createdAt = {};
            if (startBound) where.createdAt.gte = startBound;
            if (endBound) where.createdAt.lte = endBound;
        }
        return await prisma.user.findMany({ where });
    }

    if (audience === "ADMIN") {
        return await prisma.user.findMany({ where: { role: "ADMIN", messagesBlock: false } });
    }

    if (audience === "Dietician-Registrants") {
        const where = { status: "PAID" };
        if (startBound || endBound) {
            where.createdAt = {};
            if (startBound) where.createdAt.gte = startBound;
            if (endBound) where.createdAt.lte = endBound;
        }
        const registrations = await prisma.dieticianSessionRegistration.findMany({
            where
        });
        return filterOutBlockedByPhone(registrations.map(reg => ({
            id: reg.id,
            name: reg.name,
            phoneNumber: reg.phone,
            email: reg.email
        })));
    }

    if (audience === "Yoga-Session-Registrants") {
        const where = { status: "PAID" };
        if (startBound || endBound) {
            where.createdAt = {};
            if (startBound) where.createdAt.gte = startBound;
            if (endBound) where.createdAt.lte = endBound;
        }
        const registrations = await prisma.yogaSessionRegistration.findMany({
            where
        });
        return filterOutBlockedByPhone(registrations.map(reg => ({
            id: reg.id,
            name: reg.name,
            phoneNumber: reg.phone,
            email: reg.email
        })));
    }

    if (audience === "Free-Trial-And-Dietician-Registrants") {
        const paidRegistrations = await prisma.dieticianSessionRegistration.findMany({
            where: { status: "PAID" },
            select: { phone: true, email: true }
        });
        const phones = paidRegistrations.map(r => r.phone);
        const cleanPhones = phones.map(p => p.replace(/^\+91/, ""));
        const emails = paidRegistrations.map(r => r.email);

        const matchUsers = await prisma.user.findMany({
            where: {
                messagesBlock: false,
                OR: [
                    { phoneNumber: { in: phones } },
                    { phoneNumber: { in: cleanPhones } },
                    { email: { in: emails } }
                ]
            },
            include: {
                subscription: {
                    orderBy: { expiresAt: 'desc' },
                    include: { plan: true }
                }
            }
        });

        return matchUsers.filter(user =>
            user.subscription.some(s => 
                s.plan?.isFreeTrial && 
                (s.status === "active" || !s.status) &&
                new Date(s.expiresAt) >= now && 
                new Date(s.startDate) <= tomorrowEndOfDayIST &&
                (isWithinDateRange(s.startDate) || isWithinDateRange(s.createdAt) || isWithinDateRange(user.createdAt))
            )
        ).map(user => ({
            id: user.id,
            name: user.name,
            phoneNumber: user.phoneNumber,
            email: user.email
        }));
    }

    // 2. Fetch with Subscriptions for Filtering (exclude blocked users at DB level)
    const allUsers = await prisma.user.findMany({
        where: {
            messagesBlock: false,
        },
        include: {
            subscription: {
                orderBy: { expiresAt: 'desc' }, // Sort by expiration so the best record is on top
                include: { plan: true },
            },
        },
    });

    const filteredUsers = allUsers.filter(user => {
        // Always include Admins if that's your intended behavior
        if (user.role === "ADMIN") return true;

        if (user.subscription.length === 0) {
            return audience === "New-Users" && isWithinDateRange(user.createdAt);
        }

        // Helper to check if subscription or registration date matches optional filter range
        const isSubWithinFilter = (sub) => {
            if (!startBound && !endBound) return true;
            if (!sub) return false;
            return isWithinDateRange(sub.startDate) || isWithinDateRange(sub.createdAt) || isWithinDateRange(user.createdAt);
        };

        // ✅ Check for active subscription or starting by tomorrow in IST
        // Includes: currently active (startDate <= now) + starting tomorrow (startDate <= tomorrowEndOfDayIST)
        const activePaidSub = user.subscription.find(s => 
            !s.plan?.isFreeTrial && 
            (s.status === "active" || !s.status) &&
            new Date(s.expiresAt) >= now && 
            new Date(s.startDate) <= tomorrowEndOfDayIST
        );
        const activeTrialSub = user.subscription.find(s => 
            s.plan?.isFreeTrial && 
            (s.status === "active" || !s.status) &&
            new Date(s.expiresAt) >= now && 
            new Date(s.startDate) <= tomorrowEndOfDayIST
        );

        switch (audience) {
            case "Active-Free-Trial":
                if (startBound || endBound) {
                    return !!activeTrialSub && !activePaidSub && isSubWithinFilter(activeTrialSub);
                }
                return !!activeTrialSub && !activePaidSub;

            case "Inactive-Free-Trial":
                // They have trials, but none are active or starting tomorrow, and they don't have a paid sub
                if (startBound || endBound) {
                    return user.subscription.some(s => s.plan?.isFreeTrial && (isWithinDateRange(s.startDate) || isWithinDateRange(s.createdAt))) && !activeTrialSub && !activePaidSub;
                }
                return user.subscription.some(s => s.plan?.isFreeTrial) && !activeTrialSub && !activePaidSub;

            case "Active-Subscribers":
                if (startBound || endBound) {
                    return !!activePaidSub && isSubWithinFilter(activePaidSub);
                }
                return !!activePaidSub;

            case "Inactive-Subscribers":
                // They have paid plans, but none are active or starting tomorrow
                if (startBound || endBound) {
                    return user.subscription.some(s => !s.plan?.isFreeTrial && (isWithinDateRange(s.startDate) || isWithinDateRange(s.createdAt))) && !activePaidSub;
                }
                return user.subscription.some(s => !s.plan?.isFreeTrial) && !activePaidSub;

            case "Active-Trial-And-Subscribers":
                if (startBound || endBound) {
                    const validTrial = activeTrialSub && isSubWithinFilter(activeTrialSub);
                    const validPaid = activePaidSub && isSubWithinFilter(activePaidSub);
                    return !!validTrial || !!validPaid;
                }
                return !!activeTrialSub || !!activePaidSub;

            default:
                return false;
        }
    });

    return filteredUsers;
}

function formatTo12Hour(time24) {
    if (!time24) return "";
    const [hours, minutes] = time24.split(":").map(Number);
    const ampm = hours >= 12 ? "PM" : "AM";
    const hours12 = hours % 12 || 12;
    return `${hours12}:${minutes.toString().padStart(2, "0")} ${ampm}`;
}
