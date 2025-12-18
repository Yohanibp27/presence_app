import express from "express";
import {
  requestShiftExchange,
  approveShiftExchange,
  rejectShiftExchange,
  getUserShiftExchanges,
  getAllShiftExchanges,
  deleteShiftExchange,
  cancelShiftExchange,
} from "../controllers/ShiftExchangeController.js";
import { verifyUser, alloweRoles } from "../middleware/AuthUser.js";

const router = express.Router();

// --- Buat permintaan pertukaran shift ---
// Hanya user biasa yang bisa request pertukaran
router.post(
  "/shift-exchanges/request",
  verifyUser,
  alloweRoles("Admin", "Admin Super", "Supervisor", "Manager", "User"),
  requestShiftExchange
);

// --- Setujui / Tolak pertukaran shift ---
router.put(
  "/approve/:id",
  verifyUser,
  alloweRoles("Admin", "Supervisor"),
  approveShiftExchange
);

// Hanya supervisor/admin yang bisa approve/reject
router.put(
  "/reject/:id",
  verifyUser,
  alloweRoles("Admin", "Supervisor"),
  rejectShiftExchange
);

// --- Ambil daftar pertukaran shift user ---
// User bisa melihat permintaan sendiri atau yang ditujukan kepadanya
router.get(
  "/shift-exchanges",
  verifyUser,
  alloweRoles("User", "Admin", "Supervisor"),
  getUserShiftExchanges
);

router.get(
  "/all-shift-exchanges",
  verifyUser,
  alloweRoles("Admin", "Supervisor"),
  getAllShiftExchanges // fungsi baru
);

// --- Batalkan permintaan pertukaran shift ---
router.delete(
  "/shift-exchanges/cancel/:id",
  verifyUser,
  alloweRoles("User", "Admin", "Supervisor", "Manager", "Admin Super"),
  cancelShiftExchange
);

// --- Hapus pertukaran shift ---
router.delete(
  "/shift-exchanges/:id",
  verifyUser,
  alloweRoles("Admin"),
  deleteShiftExchange
);
export default router;
