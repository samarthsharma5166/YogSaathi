import {
    verifyChatMitraSignature,
    processChatMitraWebhookEvent,
} from "../services/chatmitraWebhook.service.js";

const DEFAULT_CHATMITRA_WEBHOOK_SECRET = "d3940f90acf23e4f21cb704d8e824461e67ff312351e4ee9";

/**
 * POST /api/webhooks/chatmitra
 * Receives ChatMitra webhook events (`message.received`, `message.sent`, etc.).
 * Verifies X-Webhook-Signature using HMAC-SHA256 and routes template quick-reply actions.
 */
export const handleChatMitraWebhook = async (req, res) => {
    try {
        const webhookSecret =
            process.env.CHATMITRA_WEBHOOK_SECRET || DEFAULT_CHATMITRA_WEBHOOK_SECRET;
        const signatureHeader = req.get("x-webhook-signature");
        const rawBody = req.rawBody || Buffer.from(JSON.stringify(req.body || {}));

        if (webhookSecret && !verifyChatMitraSignature(rawBody, signatureHeader, webhookSecret)) {
            console.warn("[ChatMitraWebhook] Invalid webhook signature rejected.");
            return res.status(401).json({ success: false, error: "Invalid webhook signature" });
        }

        const result = await processChatMitraWebhookEvent(req.body);
        console.log("[ChatMitraWebhook] Processed:", JSON.stringify({
            event: req.body?.event,
            from: req.body?.from || req.body?.data?.from || req.body?.contact?.wa_id,
            replyId: req.body?.replyId || req.body?.data?.replyId || req.body?.message?.button?.payload || req.body?.message?.interactive?.button_reply?.id,
            buttonText: req.body?.button || req.body?.data?.button || req.body?.message?.button?.text || req.body?.message?.interactive?.button_reply?.title || req.body?.message?.text?.body,
            result,
        }));
        return res.status(200).json({ success: true, ...result });
    } catch (error) {
        console.error("[ChatMitraWebhook] Error processing webhook:", error);
        return res.status(500).json({ success: false, error: "Webhook processing failed" });
    }
};
