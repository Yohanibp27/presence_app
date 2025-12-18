import express from "express";
import {
  getAllShifts,
  getShiftByUser,
  getShiftById,
  createShift,
  updateShift,
  deleteShift,
  getExchangeOptions,
  importShifts,
} from "../controllers/ShiftAssignmentController.js";
import {
  verifyUser,
  alloweRoles,
  authMiddleware,
} from "../middleware/AuthUser.js";

const router = express.Router();
import multer from "multer";
const upload = multer();

router.get(
  "/shifts/exchange-options",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Supervisor", "Manager", "Super Admin", "User"),
  getExchangeOptions
);
router.get(
  "/shifts",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Supervisor", "Manager", "Super Admin"),
  getAllShifts
);
router.get(
  "/shifts/:id",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Supervisor", "Manager", "Super Admin"),
  getShiftById
);
router.get(
  "/shifts/user/:id",
  verifyUser,
  alloweRoles("Admin", "Supervisor", "Manager", "Super Admin", "User"),
  getShiftByUser
);
router.post(
  "/shifts",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin, Supervisor"),
  createShift
);
router.put(
  "/shifts/:id",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin, Supervisor"),
  updateShift
);
router.delete(
  "/shifts/:id",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin, Supervisor"),
  deleteShift
);
router.post(
  "/shifts/import",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin, Supervisor"),
  upload.single("file"),
  importShifts
);

export default router;
