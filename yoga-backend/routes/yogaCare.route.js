import express from "express";
import {
  createYogaCareRegistration,
  verifyYogaCarePayment,
  getYogaCareRegistrations,
  downloadYogaCareRegistrations,
} from "../controllers/yogaCare.controller.js";
import { isAuthenticated, isAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", createYogaCareRegistration);
router.post("/verify", verifyYogaCarePayment);
router.get("/registrations", isAuthenticated, isAdmin, getYogaCareRegistrations);
router.get("/registrations/download", isAuthenticated, isAdmin, downloadYogaCareRegistrations);

export default router;
