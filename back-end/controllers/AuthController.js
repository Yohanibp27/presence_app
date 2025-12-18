import User from "../models/UserModel.js";
import bcrypt from "bcrypt";
import Role from "../models/RoleModel.js";
import Department from "../models/DepartmentModel.js";
import Position from "../models/PositionModel.js";
import Division from "../models/DivisionModel.js";
import WorkShift from "../models/WorkShiftModel.js";
import ShiftAssignment from "../models/ShiftAssignmentModel.js";
import Profession from "../models/ProfessionModel.js";
import sendEmail from "../utils/sendEmail.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_RESET_SECRET = process.env.JWT_RESET_SECRET;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Token tidak ditemukan" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("✅ Token valid, decoded:", decoded);

    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };
    next();
  } catch (err) {
    return res
      .status(403)
      .json({ message: "Token tidak valid atau kadaluarsa" });
  }
};

// login user dengan NIP
export const Login = async (req, res) => {
  try {
    const { nip, password, device } = req.body;
    if (!nip || !password) {
      return res.status(400).json({ message: "NIP dan password wajib diisi" });
    }

    // cari user berdasarkan NIP
    const user = await User.findOne({
      where: { nip },
      include: [{ model: Role, attributes: ["id", "name"] }],
    });
    if (!user)
      return res.status(404).json({ message: "NIP atau password salah" });

    // cek password
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Password salah" });

    // ambil data role
    const role = await Role.findOne({ where: { id: user.roleId } });
    if (!role) return res.status(404).json({ message: "Role tidak ditemukan" });

    // role yang diizinkan login pada web/desktop
    const allowedRoles = ["Admin", "Super Admin", "Supervisor", "Manager"];
    // if (!allowedRoles.includes(role.name))
    //   return res.status(403).json({ message: "Akses ditolak" });

    // Jika device bukan mobile & role tidak termasuk allowedRoles → akses ditolak
    if (!allowedRoles.includes(role.name) && device !== "mobile") {
      return res.status(403).json({ message: "Akses ditolak" });
    }

    // payload token
    const payload = {
      id: user.id,
      nip: user.nip,
      email: user.email,
      role: role.name,
    };

    // buat access token & refresh token
    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "7d", // ✅ diperpanjang jadi 7 hari
    });
    const refreshToken = jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
      expiresIn: "30d", // ✅ refresh token aktif 30 hari
    });

    // simpan refresh token ke database
    await User.update(
      { refresh_token: refreshToken },
      { where: { id: user.id } }
    );

    // simpan cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      //   maxAge: 24 * 60 * 60 * 1000, // 1 hari
      maxAge: 7 * 24 * 60 * 60 * 1000, // ✅ 7 hari
    });

    // CEK STATUS USER
    if (user.status == "Nonaktif") {
      return res
        .status(403)
        .json({ message: "Akun Anda tidak aktif. Hubungi admin." });
    } else if (user.status == "Cuti") {
      // izinkan login, tapi beri flag agar fitur presensi tidak aktif
      return res.status(200).json({
        message: "Login berhasil (sedang cuti, akses terbatas)",
        accessToken,
        user: {
          id: user.id,
          nip: user.nip,
          email: user.email,
          role: role.name,
          status: user.status,
        },
        limited: true,
      });
    }

    res.status(200).json({
      message: `Login Berhasil (${device || "web"})`,
      accessToken,
      user: {
        id: user.id,
        nip: user.nip,
        email: user.email,
        role: role.name,
        status: user.status,
      },
      limited: false,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Gagal login", error: e.message });
  }
};

export const StayLoggedIn = async (req, res) => {
  try {
    console.log("Isi req.user:", req.user);

    if (!req.user?.id) {
      return res.status(401).json({ message: "Token tidak valid" });
    }

    console.log("Isi req.user:", req.user);
    const user = await User.findOne({
      where: { id: req.user.id },
      attributes: [
        "id",
        "firstName",
        "middleName",
        "lastName",
        "nip",
        "email",
        "phone",
        "joinDate",
        "status",
        "employmentType",
      ],
      include: [
        {
          model: Position,
          attributes: ["id", "name"],
          required: false,
          include: [
            {
              model: Division,
              attributes: ["id", "name"],
              required: false,
              include: [
                {
                  model: Department,
                  attributes: ["id", "name"],
                  required: false,
                },
              ],
            },
          ],
        },
        { model: Profession, attributes: ["id", "name"] },
        {
          model: WorkShift,
          attributes: ["id", "name", "startTime", "endTime"],
          required: false,
        },
        {
          model: ShiftAssignment,
          attributes: ["id", "userId", "workShiftId", "date"],
          required: false,
          include: [
            {
              model: WorkShift,
              attributes: ["id", "name", "startTime", "endTime"],
              required: false,
            },
          ],
        },
        { model: Role, attributes: ["id", "name"], required: false },
      ],
    });

    if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

    res.status(200).json({ message: "Sesi valid", data: user });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Token tidak valid", error: e.message });
  }
};

export const LogOut = async (req, res) => {
  // JWT tidak punya state server → logout hanya hapus token di client
  console.log("Hapus token di client side");
  res.status(200).json({ message: "Logout berhasil" });
};

export const ForgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email wajib diisi" });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: "Email tidak ditemukan" });
    }

    // Buat token reset password, berlaku 15 menit
    const resetToken = jwt.sign(
      { id: user.id, email: user.email },
      JWT_RESET_SECRET,
      { expiresIn: "15m" } // 15 menit
    );

    // Link reset password
    const resetLink = `${FRONTEND_URL}/reset-password/${resetToken}`;

    // Kirim email
    await sendEmail(
      user.email,
      "Notifikasi Reset Password RSBI",
      `Klik link berikut untuk reset password Anda:\n\n${resetLink}\n\nLink berlaku 15 menit.`
    );

    res.status(200).json({
      message: "Link reset password telah dikirim ke email Anda",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal memproses permintaan reset password",
      error: error.message,
    });
  }
};

export const ResetPassword = async (req, res) => {
  const { password } = req.body;

  try {
    // cek token validitasnya
    const user = await User.findOne({ where: { id: req.userId } });
    if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

    // hash password baru
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // update password user
    user.password = hashedPassword;
    await user.save();

    res.json({ message: "Password berhasil direset" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
};

// login user dengan email
// export const Login = async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     const user = await User.findOne({
//       where: { email },
//       include: [{ model: Role, attributes: ["id", "name"] }],
//     });
//     if (!user)
//       return res.status(404).json({ message: "Email atau password salah" });

//     const match = await bcrypt.compare(password, user.password);
//     if (!match) return res.status(400).json({ message: "Password salah" });

//     const role = await Role.findOne({ where: { id: user.roleId } });
//     if (!role) return res.status(404).json({ message: "Role tidak ditemukan" });

//     const allowedRoles = ["Admin", "Super Admin", "Supervisor", "Manager"];
//     if (!allowedRoles.includes(role.name))
//       return res.status(403).json({ message: "Akses ditolak" });

//     const payload = {
//       id: user.id,
//       email: user.email,
//       role: role.name,
//     };

//     const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
//       expiresIn: "8h",
//     });

//     const refreshToken = jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
//       expiresIn: "7d",
//     });

//     await User.update(
//       { refresh_token: refreshToken },
//       { where: { id: user.id } }
//     );

//     res.cookie("refreshToken", refreshToken, {
//       httpOnly: true,
//       secure: false,
//       sameSite: "lax",
//       maxAge: 24 * 60 * 60 * 1000,
//     });

//     res.status(200).json({
//       message: "Login Berhasil",
//       accessToken,
//     });
//   } catch (e) {
//     console.error(e);
//     res.status(500).json({ message: "Gagal login", error: e.message });
//   }
// };

// tanpa refreh token
// export const Login = async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     const user = await User.findOne({
//       where: { email },
//       include: [{ model: Role, attributes: ["id", "name"] }],
//     });
//     if (!user)
//       return res.status(404).json({ message: "Email atau password salah" });

//     const match = await bcrypt.compare(password, user.password);
//     if (!match) return res.status(400).json({ message: "Password salah" });

//     const role = await Role.findOne({ where: { id: user.roleId } });
//     if (!role) return res.status(404).json({ message: "Role tidak ditemukan" });

//     const allowedRoles = ["Admin", "Super Admin", "Supervisor", "Manager"];
//     if (!allowedRoles.includes(role.name))
//       return res.status(403).json({ message: "Akses ditolak" });

//     const token = jwt.sign(
//       {
//         id: user.id,
//         email: user.email,
//         role: user.role.name,
//       },
//       JWT_SECRET,
//       { expiresIn: "8h" }
//     );

//     res.status(200).json({
//       message: "Login Berhasil",
//       token,
//     });
//   } catch (e) {
//     console.error(e);
//     res.status(500).json({ message: "Gagal login", error: e.message });
//   }
// };
