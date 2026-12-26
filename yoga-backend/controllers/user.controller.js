import jwt from "jsonwebtoken";
import { prisma } from "../db/db.js";

/**
 * Verifies a non-expiring trial interest JWT token and extracts userId.
 */
export function verifyTrialInterestToken(token, secret = process.env.JWT_SECRET) {
    if (!token || typeof token !== "string") {
        throw new Error("Token is required");
    }
    if (!secret) {
        throw new Error("JWT_SECRET is not configured");
    }
    const decoded = jwt.verify(token.trim(), secret);
    if (!decoded || typeof decoded !== "object" || !decoded.userId) {
        throw new Error("Invalid token payload");
    }
    if (decoded.purpose && decoded.purpose !== "trial_interest_preference") {
        throw new Error("Invalid token purpose");
    }
    return decoded;
}

export async function getUserSubscription(req, res) {
    try {
        const { userId } = req.params;

        if (!userId) {
            return res.status(404).json({ error: "User ID is required" });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                phoneNumber: true,
                subscription: {
                    include: {
                        plan: true, // include plan details for each subscription
                    },
                },
            },
        });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        return res.status(200).json({ user });
    } catch (error) {
        console.error("Error fetching user subscription:", error);
        return res.status(500).json({ error: "Failed to fetch user subscription" });
    }
}

/**
 * GET /api/user/trial-interest?token=...
 * Validates token and returns minimal user info + current message block status.
 */
export async function getTrialInterestStatus(req, res) {
    try {
        const { token } = req.query;
        let decoded;
        try {
            decoded = verifyTrialInterestToken(token);
        } catch (err) {
            return res.status(401).json({ error: "Invalid link or token." });
        }

        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: {
                id: true,
                name: true,
                messagesBlock: true,
                messagesBlockedAt: true,
            },
        });

        if (!user) {
            return res.status(404).json({ error: "User not found." });
        }

        return res.status(200).json({
            success: true,
            user: {
                name: user.name,
                messagesBlock: user.messagesBlock,
                messagesBlockedAt: user.messagesBlockedAt,
            },
        });
    } catch (error) {
        console.error("Error verifying trial interest status:", error);
        return res.status(500).json({ error: "Failed to verify link." });
    }
}

/**
 * POST /api/user/trial-interest
 * Body: { token, interested: true | false | "yes" | "no" }
 * If user clicks No -> sets messagesBlock = true so they receive no future scheduled messages.
 * If user clicks Yes -> sets messagesBlock = false (opted in).
 */
export async function submitTrialInterestPreference(req, res) {
    try {
        const { token, interested } = req.body;
        let decoded;
        try {
            decoded = verifyTrialInterestToken(token);
        } catch (err) {
            return res.status(401).json({ error: "Invalid link or token." });
        }

        let isInterested;
        if (typeof interested === "boolean") {
            isInterested = interested;
        } else if (typeof interested === "string") {
            const norm = interested.trim().toLowerCase();
            if (norm === "yes" || norm === "true") isInterested = true;
            else if (norm === "no" || norm === "false") isInterested = false;
        }

        if (typeof isInterested !== "boolean") {
            return res.status(400).json({ error: "Please select Yes or No." });
        }

        const existingUser = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: { id: true },
        });

        if (!existingUser) {
            return res.status(404).json({ error: "User not found." });
        }

        const updatedUser = await prisma.user.update({
            where: { id: decoded.userId },
            data: {
                messagesBlock: !isInterested,
                messagesBlockedAt: isInterested ? null : new Date(),
            },
            select: {
                id: true,
                name: true,
                messagesBlock: true,
                messagesBlockedAt: true,
            },
        });

        return res.status(200).json({
            success: true,
            interested: isInterested,
            messagesBlock: updatedUser.messagesBlock,
            messagesBlockedAt: updatedUser.messagesBlockedAt,
            name: updatedUser.name,
            message: isInterested
                ? "Great! We'll keep sharing your yoga class links and updates."
                : "Understood. You have been opted out from future YogSaathi messages.",
        });
    } catch (error) {
        console.error("Error updating trial interest preference:", error);
        return res.status(500).json({ error: "Failed to save your response." });
    }
}
