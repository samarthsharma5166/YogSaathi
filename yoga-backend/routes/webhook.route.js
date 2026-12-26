import express from "express";
import { handleChatMitraWebhook } from "../controllers/chatmitraWebhook.controller.js";

const router = express.Router();

router.post("/chatmitra", handleChatMitraWebhook);

export default router;
