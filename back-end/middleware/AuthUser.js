import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_RESET_SECRET = process.env.JWT_RESET_SECRET; // link reset password

// Middleware: Verifikasi Token JWT
export const verifyUser = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "Silakan masuk untuk mengakses halaman ini" });
  }
  const token = authHeader.split(" ")[1];
  console.log("token yg diterima:", authHeader);
  if (!token) {
    return res.status(401).json({ message: "Token tidak ditemukan" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.role = decoded.role;
    req.user = decoded; // Simpan payload token ke req.user
    next();
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Token tidak valid", error: e.message });
  }
};

export const verifyTokenForReset = (req, res, next) => {
  const { token } = req.params;
  if (!token) {
    return res
      .status(401)
      .json({ message: "Token reset password tidak ditemukan" });
  }

  try {
    const decoded = jwt.verify(token, JWT_RESET_SECRET);
    req.userId = decoded.id; // simpan id user ke req
    next();
  } catch (err) {
    console.error(err);
    return res
      .status(401)
      .json({ message: "Token reset password tidak valid atau expired" });
  }
};

export const alloweRoles = (...roles) => {
  return async (req, res, next) => {
    try {
      if (!req.role) {
        return res.status(403).json({ message: "Role user tidak ditemukan" });
      }

      if (req.role === "Admin" || roles.includes(req.role)) {
        return next();
      }

      return res.status(403).json({ message: "Access denied" });
    } catch (e) {
      console.error("alloweRoles error:", e);
      return res
        .status(500)
        .json({ message: "Gagal memverifikasi role", error: e.message });
    }
  };
};

export const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "Silakan masuk untuk mengakses halaman ini" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded.id) {
      return res
        .status(401)
        .json({ message: "Token tidak valid: id tidak ditemukan" });
    }

    req.userId = decoded.id;
    req.role = decoded.role || null;
    next();
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Token tidak valid", error: e.message });
  }
};

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token tidak ditemukan" });
  }
  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Token tidak valid atau expired" });
  }
};

// pake express-session
// import User from "../models/UserModel.js";
// import Role from "../models/RoleModel.js";

// export const verifyUser = async (req, res, next) => {
//   if (!req.session.userId)
//     return res.status(401).json({
//       message: "Silakan masuk untuk mengakses halaman ini",
//     });

//   try {
//     const user = await User.findOne({
//       attributes: ["id", "roleId"],
//       where: {
//         id: req.session.userId,
//       },
//     });
//     if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

//     // Ambil nama peran dari tabel Role berdasarkan roleId
//     const role = await Role.findOne({
//       attributes: ["name"],
//       where: {
//         id: user.roleId,
//       },
//     });

//     if (!role)
//       return res.status(404).json({ message: "Peran tidak ditemukan" });

//     req.userId = user.id;
//     // req.role = user.role;
//     req.role = role.name; // Simpan nama peran di req.role
//     next(); // lanjut ke middleware berikutnya
//   } catch (e) {
//     console.error(e);
//     res
//       .status(500)
//       .json({ message: "Gagal memverifikasi sesi", error: e.message });
//   }
// };

// export const alloweRoles = (...roles) => {
//   return (req, res, next) => {
//     if (req.role === "Admin") {
//       return next(); // admin akses global (seluruh dashboard)
//     } else if (roles.includes(req.role)) {
//       return next();
//     }
//     return res.status(403).json({ message: "Access denied" });
//   };
// };

// // export const adminOnly = (req, res, next) => {
// //   const allowed = ["Admin", "Super Admin", "Supervisor", "Manager"];
// //   if (allowed.includes(req.role)) {
// //     return next();
// //   }
// //   return res.status(403).json({ message: "Access denied" });
// // };

// // // hanya admin & super admin
// // export const adminAndSuperAdminOnly = (req, res, next) => {
// //   const allowed = ["Admin", "Super Admin"];
// //   if (allowed.includes(req.role)) {
// //     next();
// //   }
// //   res.status(403).json({ message: "Access denied" });
// // };

// // // hanya admin & supervisor
// // export const supervisorOnly = (req, res, next) => {
// //   if (req.role === "Supervisor") {
// //     next();
// //   }
// //   return req.status(403).json({ message: "Access denaid" });
// // };

// // // hanya admin & manager
// // export const ManagerOnly = (req, res, next) => {
// //   const allowed = ["Admin", "Manager"];
// //   if (allowed.includes(req.role)) {
// //     next();
// //   }
// //   return req.status(403).json({ message: "Access denaid" });
// // };

// // cek login tanpa peduli role
// export const authMiddleware = (req, res, next) => {
//   if (!req.session.userId) {
//     return res.status(401).json({ message: "Harus login dulu" });
//   }
//   req.userId = req.session.userId;
//   next();
// };
