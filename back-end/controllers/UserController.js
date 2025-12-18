import bcrypt from "bcrypt";
import { Op } from "sequelize";
import User from "../models/UserModel.js";
import Role from "../models/RoleModel.js";
import Position from "../models/PositionModel.js";
import Department from "../models/DepartmentModel.js";
import WorkShift from "../models/WorkShiftModel.js";
import Division from "../models/DivisionModel.js";
import Profession from "../models/ProfessionModel.js";

const JWT_SECRET = process.env.JWT_SECRET;

export const getProfile = async (req, res) => {
  try {
    const user = await User.findOne({
      where: { id: req.userId },
      attributes: [
        "id",
        "firstName",
        "middleName",
        "lastName",
        "nip",
        "email",
        "positionId",
        "professionId",
        "roleId",
        "status",
        "employmentType",
        "workShiftId",
      ],
      include: [Position, Role, WorkShift, Profession],
    });

    if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

    res.status(200).json({ message: "Berhasil mengambil profil", data: user });
  } catch (e) {
    res
      .status(500)
      .json({ message: "Gagal mengambil profil", error: e.message });
  }
};

export const getUsers = async (req, res) => {
  try {
    const response = await User.findAll({
      attributes: [
        "id",
        "firstName",
        "middleName",
        "lastName",
        "nip",
        "email",
        "phone",
        "joinDate",
        "roleId",
        "status",
        "employmentType",
        "workShiftId",
      ],
      include: [
        {
          model: Position,
          attributes: ["id", "name"],
          include: [
            {
              model: Division,
              attributes: ["id", "name"],
              include: [
                {
                  model: Department,
                  attributes: ["id", "name"],
                },
              ],
            },
          ],
        },
        {
          model: Profession,
          attributes: ["id", "name"],
        },
        {
          model: Role,
          attributes: ["id", "name"],
        },
        {
          model: WorkShift,
          attributes: ["id", "name", "startTime", "endTime"],
        },
      ],
    });
    res
      .status(200)
      .json({ message: "Berhasil menampilkan data user", data: response });
  } catch (e) {
    console.log(e);
    res
      .status(500)
      .json({ message: "Gagal mengambil data user", error: e.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const response = await User.findOne({
      attributes: [
        "id",
        "firstName",
        "middleName",
        "lastName",
        "nip",
        "positionId",
        "professionId",
        "email",
        "phone",
        "joinDate",
        "workShiftId",
        "roleId",
        "status",
        "employmentType",
      ],
      where: {
        //   empId: req.params.id, // pake empId string
        id: req.params.id, // pake integer urutan dari database
      },
      include: [
        {
          model: Position,
          attributes: ["id", "name"],
          include: [
            {
              model: Division,
              attributes: ["id", "name"],
              include: [
                {
                  model: Department,
                  attributes: ["id", "name"],
                },
              ],
            },
          ],
        },
        { model: Profession, attributes: ["id", "name"] },
        { model: Role, attributes: ["id", "name"] },
        {
          model: WorkShift,
          attributes: ["id", "name", "startTime", "endTime"],
        },
      ],
    });
    if (!response)
      return res.status(404).json({ message: "User tidak ditemukan" });
    res
      .status(200)
      .json({ message: "Berhasil menampilkan data user", data: response });
  } catch (e) {
    console.log(e);
    res
      .status(500)
      .json({ message: "Gagal mengambil data user", error: e.message });
  }
};

export const createUser = async (req, res) => {
  try {
    const {
      nip,
      firstName,
      middleName,
      lastName,
      //   departmentId,
      //   divisionId,
      positionId,
      professionId,
      email,
      phone,
      joinDate,
      workShiftId,
      employmentType,
      status,
      roleId,
      password,
    } = req.body;

    if (
      !nip ||
      !middleName ||
      //   !departmentId ||
      //   !divisionId ||
      !positionId ||
      !professionId ||
      !email ||
      !phone ||
      !joinDate ||
      !workShiftId ||
      !employmentType ||
      !status ||
      !roleId ||
      !password
    ) {
      return res.status(400).json({ message: "Semua field harus diisi!" });
    }
    if (!["Aktif", "Cuti", "Nonaktif"].includes(status)) {
      return res.status(400).json({ message: "Status tidak valid" });
    }
    if (!["Shift", "Non-Shift"].includes(employmentType)) {
      return res.status(400).json({ message: "Tipe Karyawan tidak valid" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password minimal 6 karakter" });
    } else if (password.length > 15) {
      return res.status(400).json({ message: "Password maksimal 15 karakter" });
    } else if (!password) {
      return res.status(400).json({ message: "Password tidak boleh kosong" });
    } else {
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
      if (!passwordRegex.test(password)) {
        return res.status(400).json({
          message:
            "Password harus mengandung minimal satu huruf besar, satu huruf kecil, dan satu angka",
        });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      nip,
      firstName,
      middleName,
      lastName,
      //   departmentId,
      //   divisionId,
      positionId,
      professionId,
      email,
      phone,
      joinDate,
      workShiftId,
      employmentType,
      status,
      roleId,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Berhasil menambahkan user",
      // data: {
      //   id: newUser.id,
      //   nip: newUser.nip,
      //   firstName: newUser.firstName,
      //   middleName: newUser.middleName,
      //   lastName: newUser.lastName,
      //   email: newUser.email,
      //   status: newUser.status,
      // },
      data: newUser,
    });
  } catch (e) {
    console.error("Create user error:", e);
    if (e.name === "SequelizeUniqueConstraintError") {
      const field = e.errors[0].path;
      // return res
      //   .status(400)
      //   .json({ message: `${e.errors[0].path} sudah digunakan` });
      if (field === "nip") {
        return res.status(400).json({ message: "NIP sudah digunakan" });
      } else if (field === "email") {
        return res
          .status(400)
          .json({ message: "Email sudah digunakan oleh user lain" });
      }
    }
    res
      .status(500)
      .json({ message: "Gagal menambahkan user", error: e.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const {
      nip,
      firstName,
      middleName,
      lastName,
      positionId,
      professionId,
      email,
      phone,
      joinDate,
      workShiftId,
      employmentType,
      status,
      roleId,
      password,
      currentPassword,
      departmentId,
      divisionId,
    } = req.body;

    console.log("REQ BODY:", req.body); // debug
    console.log("currentPassword:", currentPassword);
    console.log("password:", password);
    const response = await User.findOne({
      where: {
        id: req.params.id,
      },
    });
    if (!response)
      return res.status(404).json({ message: "User tidak ditemukan" });

    let hashedPassword = response.password;
    if (password) {
      // Jika user ingin mengganti password
      if (!currentPassword) {
        return res.status(400).json({
          message: "Password lama wajib diisi untuk mengganti password",
        });
      }

      // Cek password lama
      const isMatch = await bcrypt.compare(currentPassword, response.password);
      if (!isMatch) {
        return res.status(400).json({ message: "Password lama tidak sesuai" });
      }

      //   if (password.length < 6) {
      //     return res.status(400).json({ message: "Password minimal 6 karakter" });
      //   } else if (password.length > 15) {
      //     return res
      //       .status(400)
      //       .json({ message: "Password maksimal 15 karakter" });
      //   }

      if (password.length < 6) {
        return res.status(400).json({ message: "Password minimal 6 karakter" });
      } else if (password.length > 15) {
        return res
          .status(400)
          .json({ message: "Password maksimal 15 karakter" });
      } else {
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
        if (!passwordRegex.test(password)) {
          return res.status(400).json({
            message:
              "Password harus mengandung minimal satu huruf besar, satu huruf kecil, dan satu angka",
          });
        }
      }
      hashedPassword = await bcrypt.hash(password, 10);
    }

    // // Hanya update middleName jika ada
    // if (middleName && middleName.trim() !== "") {
    //   updateData.middleName = middleName;
    // }

    const middleNameValue =
      req.body.middleName && req.body.middleName.trim() !== ""
        ? req.body.middleName
        : response.middleName; // pakai value lama kalau kosong

    await User.update(
      {
        nip,
        firstName,
        middleName: middleNameValue,
        lastName,
        positionId,
        professionId,
        email,
        phone,
        joinDate,
        workShiftId,
        employmentType,
        status,
        roleId,
        currentPassword,
        password: hashedPassword,
      },
      {
        where: {
          id: req.params.id,
        },
      }
    );
    const updatedUser = await User.findOne({
      where: {
        id: req.params.id,
      },
      attributes: [
        "id",
        "nip",
        "firstName",
        "middleName",
        "lastName",
        "positionId",
        "professionId",
        "email",
        "phone",
        "joinDate",
        "workShiftId",
        "employmentType",
        "status",
        "roleId",
      ],
      include: [
        {
          model: Position,
          attributes: ["id", "name"],
          include: [
            {
              model: Division,
              attributes: ["id", "name"],
              include: [
                {
                  model: Department,
                  attributes: ["id", "name"],
                },
              ],
            },
          ],
        },
      ],
    });
    res.status(200).json({
      message: "Berhasil mengubah data user",
      data: updatedUser,
    });
  } catch (e) {
    console.error(e);
    if (e.name === "SequelizeUniqueConstraintError") {
      return res
        .status(400)
        .json({ message: "Email sudah digunakan oleh user lain" });
    }
    res
      .status(500)
      .json({ message: "Gagal mengupdate user", error: e.message });
  }
};

export const updateUserByNip = async (req, res) => {
  try {
    const {
      nip,
      firstName,
      middleName,
      lastName,
      positionId,
      professionId,
      email,
      phone,
      joinDate,
      workShiftId,
      employmentType,
      status,
      roleId,
      password,
    } = req.body;

    const response = await User.findOne({
      where: {
        nip: req.params.id,
      },
    });
    if (!response)
      return res.status(404).json({ message: "User tidak ditemukan" });

    let hashedPassword = response.password;
    if (password) {
      if (password.length < 6) {
        return res.status(404).json({ message: "Password minimal 6 karakter" });
      }
      hashedPassword = await bcrypt.hash(password, 10);
    }
    await User.update(
      {
        nip,
        firstName,
        middleName,
        lastName,
        positionId,
        professionId,
        email,
        phone,
        joinDate,
        workShiftId,
        employmentType,
        status,
        roleId,
        password: hashedPassword,
      },
      {
        where: {
          nip: req.params.id,
        },
      }
    );
    const updatedUser = await User.findOne({
      where: {
        nip: req.params.id,
      },
      attributes: [
        "id",
        "nip",
        "firstName",
        "middleName",
        "lastName",
        "professionId",
        "positionId",
        "email",
        "phone",
        "joinDate",
        "workShiftId",
        "employmentType,",
        "status",
        "roleId",
      ],
      include: [
        {
          model: Position,
          attributes: ["id", "name"],
          include: [
            {
              model: Division,
              attributes: ["id", "name"],
              include: [
                {
                  model: Department,
                  attributes: ["id", "name"],
                },
              ],
            },
          ],
        },
      ],
    });
    res.status(200).json({
      message: "Berhasil mengubah data user",
      data: updatedUser,
    });
  } catch (e) {
    console.log(e);
    if (e.name === "SequelizeUniqueConstraintError") {
      return res
        .status(400)
        .json({ message: "Email sudah digunakan oleh user lain" });
    }
    res
      .status(500)
      .json({ message: "Gagal mengambil data user", error: e.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const param = req.params.id;
    const whereClause = isNaN(param) ? { nip: param } : { id: param };
    const response = await User.findOne({ where: whereClause });
    if (!response) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    await User.destroy({ where: whereClause });
    res.status(200).json({ message: "Berhasil menghapus user" });
  } catch (e) {
    console.log(e);
    res
      .status(500)
      .json({ message: "Gagal mengambil data user", error: e.message });
  }
};

export const searchUsers = async (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res
      .status(400)
      .json({ message: "Field pencarian tidak boleh kosong" });
  }

  try {
    const users = await User.findAll({
      attributes: [
        "id",
        "firstName",
        "middleName",
        "lastName",
        "nip",
        "email",
        "roleId",
        "status",
      ],
      where: {
        [Op.or]: [
          { nip: { [Op.like]: `%${q}%` } },
          { firstName: { [Op.like]: `%${q}%` } },
          { middleName: { [Op.like]: `%${q}%` } },
          { lastName: { [Op.like]: `%${q}%` } },
        ],
      },
    });

    if (users.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    res.status(200).json(users);
  } catch (e) {
    console.error(e);
    res
      .status(500)
      .json({ message: "Gagal mencari data user", error: e.message });
  }
};

//  generate password random
// function generatePassword(length = 8) {
//   const chars =
//     "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()";
//   let password = "";
//   for (let i = 0; i < length; i++) {
//     password += chars.charAt(Math.floor(Math.random() * chars.length));
//   }
//   return password;
// }

// LAMA DENGAN VALIDASI
// export const getUsers = async (req, res) => {
//   try {
//     let response;
//     if (
//       req.role === "Admin" ||
//       req.role === "Super Admin" ||
//       req.role === "Supervisor" ||
//       req.role === "Manager"
//     ) {
//       response = await User.findAll({
//         attributes: [
//           "id",
//           "name",
//           "empId",
//           //   "departmentId",
//           // "positionId",
//           "email",
//           "phone",
//           "joinDate",
//           // "workShiftId",
//           "roleId",
//           "status",
//         ],
//         include: [
//           {
//             model: Position,
//             attributes: ["id", "name"],
//             include: [
//               {
//                 model: Department,
//                 attributes: ["id", "name"],
//               },
//             ],
//           },
//           {
//             model: Role,
//             attributes: ["id", "name"],
//           },
//           {
//             model: WorkShift,
//             attributes: ["id", "name", "startTime", "endTime"],
//           },
//         ],
//       });
//     } else {
//       // selain admin dan super admin, akses ditolak
//       return res.status(403).json({
//         message: "Akses Ditolak. Anda tidak berhak melihat data user.",
//       });
//     }
//     res
//       .status(200)
//       .json({ message: "Berhasil menampilkan data absensi", data: response });
//   } catch (e) {
//     console.log(e);
//     res
//       .status(500)
//       .json({ message: "Gagal mengambil data user", error: e.message });
//   }
// };

// export const getUserById = async (req, res) => {
//   try {
//     let response;
//     if (
//       req.role === "Admin" ||
//       req.role === "Super Admin" ||
//       req.role === "Supervisor" ||
//       req.role === "Manager"
//     ) {
//       response = await User.findOne({
//         attributes: ["id", "name", "empId", "email", "roleId", "status"],
//         where: {
//           //   empId: req.params.id, // pake empId string
//           id: req.params.id, // pake integer urutan dari database
//         },
//         include: [{ model: Position }, { model: Role }, { model: WorkShift }],
//       });
//     } else {
//       // selain admin dan super admin, akses ditolak
//       return res.status(403).json({
//         message: "Akses Ditolak. Anda tidak berhak melihat data user.",
//       });
//     }
//     if (!response)
//       return res.status(404).json({ message: "User tidak ditemukan" });
//     res
//       .status(200)
//       .json({ message: "Berhasil menampilkan data user", data: response });
//   } catch (e) {
//     console.log(e);
//     res
//       .status(500)
//       .json({ message: "Gagal mengambil data user", error: e.message });
//   }
// };

// export const createUser = async (req, res) => {
//   if (
//     req.role === "Admin" ||
//     req.role === "Super Admin" ||
//     req.role === "Supervisor" ||
//     req.role === "Manager"
//   ) {
//     const {
//       name,
//       empId,
//       //   departmentId,
//       positionId,
//       email,
//       phone,
//       joinDate,
//       workShiftId,
//       status,
//       roleId,
//       password,
//     } = req.body;

//     if (
//       !name ||
//       !empId ||
//       //   !departmentId ||
//       !positionId ||
//       !email ||
//       !phone ||
//       !joinDate ||
//       !workShiftId ||
//       !status ||
//       !roleId ||
//       !password
//     ) {
//       return res.status(400).json({ message: "Semua field harus diisi" });
//     } else if (password.length < 6) {
//       return res.status(400).json({ message: "Password minimal 6 karakter" });
//     }

//     try {
//       const hashedPassword = await bcrypt.hash(password, 10);
//       await User.create({
//         name,
//         empId,
//         // departmentId,
//         positionId,
//         email,
//         phone,
//         joinDate,
//         workShiftId,
//         status,
//         roleId,
//         password: hashedPassword,
//       });

//       res
//         .status(201)
//         .json({ message: "Berhasil menambahkan user", data: req.body });
//     } catch (e) {
//       console.error(e);

//       if (e.name === "SequelizeUniqueConstraintError") {
//         const field = e.errors[0].path;
//         if (field === "empId") {
//           return res
//             .status(400)
//             .json({ message: "ID karyawan sudah digunakan" });
//         } else if (field === "email") {
//           return res
//             .status(400)
//             .json({ message: "Email sudah digunakan oleh user lain" });
//         }
//       }
//       res
//         .status(500)
//         .json({ message: "Gagal menambahkan user", error: e.message });
//     }
//   } else {
//     // selain admin dan super admin, akses ditolak
//     return res.status(403).json({
//       message: "Akses Ditolak. Anda tidak berhak melihat data user.",
//     });
//   }
// };

// export const updateUser = async (req, res) => {
//   if (
//     req.role === "Admin" ||
//     req.role === "Super Admin" ||
//     req.role === "Supervisor" ||
//     req.role === "Manager"
//   ) {
//     try {
//       //   const { id } = req.params;
//       const {
//         name,
//         empId,
//         // departmentId,
//         positionId,
//         email,
//         phone,
//         joinDate,
//         workShiftId,
//         status,
//         roleId,
//         password,
//       } = req.body;

//       const response = await User.findOne({
//         where: {
//           empId: req.params.id,
//         },
//       });
//       if (!response)
//         return res.status(404).json({ message: "User tidak ditemukan" });

//       let hashedPassword = response.password;
//       if (password) {
//         if (password.length < 6) {
//           return res
//             .status(404)
//             .json({ message: "Password minimal 6 karakter" });
//         }
//         hashedPassword = await bcrypt.hash(password, 10);
//       }
//       await User.update(
//         {
//           name,
//           // empId, // empId tidak bisa diubah
//           //   departmentId,
//           positionId,
//           email,
//           phone,
//           joinDate,
//           workShiftId,
//           status,
//           roleId,
//           password: hashedPassword,
//         },
//         {
//           where: {
//             empId: req.params.id,
//           },
//         }
//       );
//       // Ambil data yang sudah diperbarui dan kirim ke respons
//       const updatedUser = await User.findOne({
//         where: {
//           empId: req.params.id,
//         },
//         attributes: [
//           "id",
//           "name",
//           "empId",
//           //   "departmentId",
//           "positionId",
//           "email",
//           "phone",
//           "joinDate",
//           "workShiftId",
//           "roleId",
//           "status",
//         ],
//       });
//       res
//         .status(200)
//         .json({ message: "Berhasil mengubah data user", data: updatedUser });
//     } catch (e) {
//       console.log(e);
//       if (e.name === "SequelizeUniqueConstraintError") {
//         return res
//           .status(400)
//           .json({ message: "Email sudah digunakan oleh user lain" });
//       }
//       res
//         .status(500)
//         .json({ message: "Gagal mengambil data user", error: e.message });
//     }
//   } else {
//     // selain admin dan super admin, akses ditolak
//     return res.status(403).json({
//       message: "Akses Ditolak. Anda tidak berhak melihat data user.",
//     });
//   }
// };

// export const updateUserById = async (req, res) => {
//   if (
//     req.role === "Admin" ||
//     req.role === "Super Admin" ||
//     req.role === "Supervisor" ||
//     req.role === "Manager"
//   ) {
//     try {
//       const {
//         name,
//         empId,
//         positionId,
//         email,
//         phone,
//         joinDate,
//         workShiftId,
//         status,
//         roleId,
//         password,
//       } = req.body;

//       const response = await User.findOne({
//         where: {
//           id: req.params.id,
//         },
//       });

//       if (!response)
//         return res.status(404).json({ message: "User tidak ditemukan" });

//       let hashedPassword = response.password;
//       if (password) {
//         if (password.length < 6) {
//           return res
//             .status(400)
//             .json({ message: "Password minimal 6 karakter" });
//         }
//         hashedPassword = await bcrypt.hash(password, 10);
//       }

//       await User.update(
//         {
//           name,
//           empId, // kalau mau bisa diubah
//           positionId,
//           email,
//           phone,
//           joinDate,
//           workShiftId,
//           status,
//           roleId,
//           password: hashedPassword,
//         },
//         {
//           where: {
//             id: req.params.id,
//           },
//         }
//       );

//       const updatedUser = await User.findOne({
//         where: {
//           id: req.params.id,
//         },
//         attributes: [
//           "id",
//           "name",
//           "empId",
//           "positionId",
//           "email",
//           "phone",
//           "joinDate",
//           "workShiftId",
//           "roleId",
//           "status",
//         ],
//       });

//       res
//         .status(200)
//         .json({ message: "Berhasil mengubah data user", data: updatedUser });
//     } catch (e) {
//       console.error(e);
//       if (e.name === "SequelizeUniqueConstraintError") {
//         return res
//           .status(400)
//           .json({ message: "Email sudah digunakan oleh user lain" });
//       }
//       res
//         .status(500)
//         .json({ message: "Gagal mengupdate user", error: e.message });
//     }
//   } else {
//     return res.status(403).json({
//       message: "Akses Ditolak. Anda tidak berhak mengubah data user.",
//     });
//   }
// };

// export const deleteUser = async (req, res) => {
//   if (
//     req.role === "Admin" ||
//     req.role === "Super Admin" ||
//     req.role === "Supervisor" ||
//     req.role === "Manager"
//   ) {
//     try {
//       //   const response = await User.findOne({
//       //     where: {
//       //       empId: req.params.id,
//       //     },
//       //   });
//       //  if (!response)
//       //    return res.status(404).json({ message: "User tidak ditemukan" });
//       //   await User.destroy({
//       //     where: {
//       //       empId: req.params.id,
//       //       id: req.params.id,
//       //     },
//       //   });

//       const param = req.params.id;
//       const whereClause = isNaN(param) ? { empId: param } : { id: param };
//       const response = await User.findOne({ where: whereClause });
//       if (!response) {
//         return res.status(404).json({ message: "User tidak ditemukan" });
//       }

//       await User.destroy({ where: whereClause });
//       res.status(200).json({ message: "Berhasil menghapus user" });
//     } catch (e) {
//       console.log(e);
//       res
//         .status(500)
//         .json({ message: "Gagal mengambil data user", error: e.message });
//     }
//   } else {
//     // selain admin dan super admin, akses ditolak
//     return res.status(403).json({
//       message: "Akses Ditolak. Anda tidak berhak melihat data user.",
//     });
//   }
// };

// export const searchUsers = async (req, res) => {
//   if (
//     req.role === "Admin" ||
//     req.role === "Super Admin" ||
//     req.role === "Supervisor" ||
//     req.role === "Manager"
//   ) {
//     const { q } = req.query;

//     if (!q) {
//       return res
//         .status(400)
//         .json({ message: "Field pencarian tidak boleh kosong" });
//     }

//     try {
//       const users = await User.findAll({
//         attributes: ["name", "empId", "email", "roleId", "status"],
//         where: {
//           [Op.or]: [
//             { empId: { [Op.like]: `%${q}%` } },
//             { name: { [Op.like]: `%${q}%` } },
//           ],
//         },
//       });

//       if (users.length === 0) {
//         return res.status(404).json({ message: "User tidak ditemukan" });
//       }

//       res.status(200).json(users);
//     } catch (e) {
//       console.error(e);
//       res
//         .status(500)
//         .json({ message: "Gagal mencari data user", error: e.message });
//     }
//   } else {
//     // selain admin dan super admin, akses ditolak
//     return res.status(403).json({
//       message: "Akses Ditolak. Anda tidak berhak melihat data user.",
//     });
//   }
// };

// LAMA TANPA VALIDASI

// export const getUsers = async (req, res) => {
//   try {
//     const response = await User.findAll();
//     res
//       .status(200)
//       .json({ message: "Berhasil menampilkan semua user", user: response });
//   } catch (e) {
//     console.log(e.message);
//   }
// };

// export const getUserById = async (req, res) => {
//   try {
//     const response = await User.findOne({
//       where: {
//         id: req.params.id,
//       },
//     });
//     res.status(200).json({
//       message: `Berhasil menampilkan user dengan id ${req.params.id}`,
//       user: response,
//     });
//   } catch (e) {
//     console.log(e.message);
//   }
// };

// export const createUser = async (req, res) => {
//   try {
//     if (!req.body.password) {
//       return res.status(400).json({ message: "Password wajib diisi" });
//     }
//     await User.create(req.body);
//     res
//       .status(201)
//       .json({ message: "Berhasil menambahkan user", user: req.body });
//   } catch (e) {
//     res.status(500).json({ message: e.message });
//   }
// };

// export const updateUser = async (req, res) => {
//   try {
//     await User.update(req.body, {
//       where: {
//         id: req.params.id,
//       },
//     });
//     res.status(200).json({
//       message: `Berhasil mengupdate user dengan id ${req.params.id}`,
//     });
//   } catch (e) {
//     console.log(e.message);
//   }
// };

// export const deleteUser = async (req, res) => {
//   try {
//     await User.destroy({
//       where: {
//         id: req.params.id,
//       },
//     });
//     res
//       .status(200)
//       .json({ message: `Berhasil menghapus user dengan id ${req.params.id}` });
//   } catch (e) {
//     console.log(e.message);
//   }
// };
