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

        console.log("[ChatMitraWebhook] Incoming:", JSON.stringify(req.body));
        const result = await processChatMitraWebhookEvent(req.body);
        console.log("[ChatMitraWebhook] Result:", JSON.stringify(result));
        return res.status(200).json({ success: true, ...result });
    } catch (error) {
        console.error("[ChatMitraWebhook] Error processing webhook:", error?.response?.data || error?.message || error);
        return res.status(500).json({ success: false, error: "Webhook processing failed" });
    }
};
