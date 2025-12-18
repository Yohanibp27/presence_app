import express from "express";
import {
  createUser,
  deleteUser,
  getUserById,
  getUsers,
  updateUser,
  updateUserByNip,
  searchUsers,
} from "../controllers/UserController.js";
import {
  verifyUser,
  alloweRoles,
  authMiddleware,
} from "../middleware/AuthUser.js";

const router = express.Router();

router.get(
  "/users",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Super Admin", "Supervisor", "Manager"),
  getUsers
);
router.get(
  "/users/search",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Super Admin", "Supervisor", "Manager"),
  searchUsers
);
router.get(
  "/users/:id",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Super Admin", "Supervisor", "Manager"),
  getUserById
);
router.post(
  "/users",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Supervisor"),
  createUser
);
router.put(
  "/users/nip/:id",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Supervisor"),
  updateUserByNip
);
router.put(
  "/users/:id",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Supervisor", "Super Admin", "Manager", "User"),
  updateUser
);
router.delete(
  "/users/:id",
  authMiddleware,
  verifyUser,
  alloweRoles("Admin", "Supervisor"),
  deleteUser
);

// Update profile sendiri
// router.put("/users/profile", authMiddleware, verifyUser, async (req, res) => {
//   try {
//     const userId = req.userId; // didapat dari authMiddleware
//     const { fullName, phone } = req.body;

//     // Ambil user
//     const user = await User.findOne({ where: { id: userId } });
//     if (!user) {
//       return res.status(404).json({ message: "User tidak ditemukan" });
//     }

//     // Update data
//     const [firstName, ...lastParts] = fullName.split(" ");
//     const lastName = lastParts.join(" ");

//     await User.update(
//       {
//         firstName,
//         lastName,
//         phone,
//       },
//       {
//         where: { id: userId },
//       }
//     );

//     const updatedUser = await User.findOne({
//       where: { id: userId },
//       include: [Position, Role, WorkShift, Profession],
//     });

//     res.status(200).json({
//       message: "Profil berhasil diperbarui",
//       data: updatedUser,
//     });
//   } catch (e) {
//     console.error(e);
//     res
//       .status(500)
//       .json({ message: "Gagal memperbarui profil", error: e.message });
//   }
// });

//  tambahkan route di index.js
export default router;
