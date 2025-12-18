import express from "express";
import {
  getAttendances,
  getAttendanceById,
  createAttendance,
  updateAttendance,
  deleteAttendance,
  getAttendanceByNipOrName,
} from "../controllers/AttendanceController.js";
import { verifyUser, alloweRoles } from "../middleware/AuthUser.js";

const router = express.Router();

router.get("/attendances", verifyUser, getAttendances);
router.get("/attendances/search", verifyUser, getAttendanceByNipOrName);
router.get("/attendances/:id", verifyUser, getAttendanceById);
router.post("/attendances", verifyUser, createAttendance);
router.put(
  "/attendances/:id",
  verifyUser,
  alloweRoles("Admin", "Supervisor"),
  updateAttendance
);
router.delete(
  "/attendances/:id",
  verifyUser,
  alloweRoles("Admin", "Supervisor"),
  deleteAttendance
);

// router.get("/attendances/user/:id", verifyUser, getAttendancesByUserId);

export default router;
