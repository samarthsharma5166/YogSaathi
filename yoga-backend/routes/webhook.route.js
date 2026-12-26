import express from "express";
import { handleChatMitraWebhook } from "../controllers/webhook.controller.js";

const router = express.Router();

router.post("/chatmitra", handleChatMitraWebhook);

export default router;
