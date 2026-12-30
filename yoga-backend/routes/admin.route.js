// 📁 routes/admin.route.js
import express from "express";
import {
  assignUserPlan,
  bulkToggleMessageBlock,
  downloadAttendance,
  exportAllUsersAdmin,
  extendUserSubscription,
  getAllUsersAdmin,
  getAnalytics,
  getBlockedUsers,
  getPaidSubscribers,
  getUserDetails,
  removeUser,
  toggleUserMessageBlock,
  unblockUserMessages,
  updateUserAdmin,
} from "../controllers/admin.controller.js";
import { isAuthenticated, isAdmin } from "../middleware/auth.js";
import { createScheduledMessage, deletecheduledMessage, editScheduledMessage, getScheduledMessages } from "../controllers/schedulers.cotroller.js";

const router = express.Router();

// router.get("/stats", getAdminStats);
router.get("/users", isAuthenticated, isAdmin, getAllUsersAdmin);
router.get("/users/export", isAuthenticated, isAdmin, exportAllUsersAdmin);
router.patch("/users/bulk-message-block", isAuthenticated, isAdmin, bulkToggleMessageBlock);
router.get("/analytics", isAuthenticated, isAdmin, getAnalytics);
router.get("/manageusers", isAuthenticated, isAdmin, getPaidSubscribers);
router.get("/user/:userId", isAuthenticated, isAdmin, getUserDetails);
router.patch("/user/:userId", isAuthenticated, isAdmin, updateUserAdmin);
router.post("/user/:userId/subscription", isAuthenticated, isAdmin, assignUserPlan);
router.patch("/subscription/:subscriptionId/extend", isAuthenticated, isAdmin, extendUserSubscription);
router.get("/attendance", isAuthenticated, isAdmin, downloadAttendance);
router.get("/blocked-users", isAuthenticated, isAdmin, getBlockedUsers);
router.patch("/blocked-users/:userId/unblock", isAuthenticated, isAdmin, unblockUserMessages);
router.patch("/user/:userId/message-block", isAuthenticated, isAdmin, toggleUserMessageBlock);
router.delete("/user/:userId", isAuthenticated, isAdmin, removeUser);

// ===== Message Scheduler Routes =====
router.get("/scheduled/Message", isAuthenticated, isAdmin, getScheduledMessages);
router.post("/scheduled/Message", isAuthenticated, isAdmin, createScheduledMessage);
router.put("/scheduled/Message/:id", isAuthenticated, isAdmin, editScheduledMessage);
router.delete("/scheduled/Message/:id", isAuthenticated, isAdmin, deletecheduledMessage);


export default router;
