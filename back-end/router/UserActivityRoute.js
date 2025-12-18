import express from "express";
import {
  getAllActivities,
  getMyActivities,
  getActivityById,
  createActivity,
  markActivityAsRead,
  deleteActivity,
  getFilteredActivities,
} from "../controllers/UserActivityController.js";

import {
  verifyUser,
  alloweRoles,
  authMiddleware,
} from "../middleware/AuthUser.js";

const router = express.Router();

router.get(
  "/activities",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Supervisor"),
  getAllActivities
);

router.get(
  "/activities/me",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Super Admin", "Supervisor", "Manager", "User"),
  getMyActivities
);

router.get(
  "/activities/me/filtered",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Super Admin", "Supervisor", "Manager", "User"),
  getFilteredActivities
);

router.get(
  "/activities/:id",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Super Admin", "Supervisor", "Manager", "User"),
  getActivityById
);

router.post(
  "/activities",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Super Admin", "Supervisor", "Manager", "User"),
  createActivity
);

router.put(
  "/activities/:id/read",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Super Admin", "Supervisor", "Manager", "User"),
  markActivityAsRead
);

router.delete(
  "/activities/:id",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Supervisor"),
  deleteActivity
);

export default router;
