import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
    verifyChatMitraSignature,
    normalizePhoneVariants,
    formatTrialDatesIST,
    buildTrialWindowIST,
    classifyTrialWebhookAction,
    processChatMitraWebhookEvent,
} from "../services/chatmitraWebhook.service.js";

test("verifyChatMitraSignature validates plain-hex HMAC-SHA256 signatures and rejects mismatches", () => {
    const secret = "test_webhook_secret_123";
    const rawBody = Buffer.from(JSON.stringify({ event: "message.received", from: "919876543210" }));
    const validHex = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");

    assert.equal(verifyChatMitraSignature(rawBody, validHex, secret), true);
    assert.equal(verifyChatMitraSignature(rawBody, `sha256=${validHex}`, secret), true);
    assert.equal(verifyChatMitraSignature(rawBody, "deadbeef", secret), false);
    assert.equal(verifyChatMitraSignature(Buffer.from("{}"), validHex, secret), false);
});

test("normalizePhoneVariants matches 10-digit, 91-prefix, and +91 formats", () => {
    const variants = normalizePhoneVariants("919876543210");
    assert.ok(variants.includes("9876543210"));
    assert.ok(variants.includes("+919876543210"));
    assert.ok(variants.includes("919876543210"));
});

test("formatTrialDatesIST formats ordinal long date and dd.MM.yyyy dot date in IST", () => {
    const { startDateLong, startDateLongHindi, startDateDot } = formatTrialDatesIST(new Date("2027-01-04T01:00:00+05:30"));
    assert.equal(startDateLong, "4th January 2027");
    assert.equal(startDateLongHindi, "4 जनवरी 2027");
    assert.equal(startDateDot, "04.01.2027");

    assert.equal(formatTrialDatesIST(new Date("2027-01-01T01:00:00+05:30")).startDateLong, "1st January 2027");
    assert.equal(formatTrialDatesIST(new Date("2027-01-02T01:00:00+05:30")).startDateLong, "2nd January 2027");
    assert.equal(formatTrialDatesIST(new Date("2027-01-03T01:00:00+05:30")).startDateLong, "3rd January 2027");
    assert.equal(formatTrialDatesIST(new Date("2027-01-21T01:00:00+05:30")).startDateLong, "21st January 2027");
});

test("buildTrialWindowIST calculates 14-day IST trial bounds from startDate", () => {
    const { startDate, expiresAt } = buildTrialWindowIST(new Date("2027-01-04T01:00:00+05:30"), 14);
    assert.equal(startDate.toISOString(), new Date("2027-01-04T01:00:00+05:30").toISOString());
    assert.equal(expiresAt.toISOString(), new Date("2027-01-17T21:00:00+05:30").toISOString());
});

test("classifyTrialWebhookAction maps English and Hindi template buttons accurately", () => {
    assert.equal(classifyTrialWebhookAction({ buttonText: "Yes, I Want to Avail" }), "AVAIL_TRIAL");
    assert.equal(classifyTrialWebhookAction({ replyId: "14_days_free_yoga_2027_qr_0" }), "AVAIL_TRIAL");
    assert.equal(classifyTrialWebhookAction({ buttonText: "Invite Friends & Relatives" }), "INVITE_RELATIVES");
    assert.equal(classifyTrialWebhookAction({ replyId: "INVITE_FRIENDS_RELATIVES_2027", buttonText: "Invite Friends" }), "INVITE_RELATIVES");
    assert.equal(classifyTrialWebhookAction({ buttonText: "Not Interested" }), "DECLINE");

    assert.equal(classifyTrialWebhookAction({ buttonText: "ट्रायल की पुष्टि करें" }), "AVAIL_TRIAL");
    assert.equal(classifyTrialWebhookAction({ replyId: "14_days_free_yoga_2027_hindi_qr_0" }), "AVAIL_TRIAL");
    assert.equal(classifyTrialWebhookAction({ buttonText: "आगे जारी नहीं रखना चाहते" }), "DECLINE");
    assert.equal(classifyTrialWebhookAction({ buttonText: "मित्रों और रिश्तेदारों को आमंत्रित करें" }), "INVITE_RELATIVES");
    assert.equal(classifyTrialWebhookAction({ replyId: "INVITE_FRIENDS_RELATIVES_2027_HI", buttonText: "आमंत्रित करें" }), "INVITE_RELATIVES");

    assert.equal(classifyTrialWebhookAction({ buttonText: "View Details" }), "WEIGHT_LOSS_VIEW_DETAILS");
    assert.equal(classifyTrialWebhookAction({ replyId: "yoga_wt_loss_info_qr_0" }), "WEIGHT_LOSS_VIEW_DETAILS");
    assert.equal(classifyTrialWebhookAction({ buttonText: "View Price Details" }), "WEIGHT_LOSS_VIEW_PRICE");
    assert.equal(classifyTrialWebhookAction({ replyId: "WEIGHT_LOSS_VIEW_PRICE" }), "WEIGHT_LOSS_VIEW_PRICE");

    assert.equal(classifyTrialWebhookAction({ buttonText: "अधिक जानकारी", templateName: "yoga_wt_loss_info_hindi" }), "WEIGHT_LOSS_VIEW_DETAILS");
    assert.equal(classifyTrialWebhookAction({ buttonText: "कीमत देखें", replyId: "WEIGHT_LOSS_VIEW_PRICE_HI" }), "WEIGHT_LOSS_VIEW_PRICE");

    assert.equal(classifyTrialWebhookAction({ buttonText: "Hello how are you?" }), null);
});

test("processChatMitraWebhookEvent handles real ChatMitra template_button View Details payload", async () => {
    const sentDetails = [];
    const realChatMitraPayload = {
        event: "message.received",
        replyId: "View Details",
        message_id: "wamid.HBgMOTE4MDc3OTg5ODU2FQIAEhgUM0IwQzM3NDA0NTU3M0YwREUyMTcA",
        direction: "inbound",
        from: "918077989856",
        to: "919910433340",
        contact: { name: "Samarth sharma", wa_id: "918077989856" },
        context: { message_id: "wamid.ctx", from: "919910433340" },
        message: {
            type: "button",
            button: "View Details",
            template_button: {
                id: "View Details",
                id_source: "unresolved",
                payload: "View Details",
                text: "View Details",
                index: null,
                template_name: "yoga_wt_loss_info",
                template_language: null,
            },
        },
    };

    const mockDb = {
        user: {
            findFirst: async () => ({
                id: "u-samarth",
                name: "Samarth Sharma",
                phoneNumber: "8077989856",
                role: "ADMIN",
                referralCode: "sam-1",
                referralPoints: 0,
            }),
        },
    };

    const res = await processChatMitraWebhookEvent(realChatMitraPayload, {
        db: mockDb,
        sendWeightLossDetailsFn: async (phone, name, lang) => sentDetails.push({ phone, name, lang }),
    });

    assert.equal(res.handled, true);
    assert.equal(res.action, "WEIGHT_LOSS_VIEW_DETAILS");
    assert.equal(res.language, "en");
    assert.deepEqual(sentDetails, [{ phone: "8077989856", name: "Samarth Sharma", lang: "en" }]);
});

test("processChatMitraWebhookEvent handles Hindi Weight Loss flow (अधिक जानकारी -> कीमत देखें)", async () => {
    const sentDetails = [];
    const sentPrices = [];
    const mockDb = {
        user: { findFirst: async () => null }, // Verify leads not in User table also work
    };

    const detailsRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            replyId: "अधिक जानकारी",
            from: "919876543210",
            contact: { name: "Priya", wa_id: "919876543210" },
            message: {
                type: "button",
                button: "अधिक जानकारी",
                template_button: {
                    id: "अधिक जानकारी",
                    text: "अधिक जानकारी",
                    template_name: "yoga_wt_loss_info_hindi",
                },
            },
        },
        {
            db: mockDb,
            sendWeightLossDetailsFn: async (phone, name, lang) => sentDetails.push({ phone, name, lang }),
        }
    );

    assert.equal(detailsRes.handled, true);
    assert.equal(detailsRes.action, "WEIGHT_LOSS_VIEW_DETAILS");
    assert.equal(detailsRes.language, "hi");
    assert.deepEqual(sentDetails, [{ phone: "919876543210", name: "Priya", lang: "hi" }]);

    const priceRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "919876543210",
            contact: { name: "Priya", wa_id: "919876543210" },
            message: {
                interactive: {
                    button_reply: { id: "WEIGHT_LOSS_VIEW_PRICE_HI", title: "कीमत देखें" },
                },
            },
        },
        {
            db: mockDb,
            sendWeightLossPricingFn: async (phone, name, lang) => sentPrices.push({ phone, name, lang }),
        }
    );

    assert.equal(priceRes.handled, true);
    assert.equal(priceRes.action, "WEIGHT_LOSS_VIEW_PRICE");
    assert.equal(priceRes.language, "hi");
    assert.deepEqual(sentPrices, [{ phone: "919876543210", name: "Priya", lang: "hi" }]);
});

test("processChatMitraWebhookEvent handles Hindi template confirmations and referral sharing", async () => {
    const state = {
        user: {
            id: "user-hi-1",
            name: "Ram",
            phoneNumber: "9811122233",
            role: "USER",
            referralCode: "ram-998877",
            referralPoints: 1,
        },
        invite: {
            id: "inv-hi-1",
            userId: "user-hi-1",
            phoneNumber: "9811122233",
            templateName: "14_days_free_yoga_2027_hindi",
            wamid: "wamid.hi.1",
            trialStartDate: new Date("2027-01-04T01:00:00+05:30"),
            status: "SENT",
            subscriptionId: null,
        },
        createdSubs: [],
        acceptedMsgs: [],
        referralMsgs: [],
    };

    const mockDb = {
        user: { findFirst: async () => state.user },
        plan: { findFirst: async () => ({ id: "plan-trial", duration: 14 }) },
        trialRestartInvite: {
            findFirst: async () => state.invite,
            update: async ({ data }) => {
                state.invite = { ...state.invite, ...data };
                return state.invite;
            },
        },
        subscription: {
            findFirst: async () => null,
            create: async ({ data }) => {
                const sub = { id: "sub-hi-1", ...data };
                state.createdSubs.push(sub);
                return sub;
            },
        },
    };

    const availRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "919811122233",
            context: { message_id: "wamid.hi.1" },
            message: { button: { text: "ट्रायल की पुष्टि करें" } },
        },
        {
            db: mockDb,
            sendAcceptedFn: async (msg) => state.acceptedMsgs.push(msg),
            baseUrl: "https://yogsaathi.com",
        }
    );

    assert.equal(availRes.action, "AVAIL_TRIAL");
    assert.equal(availRes.language, "hi");
    assert.equal(state.createdSubs.length, 1);
    assert.equal(state.acceptedMsgs[0].language, "hi");
    assert.equal(state.acceptedMsgs[0].startDateLongHindi, "4 जनवरी 2027");
    assert.equal(state.acceptedMsgs[0].startDateDot, "04.01.2027");

    const shareRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "919811122233",
            message: {
                interactive: {
                    button_reply: { id: "INVITE_FRIENDS_RELATIVES_2027_HI", title: "आमंत्रित करें" },
                },
            },
        },
        {
            db: mockDb,
            sendReferralShareFn: async (msg) => state.referralMsgs.push(msg),
            baseUrl: "https://yogsaathi.com",
        }
    );

    assert.equal(shareRes.action, "INVITE_RELATIVES");
    assert.equal(shareRes.language, "hi");
    assert.equal(state.referralMsgs[0].language, "hi");
    assert.equal(
        state.referralMsgs[0].referralRegisterLink,
        "https://yogsaathi.com/auth/register?ref=ram-998877&refferal_count=1&name=Ram"
    );
});

test("processChatMitraWebhookEvent binds wamid, activates 14-day trial once, and shares referral link", async () => {
    const state = {
        user: {
            id: "user-1",
            name: "Aarav",
            phoneNumber: "9876543210",
            referralCode: "aarav-abc123",
            referralPoints: 2,
        },
        invite: {
            id: "inv-1",
            userId: "user-1",
            phoneNumber: "9876543210",
            templateName: "14_days_free_yoga_2027",
            wamid: null,
            trialStartDate: new Date("2027-01-04T01:00:00+05:30"),
            status: "SENT",
            subscriptionId: null,
        },
        createdSubs: [],
        acceptedMsgs: [],
        referralMsgs: [],
    };

    const mockDb = {
        user: {
            findFirst: async () => state.user,
        },
        plan: {
            findFirst: async () => ({ id: "plan-trial", duration: 14 }),
        },
        trialRestartInvite: {
            findFirst: async () => state.invite,
            update: async ({ data }) => {
                state.invite = { ...state.invite, ...data };
                return state.invite;
            },
        },
        subscription: {
            findFirst: async () => null,
            create: async ({ data }) => {
                const sub = { id: `sub-${state.createdSubs.length + 1}`, ...data };
                state.createdSubs.push(sub);
                return sub;
            },
        },
    };

    // 1. Outbound message.sent binds wamid
    const sentRes = await processChatMitraWebhookEvent(
        { event: "message.sent", from: "919876543210", wamid: "wamid.xyz123" },
        { db: mockDb }
    );
    assert.equal(sentRes.action, "BOUND_WAMID");
    assert.equal(state.invite.wamid, "wamid.xyz123");

    // 2. Inbound click "Yes, I Want to Avail"
    const availRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "919876543210",
            context: { message_id: "wamid.xyz123" },
            message: { button: { text: "Yes, I Want to Avail" } },
        },
        {
            db: mockDb,
            sendAcceptedFn: async (msg) => state.acceptedMsgs.push(msg),
            sendReferralShareFn: async (msg) => state.referralMsgs.push(msg),
            baseUrl: "https://yogsaathi.com",
        }
    );
    assert.equal(availRes.action, "AVAIL_TRIAL");
    assert.equal(state.createdSubs.length, 1);
    assert.equal(state.invite.status, "ACCEPTED");
    assert.equal(state.acceptedMsgs.length, 1);
    assert.equal(state.acceptedMsgs[0].startDateLong, "4th January 2027");
    assert.equal(state.acceptedMsgs[0].startDateDot, "04.01.2027");
    assert.equal(state.acceptedMsgs[0].classJoinLink, "https://yogsaathi.com/class/join?ref=aarav-abc123_2");

    // 3. Re-click "Yes, I Want to Avail" is idempotent (no 2nd subscription created)
    await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "919876543210",
            context: { message_id: "wamid.xyz123" },
            message: { button: { text: "Yes, I Want to Avail" } },
        },
        {
            db: mockDb,
            sendAcceptedFn: async (msg) => state.acceptedMsgs.push(msg),
            baseUrl: "https://yogsaathi.com",
        }
    );
    assert.equal(state.createdSubs.length, 1);

    // 4. Click "Invite Friends & Relatives" -> sends Message 2 with referral register link
    const shareRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "919876543210",
            message: {
                interactive: {
                    button_reply: { id: "INVITE_FRIENDS_RELATIVES_2027", title: "Invite Friends" },
                },
            },
        },
        {
            db: mockDb,
            sendReferralShareFn: async (msg) => state.referralMsgs.push(msg),
            baseUrl: "https://yogsaathi.com",
        }
    );
    assert.equal(shareRes.action, "INVITE_RELATIVES");
    assert.equal(state.invite.status, "SHARED");
    assert.equal(state.referralMsgs.length, 1);
    assert.equal(state.referralMsgs[0].startDateDot, "04.01.2027");
    assert.equal(
        state.referralMsgs[0].referralRegisterLink,
        "https://yogsaathi.com/auth/register?ref=aarav-abc123&refferal_count=2&name=Aarav"
    );
});

test("processChatMitraWebhookEvent honors English Invite Friends button even when latest TrialRestartInvite is Hindi", async () => {
    const referralMsgs = [];
    const latestHindiInvite = {
        id: "inv-hi-latest",
        userId: "user-dual-1",
        phoneNumber: "8077989856",
        templateName: "14_days_free_yoga_2027_hindi",
        wamid: "wamid.hi.template1",
        trialStartDate: new Date("2027-01-04T01:00:00+05:30"),
        status: "ACCEPTED",
        subscriptionId: "sub-1",
    };

    const mockDb = {
        user: {
            findFirst: async () => ({
                id: "user-dual-1",
                name: "Samarth",
                phoneNumber: "8077989856",
                referralCode: "samarth-bc868c",
                referralPoints: 0,
            }),
        },
        trialRestartInvite: {
            findFirst: async () => latestHindiInvite,
            update: async ({ data }) => ({ ...latestHindiInvite, ...data }),
        },
    };

    const enShareRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "918077989856",
            context: { message_id: "wamid.raw.chat2.not.in.db" },
            message: {
                interactive: {
                    button_reply: { id: "INVITE_FRIENDS_RELATIVES_2027", title: "Invite Friends" },
                },
            },
        },
        {
            db: mockDb,
            sendReferralShareFn: async (msg) => referralMsgs.push(msg),
            baseUrl: "https://yogsaathi.com",
        }
    );

    assert.equal(enShareRes.handled, true);
    assert.equal(enShareRes.action, "INVITE_RELATIVES");
    assert.equal(enShareRes.language, "en");
    assert.equal(referralMsgs[0].language, "en");

    const hiShareRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "918077989856",
            context: { message_id: "wamid.raw.chat2.hindi.not.in.db" },
            message: {
                interactive: {
                    button_reply: { id: "INVITE_FRIENDS_RELATIVES_2027_HI", title: "आमंत्रित करें" },
                },
            },
        },
        {
            db: mockDb,
            sendReferralShareFn: async (msg) => referralMsgs.push(msg),
            baseUrl: "https://yogsaathi.com",
        }
    );

    assert.equal(hiShareRes.handled, true);
    assert.equal(hiShareRes.action, "INVITE_RELATIVES");
    assert.equal(hiShareRes.language, "hi");
    assert.equal(referralMsgs[1].language, "hi");
});

test("processChatMitraWebhookEvent handles English and Hindi New Year Offer multi-step flow (Confirm Trial -> New Year Offer -> Proceed)", async () => {
    const sentOfferMsgs = [];
    const sentPricingMsgs = [];
    const acceptedMsgs = [];

    const state = {
        user: {
            id: "user-ny-1",
            name: "Ram",
            phoneNumber: "9876500001",
            role: "USER",
            referralCode: "ram-ny2027",
            referralPoints: 0,
        },
        invite: {
            id: "inv-ny-1",
            userId: "user-ny-1",
            phoneNumber: "9876500001",
            templateName: "14_days_free_yoga_2027",
            wamid: "wamid.ny.en.1",
            trialStartDate: new Date("2027-01-04T01:00:00+05:30"),
            status: "SENT",
            subscriptionId: null,
        },
        createdSubs: [],
    };

    const mockDb = {
        user: { findFirst: async () => state.user },
        plan: { findFirst: async () => ({ id: "plan-trial", duration: 14 }) },
        trialRestartInvite: {
            findFirst: async () => state.invite,
            update: async ({ data }) => {
                state.invite = { ...state.invite, ...data };
                return state.invite;
            },
        },
        subscription: {
            findFirst: async () => null,
            create: async ({ data }) => {
                const sub = { id: `sub-ny-${state.createdSubs.length + 1}`, ...data };
                state.createdSubs.push(sub);
                return sub;
            },
        },
    };

    // English Step 1: Confirm Trial
    const confirmRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "919876500001",
            context: { message_id: "wamid.ny.en.1" },
            message: { button: { text: "Confirm Trial" } },
        },
        {
            db: mockDb,
            sendAcceptedFn: async (msg) => acceptedMsgs.push(msg),
            baseUrl: "https://yogsaathi.com",
        }
    );
    assert.equal(confirmRes.handled, true);
    assert.equal(confirmRes.action, "AVAIL_TRIAL");
    assert.equal(confirmRes.language, "en");
    assert.equal(acceptedMsgs.length, 1);

    // English Step 2: New Year Offer -> Message 2
    const offerRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "919876500001",
            message: {
                interactive: {
                    button_reply: { id: "NEW_YEAR_OFFER_2027", title: "New Year Offer" },
                },
            },
        },
        {
            db: mockDb,
            sendNewYearOfferFn: async (msg) => sentOfferMsgs.push(msg),
            baseUrl: "https://yogsaathi.com",
        }
    );
    assert.equal(offerRes.handled, true);
    assert.equal(offerRes.action, "NEW_YEAR_OFFER");
    assert.equal(offerRes.language, "en");
    assert.equal(sentOfferMsgs[0].startDateDot, "04.01.2027");
    assert.equal(sentOfferMsgs[0].trialEndDateDot, "17.01.2027");
    assert.equal(sentOfferMsgs[0].plansUrl, "https://yogsaathi.com/price");

    // English Step 3: Proceed -> Message 3
    const proceedRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "919876500001",
            message: {
                interactive: {
                    button_reply: { id: "NEW_YEAR_OFFER_PROCEED_2027", title: "Proceed" },
                },
            },
        },
        {
            db: mockDb,
            sendSpecialPricingFn: async (msg) => sentPricingMsgs.push(msg),
            baseUrl: "https://yogsaathi.com",
        }
    );
    assert.equal(proceedRes.handled, true);
    assert.equal(proceedRes.action, "NEW_YEAR_OFFER_PROCEED");
    assert.equal(proceedRes.language, "en");
    assert.equal(sentPricingMsgs[0].subscribeUrl, "https://yogsaathi.com/price");

    // Hindi Step 2: नववर्ष ऑफ़र -> Message 2 (hi)
    const offerHiRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "919876500001",
            message: {
                interactive: {
                    button_reply: { id: "NEW_YEAR_OFFER_2027_HI", title: "नववर्ष ऑफ़र" },
                },
            },
        },
        {
            db: mockDb,
            sendNewYearOfferFn: async (msg) => sentOfferMsgs.push(msg),
            baseUrl: "https://yogsaathi.com",
        }
    );
    assert.equal(offerHiRes.handled, true);
    assert.equal(offerHiRes.action, "NEW_YEAR_OFFER");
    assert.equal(offerHiRes.language, "hi");

    // Hindi Step 3: जारी रखें -> Message 3 (hi)
    const proceedHiRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "919876500001",
            message: {
                interactive: {
                    button_reply: { id: "NEW_YEAR_OFFER_PROCEED_2027_HI", title: "जारी रखें" },
                },
            },
        },
        {
            db: mockDb,
            sendSpecialPricingFn: async (msg) => sentPricingMsgs.push(msg),
            baseUrl: "https://yogsaathi.com",
        }
    );
    assert.equal(proceedHiRes.handled, true);
    assert.equal(proceedHiRes.action, "NEW_YEAR_OFFER_PROCEED");
    assert.equal(proceedHiRes.language, "hi");

    // Decline: Do Not Continue
    state.invite.status = "SENT";
    const declineRes = await processChatMitraWebhookEvent(
        {
            event: "message.received",
            from: "919876500001",
            message: { button: { text: "Do Not Continue" } },
        },
        { db: mockDb }
    );
    assert.equal(declineRes.handled, true);
    assert.equal(declineRes.action, "DECLINE");
});
