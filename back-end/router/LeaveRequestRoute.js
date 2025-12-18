import express from "express";
import {
  createLeaveRequest,
  getLeaveRequests,
  getLeaveRequestById,
  approveByManager,
  rejectByManager,
  approveBySDM,
  rejectBySDM,
} from "../controllers/LeaveRequestController.js";

import { verifyToken } from "../middleware/AuthUser.js";

const router = express.Router();

// =========================
// USER
// =========================
router.post("/leaverequests", verifyToken, createLeaveRequest);
router.get("/leaverequests", verifyToken, getLeaveRequests);
router.get("/leaverequests/:id", verifyToken, getLeaveRequestById);

// =========================
// MANAGER
// =========================
router.patch(
  "/leaverequests/:id/manager/approve",
  verifyToken,
  approveByManager
);

router.patch("/leaverequests/:id/manager/reject", verifyToken, rejectByManager);

// =========================
// SDM
// =========================
router.patch("/leaverequests/:id/sdm/approve", verifyToken, approveBySDM);

router.patch("/leaverequests/:id/sdm/reject", verifyToken, rejectBySDM);

export default router;
