import crypto from "crypto";
import { prisma } from "../db/db.js";
import {
    sendTrial2027AcceptedMessage,
    sendTrial2027NewYearOfferMessage,
    sendTrial2027SpecialPricingMessage,
    sendTrial2027ReferralShareMessage,
    sendWeightLossDetailsMessage,
    sendWeightLossPricingMessage
} from "../utils/messages.js";

const DEFAULT_TRIAL_START_DATE = "2027-01-04";

/**
 * Verifies ChatMitra's plain-hex HMAC-SHA256 `X-Webhook-Signature` header against raw request body.
 */
export function verifyChatMitraSignature(rawBody, receivedSignature, secret) {
    if (!secret) return true; // If no secret configured, skip verification
    if (!rawBody || !receivedSignature) return false;

    const expectedHex = crypto
        .createHmac("sha256", secret)
        .update(rawBody)
        .digest("hex");

    const cleanReceived = String(receivedSignature).trim().replace(/^sha256=/i, "");
    const expectedBuf = Buffer.from(expectedHex, "utf8");
    const receivedBuf = Buffer.from(cleanReceived, "utf8");

    if (expectedBuf.length !== receivedBuf.length) {
        return false;
    }
    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

/**
 * Returns possible DB phone formats for an incoming WhatsApp number (e.g. "9198...", "+9198...", "98...").
 */
export function normalizePhoneVariants(rawPhone) {
    const digits = String(rawPhone || "").replace(/\D/g, "");
    if (!digits) return [];

    const variants = new Set([String(rawPhone).trim(), digits, `+${digits}`]);
    if (digits.startsWith("91") && digits.length === 12) {
        const local10 = digits.slice(2);
        variants.add(local10);
        variants.add(`+91${local10}`);
        variants.add(`91${local10}`);
    } else if (digits.length === 10) {
        variants.add(`91${digits}`);
        variants.add(`+91${digits}`);
    }
    return Array.from(variants).filter(Boolean);
}

/**
 * Formats a Date into both readable ordinal form ("4th January 2027") and dot form ("04.01.2027") in IST.
 */
export function formatTrialDatesIST(date) {
    const d = new Date(date);
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).formatToParts(d);

    const dayNum = Number(parts.find((p) => p.type === "day")?.value || "1");
    const monthName = parts.find((p) => p.type === "month")?.value || "";
    const yearStr = parts.find((p) => p.type === "year")?.value || "";

    const mod100 = dayNum % 100;
    const suffix =
        mod100 >= 11 && mod100 <= 13
            ? "th"
            : dayNum % 10 === 1
            ? "st"
            : dayNum % 10 === 2
            ? "nd"
            : dayNum % 10 === 3
            ? "rd"
            : "th";

    const numericParts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }).format(d);

    const startDateLongHindi = new Intl.DateTimeFormat("hi-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(d);

    return {
        startDateLong: `${dayNum}${suffix} ${monthName} ${yearStr}`,
        startDateLongHindi,
        startDateDot: numericParts.replace(/\//g, "."),
    };
}

/**
 * Extracts normalized fields from ChatMitra webhook payloads across `message.received` and `message.sent`.
 */
export function extractWebhookDetails(payload = {}) {
    const data = payload.data && typeof payload.data === "object" ? payload.data : payload;
    const event = String(payload.event || data.event || "").trim().toLowerCase();

    const senderPhone =
        data.from ||
        data.sender ||
        data.phone ||
        data.mobile ||
        data.phoneNumber ||
        data.recipient_mobile_number ||
        data.contact?.wa_id ||
        data.contact?.phone ||
        data.contact?.mobile ||
        data.customer?.phone ||
        payload.from ||
        "";

    const templateBtn =
        (typeof data.message?.template_button === "object" && data.message?.template_button) ||
        (typeof data.template_button === "object" && data.template_button) ||
        {};
    const buttonObj =
        (typeof data.message?.button === "object" && data.message?.button) ||
        (typeof data.button === "object" && data.button) ||
        {};
    const interactiveReply =
        data.message?.interactive?.button_reply ||
        data.interactive?.button_reply ||
        data.message?.button_reply ||
        data.button_reply ||
        data.reply ||
        {};

    const replyId = String(
        data.replyId ||
        data.reply_id ||
        templateBtn?.id ||
        templateBtn?.payload ||
        buttonObj?.payload ||
        buttonObj?.id ||
        interactiveReply?.id ||
        (typeof data.payload === "string" ? data.payload : "") ||
        ""
    ).trim();

    const buttonText = String(
        (typeof data.message?.button === "string" ? data.message.button : buttonObj?.text) ||
        (typeof data.button === "string" ? data.button : "") ||
        templateBtn?.text ||
        interactiveReply?.title ||
        data.message?.text?.body ||
        (typeof data.message?.text === "string" ? data.message.text : "") ||
        data.message?.body ||
        data.text ||
        data.body ||
        ""
    ).trim();

    const templateName = String(
        templateBtn?.template_name ||
        data.message?.template?.name ||
        ""
    ).trim();

    const contextMessageId = String(
        data.context?.message_id ||
        data.context?.id ||
        data.message?.context?.message_id ||
        data.message?.context?.id ||
        ""
    ).trim() || null;

    const wamid = String(
        data.wamid ||
        data.message_id ||
        data.id ||
        ""
    ).trim() || null;

    return {
        event,
        senderPhone: String(senderPhone).trim(),
        replyId,
        buttonText,
        templateName,
        contextMessageId,
        wamid,
    };
}

/**
 * Maps inbound button payload / label text cleanly to a domain action (English & Hindi).
 */
export function classifyTrialWebhookAction({ replyId = "", buttonText = "", templateName = "" }) {
    const idNorm = replyId.trim().toLowerCase();
    const labelNorm = buttonText.trim().toLowerCase();
    const tplNorm = templateName.trim().toLowerCase();

    // 1. New Year Offer Flow (Message 2 & Message 3)
    if (
        idNorm === "new_year_offer_2027" ||
        idNorm === "new_year_offer_2027_hi" ||
        labelNorm.includes("new year offer") ||
        labelNorm.includes("नववर्ष ऑफ़र") ||
        labelNorm.includes("नववर्ष ऑफर")
    ) {
        return "NEW_YEAR_OFFER";
    }

    if (
        idNorm === "new_year_offer_proceed_2027" ||
        idNorm === "new_year_offer_proceed_2027_hi" ||
        labelNorm === "proceed" ||
        labelNorm.includes("जारी रखें")
    ) {
        return "NEW_YEAR_OFFER_PROCEED";
    }

    // 2. Invite Friends & Relatives (legacy backwards-compatibility, English + Hindi)
    if (
        idNorm === "invite_friends_relatives_2027" ||
        idNorm === "invite_friends_relatives_2027_hi" ||
        labelNorm.includes("invite friends") ||
        labelNorm.includes("आमंत्रित करें") ||
        labelNorm.includes("मित्रों और रिश्तेदारों")
    ) {
        return "INVITE_RELATIVES";
    }

    // 3. Accept / Confirm Trial (English + Hindi)
    if (
        idNorm === "restart_trial_yes" ||
        idNorm === "yes_avail_trial" ||
        idNorm.includes("14_days_free_yoga_2027_qr_0") ||
        idNorm.includes("14_days_free_yoga_2027_hindi_qr_0") ||
        labelNorm.includes("confirm trial") ||
        labelNorm.includes("want to avail") ||
        labelNorm.includes("yes, i want to avail") ||
        labelNorm === "yes, interested" ||
        labelNorm.includes("ट्रायल की पुष्टि करें") ||
        labelNorm.includes("पुष्टि करें")
    ) {
        return "AVAIL_TRIAL";
    }

    // 4. Decline (English + Hindi)
    if (
        idNorm === "restart_trial_no" ||
        idNorm.includes("14_days_free_yoga_2027_qr_1") ||
        idNorm.includes("14_days_free_yoga_2027_hindi_qr_1") ||
        labelNorm.includes("do not continue") ||
        labelNorm.includes("not interested") ||
        labelNorm === "no, thanks" ||
        labelNorm.includes("जारी नहीं रखना चाहते")
    ) {
        return "DECLINE";
    }

    // 4. Weight Loss Flow (English & Hindi)
    if (
        tplNorm === "yoga_wt_loss_info" ||
        tplNorm === "yoga_wt_loss_info_hindi" ||
        idNorm.includes("yoga_wt_loss_info") ||
        idNorm === "weight_loss_view_details" ||
        labelNorm.includes("view details") ||
        idNorm.includes("view details") ||
        labelNorm.includes("अधिक जानकारी") ||
        idNorm.includes("अधिक जानकारी")
    ) {
        return "WEIGHT_LOSS_VIEW_DETAILS";
    }

    if (
        idNorm === "weight_loss_view_price" ||
        idNorm === "weight_loss_view_price_hi" ||
        labelNorm.includes("view price details") ||
        idNorm.includes("view price details") ||
        labelNorm.includes("कीमत देखें") ||
        idNorm.includes("कीमत देखें")
    ) {
        return "WEIGHT_LOSS_VIEW_PRICE";
    }


    return null;
}

/**
 * Builds startDate (01:00 IST) and expiresAt (startDate + duration - 1 day at 21:00 IST).
 */
export function buildTrialWindowIST(trialStartDate, durationDays = 14) {
    const start = new Date(trialStartDate);
    // Normalize to IST calendar day at 01:00 IST + 21:00 IST expiry (matching auth.controller.js)
    const istDateStr = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(start);

    const startDate = new Date(`${istDateStr}T01:00:00+05:30`);
    const expiryDateIST = new Date(startDate.getTime() + (durationDays - 1) * 24 * 60 * 60 * 1000);
    const expDateStr = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(expiryDateIST);

    const expiresAt = new Date(`${expDateStr}T21:00:00+05:30`);
    return { startDate, expiresAt };
}

/**
 * Finds the matching TrialRestartInvite (by wamid context first, else latest invite for user).
 */
async function findTargetInvite(db, userId, contextMessageId) {
    if (contextMessageId) {
        const byWamid = await db.trialRestartInvite.findFirst({
            where: { wamid: contextMessageId, userId },
        });
        if (byWamid) return byWamid;
    }

    return db.trialRestartInvite.findFirst({
        where: {
            userId,
            templateName: { in: ["14_days_free_yoga_2027", "14_days_free_yoga_2027_hindi"] },
        },
        orderBy: { createdAt: "desc" },
    });
}

/**
 * Determines whether the response should be sent in Hindi or English.
 * Checks explicit template/button signals from the incoming webhook event first,
 * falling back to the matched TrialRestartInvite record only when the reply itself
 * carries no language signal (e.g. an unbound raw button or ambiguous text).
 */
function resolveReplyLanguage(invite, details) {
    const tpl = String(details.templateName || "").trim().toLowerCase();
    const id = String(details.replyId || "").trim().toLowerCase();
    const text = String(details.buttonText || "").trim();
    const textLower = text.toLowerCase();

    if (tpl.includes("hindi") || id.includes("_hi") || id.includes("hindi")) return "hi";
    if (/[\u0900-\u097F]/.test(text) || /[\u0900-\u097F]/.test(id)) return "hi";

    if (
        tpl === "14_days_free_yoga_2027" ||
        tpl === "yoga_wt_loss_info" ||
        id === "new_year_offer_2027" ||
        id === "new_year_offer_proceed_2027" ||
        id === "invite_friends_relatives_2027" ||
        id === "weight_loss_view_price" ||
        id === "restart_trial_yes" ||
        id === "yes_avail_trial" ||
        id.startsWith("14_days_free_yoga_2027_qr_") ||
        [
            "confirm trial",
            "do not continue",
            "new year offer",
            "proceed",
            "invite friends",
            "invite friends & relatives",
            "want to avail",
            "yes, i want to avail",
            "view details",
            "view price details",
            "not interested",
        ].includes(textLower)
    ) {
        return "en";
    }

    if (invite?.templateName === "14_days_free_yoga_2027_hindi") return "hi";
    return "en";
}

/**
 * Main webhook processor for ChatMitra `message.sent` and `message.received` events.
 */
export async function processChatMitraWebhookEvent(
    payload,
    {
        db = prisma,
        sendAcceptedFn = sendTrial2027AcceptedMessage,
        sendNewYearOfferFn = sendTrial2027NewYearOfferMessage,
        sendSpecialPricingFn = sendTrial2027SpecialPricingMessage,
        sendReferralShareFn = sendTrial2027ReferralShareMessage,
        sendWeightLossDetailsFn = sendWeightLossDetailsMessage,
        sendWeightLossPricingFn = sendWeightLossPricingMessage,
        baseUrl = process.env.CLASS_BASE_URL || "https://yogsaathi.com",
    } = {}
) {
    const details = extractWebhookDetails(payload);
    const normalizedBaseUrl = String(baseUrl).trim().replace(/\/+$/, "");

    // Handle outbound `message.sent` so `wamid` gets bound to the invite if not returned synchronously
    if (details.event === "message.sent") {
        if (!details.wamid || !details.senderPhone) {
            return { handled: false, reason: "missing_wamid_or_phone" };
        }
        const phoneVariants = normalizePhoneVariants(details.senderPhone);
        const pendingInvite = await db.trialRestartInvite.findFirst({
            where: {
                phoneNumber: { in: phoneVariants },
                wamid: null,
            },
            orderBy: { createdAt: "desc" },
        });

        if (pendingInvite) {
            try {
                await db.trialRestartInvite.update({
                    where: { id: pendingInvite.id },
                    data: { wamid: details.wamid },
                });
                return { handled: true, action: "BOUND_WAMID", inviteId: pendingInvite.id };
            } catch (wamidErr) {
                if (wamidErr?.code === "P2002") {
                    return { handled: false, reason: "duplicate_wamid_ignored" };
                }
                throw wamidErr;
            }
        }

        return { handled: false, reason: "no_unbound_invite" };
    }

    if (details.event !== "message.received") {
        return { handled: false, reason: `ignored_event:${details.event || "unknown"}` };
    }

    const action = classifyTrialWebhookAction(details);
    if (!action) {
        return { handled: false, reason: "unrecognized_reply" };
    }

    const phoneVariants = normalizePhoneVariants(details.senderPhone);
    if (phoneVariants.length === 0) {
        return { handled: false, reason: "missing_sender_phone" };
    }

    const user = await db.user.findFirst({
        where: { phoneNumber: { in: phoneVariants } },
        select: {
            id: true,
            name: true,
            phoneNumber: true,
            role: true,
            referralCode: true,
            referralPoints: true,
        },
    });

    // Weight Loss info flow works for both registered users and non-user leads
    if (action === "WEIGHT_LOSS_VIEW_DETAILS") {
        const targetPhone = user?.phoneNumber || details.senderPhone;
        const displayName = user?.name || payload?.contact?.name || payload?.data?.contact?.name || "Friend";
        const weightLossLang = resolveReplyLanguage(null, details);
        await sendWeightLossDetailsFn(targetPhone, displayName, weightLossLang);
        return { handled: true, action, language: weightLossLang, userId: user?.id || null };
    }

    if (action === "WEIGHT_LOSS_VIEW_PRICE") {
        const targetPhone = user?.phoneNumber || details.senderPhone;
        const displayName = user?.name || payload?.contact?.name || payload?.data?.contact?.name || "Friend";
        const weightLossLang = resolveReplyLanguage(null, details);
        await sendWeightLossPricingFn(targetPhone, displayName, weightLossLang);
        return { handled: true, action, language: weightLossLang, userId: user?.id || null };
    }

    if (!user) {
        return { handled: false, reason: "user_not_found" };
    }

    const invite = await findTargetInvite(db, user.id, details.contextMessageId);
    const language = resolveReplyLanguage(invite, details);

    // ------------------------------------------------------------------
    // 1. User clicked "New Year Offer" / "नववर्ष ऑफ़र" -> Message 2
    // ------------------------------------------------------------------
    if (action === "NEW_YEAR_OFFER") {
        const trialStart =
            invite?.trialStartDate || new Date(`${DEFAULT_TRIAL_START_DATE}T01:00:00+05:30`);
        const { startDate, expiresAt } = buildTrialWindowIST(trialStart, 14);
        const { startDateDot } = formatTrialDatesIST(startDate);
        const { startDateDot: trialEndDateDot } = formatTrialDatesIST(expiresAt);

        await sendNewYearOfferFn({
            number: user.phoneNumber,
            name: user.name || "Yogi",
            startDateDot,
            trialEndDateDot,
            plansUrl: `${normalizedBaseUrl}/price`,
            language,
        });

        return {
            handled: true,
            action: "NEW_YEAR_OFFER",
            language,
            userId: user.id,
        };
    }

    // ------------------------------------------------------------------
    // 2. User clicked "Proceed" / "जारी रखें" -> Message 3 (Special Prices)
    // ------------------------------------------------------------------
    if (action === "NEW_YEAR_OFFER_PROCEED") {
        await sendSpecialPricingFn({
            number: user.phoneNumber,
            name: user.name || "Yogi",
            subscribeUrl: `${normalizedBaseUrl}/price`,
            language,
        });

        return {
            handled: true,
            action: "NEW_YEAR_OFFER_PROCEED",
            language,
            userId: user.id,
        };
    }

    // ------------------------------------------------------------------
    // 3. User clicked "Invite Friends & Relatives" (legacy support)
    // ------------------------------------------------------------------
    if (action === "INVITE_RELATIVES") {
        const trialStart =
            invite?.trialStartDate || new Date(`${DEFAULT_TRIAL_START_DATE}T01:00:00+05:30`);
        const { startDateDot } = formatTrialDatesIST(trialStart);
        const referralCount = user.referralPoints ?? 0;
        const encodedName = encodeURIComponent(user.name || "");
        const referralRegisterLink = `${normalizedBaseUrl}/auth/register?ref=${user.referralCode}&refferal_count=${referralCount}&name=${encodedName}`;

        await sendReferralShareFn({
            number: user.phoneNumber,
            name: user.name || "Yogi",
            startDateDot,
            referralRegisterLink,
            language,
        });

        if (invite) {
            await db.trialRestartInvite.update({
                where: { id: invite.id },
                data: {
                    status: "SHARED",
                    respondedAt: new Date(),
                },
            });
        }

        return { handled: true, action: "INVITE_RELATIVES", language, userId: user.id };
    }

    // ------------------------------------------------------------------
    // 2. User declined -> record decline if pending invite exists, do nothing else
    // ------------------------------------------------------------------
    if (action === "DECLINE") {
        if (invite && invite.status === "SENT") {
            await db.trialRestartInvite.update({
                where: { id: invite.id },
                data: { status: "DECLINED", respondedAt: new Date() },
            });
        }
        return { handled: true, action: "DECLINE", userId: user.id };
    }

    // ------------------------------------------------------------------
    // 3. User clicked "Yes, I Want to Avail"
    // ------------------------------------------------------------------
    if (!invite) {
        // Ensure we only restart trial if the user actually received our 14_days_free_yoga_2027 invite
        return { handled: false, reason: "no_matching_invite_found", userId: user.id };
    }

    const freeTrialPlan = await db.plan.findFirst({
        where: { isFreeTrial: true },
        select: { id: true, duration: true },
    });

    if (!freeTrialPlan) {
        throw new Error("Free trial plan not found in database");
    }

    const now = new Date();
    const { startDate, expiresAt } = buildTrialWindowIST(
        invite.trialStartDate,
        freeTrialPlan.duration || 14
    );

    let subscriptionId = invite.subscriptionId;

    // Idempotency: only create Subscription if this invite has not already created one
    if (!subscriptionId) {
        const existingPaidOrTrial = await db.subscription.findFirst({
            where: {
                userId: user.id,
                status: "active",
                expiresAt: { gte: startDate },
            },
            orderBy: { expiresAt: "desc" },
            select: { id: true, plan: { select: { isFreeTrial: true } } },
        });

        if (existingPaidOrTrial && !existingPaidOrTrial.plan?.isFreeTrial && user.role !== "ADMIN") {
            return {
                handled: true,
                action: "SKIPPED_ACTIVE_PAID_SUB",
                userId: user.id,
            };
        }

        if (existingPaidOrTrial && user.role !== "ADMIN") {
            subscriptionId = existingPaidOrTrial.id;
        } else {
            const createdSub = await db.subscription.create({
                data: {
                    userId: user.id,
                    planId: freeTrialPlan.id,
                    startDate,
                    baseDuration: freeTrialPlan.duration || 14,
                    expiresAt,
                    status: "active",
                },
                select: { id: true },
            });
            subscriptionId = createdSub.id;
        }

        await db.trialRestartInvite.update({
            where: { id: invite.id },
            data: {
                status: "ACCEPTED",
                subscriptionId,
                respondedAt: now,
            },
        });
    }

    const { startDateLong, startDateLongHindi, startDateDot } = formatTrialDatesIST(startDate);
    const classJoinLink = `${normalizedBaseUrl}/class/join?ref=${user.referralCode}_${user.referralPoints}`;

    await sendAcceptedFn({
        number: user.phoneNumber,
        name: user.name || "Yogi",
        startDateLong,
        startDateLongHindi,
        startDateDot,
        classJoinLink,
        language,
    });

    return {
        handled: true,
        action: "AVAIL_TRIAL",
        language,
        userId: user.id,
        subscriptionId,
        startDate: startDate.toISOString(),
        expiresAt: expiresAt.toISOString(),
    };
}
