import User from "../models/UserModel.js";
import WorkShift from "../models/WorkShiftModel.js";
import ShiftAssignment from "../models/ShiftAssignmentModel.js";
import Position from "../models/PositionModel.js";
import Division from "../models/DivisionModel.js";
import Department from "../models/DepartmentModel.js";
import Profession from "../models/ProfessionModel.js";
import { Op } from "sequelize";

export const getAllShifts = async (req, res) => {
  const response = await ShiftAssignment.findAll({
    include: [
      {
        model: User,
        attributes: [
          "id",
          "firstName",
          "middleName",
          "lastName",
          "nip",
          "email",
          "status",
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
        ],
      },
      {
        model: WorkShift,
        attributes: ["id", "name", "startTime", "endTime"],
      },
    ],
  });
  res.status(200).json({
    message: "Berhasil menampilkan shift user tenaga medis",
    data: response,
  });
};

export const getShiftById = async (req, res) => {
  const { id } = req.params;
  const response = await ShiftAssignment.findAll({
    where: { id },
    include: [
      {
        model: User,
        attributes: ["id", "firstName", "lastName", "nip", "email"],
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
      },
      { model: WorkShift, attributes: ["id", "name", "startTime", "endTime"] },
    ],
  });
  res.status(200).json({
    message: `Berhasil menampilkan shift dengan id ${id}`,
    data: response,
  });
};

export const getShiftByUser = async (req, res) => {
  const { id: userId } = req.params;
  const response = await ShiftAssignment.findAll({
    where: { userId },
    include: [
      {
        model: User,
        attributes: [
          "id",
          "firstName",
          "middleName",
          "lastName",
          "nip",
          "email",
          "status",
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
      },
      {
        model: WorkShift,
        attributes: ["id", "name", "startTime", "endTime"],
      },
    ],
  });
  res.status(200).json({
    message: `Berhasil menampilkan shift user dengan id ${userId}`,
    data: response,
  });
};

export const createShift = async (req, res) => {
  try {
    console.log("req.body:", req.body);
    const { userId, workShiftId, date } = req.body;

    if (!userId || !workShiftId || !date) {
      return res.status(400).json({ message: "Data tidak lengkap" });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    // jenis user adalah NON SHIFT maka hanya boleh memiliki 1 shift dengan workshift id 1
    if (user.employmentType === "Non-Shift") {
      return res.status(400).json({
        message: `User non-shift tidak perlu shift`,
      });
    } else if (user.employmentType === "Shift") {
      // jenis user adalah SHIFT maka shift boleh lebih dari 1 shift dengan workshift berbeda di tanggal yang sama
      const existingShift = await ShiftAssignment.findOne({
        where: { userId, workShiftId, date },
      });

      // user shift: ga boleh punya 2 shift di tanggal sama
      if (existingShift) {
        return res.status(400).json({
          message: `User sudah memiliki shift ${workShiftId} pada tanggal ${date}`,
        });
      }
    }

    const response = await ShiftAssignment.create({
      userId,
      workShiftId,
      date,
    });
    res
      .status(201)
      .json({ message: "Berhasil menambahkan shift user", data: response });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Gagal menambahkan shift user", error: error.message });
  }
};

export const updateShift = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, workShiftId, date } = req.body;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }
    const shift = await ShiftAssignment.findByPk(id);
    if (!shift) {
      return res.status(404).json({ message: "Shift tidak ditemukan" });
    }

    if (user.employmentType === "Non-Shift") {
      // user non shift ga perlu buat shift karna cukup pake workshift
      return res.status(400).json({
        message: `User non-shift tidak perlu shift`,
      });
    } else if (user.employmentType === "Shift") {
      const sameWorkShift = await ShiftAssignment.findOne({
        where: {
          userId,
          workShiftId,
          date,
          id: { [Op.ne]: id },
        },
      });
      if (sameWorkShift) {
        return res.status(400).json({
          message: `User sudah memiliki shift ${workShiftId} pada tanggal ${date}`,
        });
      }
    }

    await ShiftAssignment.update(
      {
        userId,
        workShiftId,
        date,
      },
      { where: { id: id } }
    );
    const updateShift = await ShiftAssignment.findOne({
      where: { id: id },
      include: [
        {
          model: User,
          attributes: ["firstName", "middleName", "lastName", "nip"],
        },
        {
          model: WorkShift,
          attributes: ["name", "startTime", "endTime"],
        },
      ],
    });
    res.status(200).json({
      message: `Shift dengan userId ${userId} berhasil diperbarui`,
      data: updateShift,
    });
  } catch (error) {
    res.status(400).json({
      message: "Gagal memperbarui shift",
    });
  }
};

export const deleteShift = async (req, res) => {
  const { id } = req.params;
  const shift = await ShiftAssignment.findByPk(id);
  if (!shift) return res.status(404).json({ message: "Shift tidak ditemukan" });
  await shift.destroy();
  res.json({ message: "Shift berhasil dihapus" });
};

export const getExchangeOptions = async (req, res) => {
  try {
    const { shiftId } = req.query;

    const selectedShift = await ShiftAssignment.findByPk(shiftId, {
      include: [
        {
          model: User,
          attributes: ["id", "firstName", "lastName", "status"],
          include: [
            {
              model: Position,
              attributes: ["id", "name"],
            },
          ],
        },
        { model: WorkShift, attributes: ["id", "name"] },
      ],
    });

    if (!selectedShift) {
      return res.status(404).json({ message: "Shift tidak ditemukan" });
    }

    // Tentukan rentang 7 hari ke depan dari tanggal shift terpilih
    const startDate = selectedShift.date;
    const endDate = new Date(selectedShift.date);
    endDate.setDate(endDate.getDate() + 14); // +14 hari

    // // Cari shift user lain di tanggal yang sama
    // const availableShifts = await ShiftAssignment.findAll({
    //   where: {
    //     date: selectedShift.date,
    //     userId: { [Op.ne]: selectedShift.userId },
    //   },
    //   include: [
    //     {
    //       model: User,
    //       attributes: ["id", "firstName", "middleName", "lastName", "status"],
    //       where: { status: "Aktif" },
    //     },
    //     {
    //       model: WorkShift,
    //       attributes: ["id", "name", "startTime", "endTime"],
    //     },
    //   ],
    // });

    // Cari shift user lain di tanggal yang berbeda dalam 1 minggu ke depan
    // const availableShifts = await ShiftAssignment.findAll({
    //   where: {
    //     date: {
    //       [Op.between]: [startDate, endDate], // rentang 7 hari
    //     },
    //     userId: { [Op.ne]: selectedShift.userId }, // bukan user yg sama
    //   },
    //   include: [
    //     {
    //       model: User,
    //       attributes: ["id", "firstName", "middleName", "lastName", "status"],
    //       include: [
    //         {
    //           model: Position,
    //           attributes: ["id", "name"],
    //           include: [
    //             {
    //               model: Division,
    //               attributes: ["id", "name"],
    //               include: [{ model: Department, attributes: ["id", "name"] }],
    //             },
    //           ],
    //         },
    //       ],
    //       where: { status: "Aktif" }, // hanya user aktif
    //     },
    //     {
    //       model: WorkShift,
    //       attributes: ["id", "name", "startTime", "endTime"],
    //     },
    //   ],
    // });

    // Dapatkan nama posisi user shift yang dipilih
    const selectedPositionId = selectedShift.user.position.id;

    const availableShifts = await ShiftAssignment.findAll({
      where: {
        date: { [Op.between]: [startDate, endDate] },
        userId: { [Op.ne]: selectedShift.userId }, // bukan user yg sama
      },
      include: [
        {
          model: User,
          attributes: ["id", "firstName", "middleName", "lastName", "status"],
          where: { status: "Aktif" }, // hanya user aktif
          include: [
            {
              model: Position,
              attributes: ["id", "name"],
              where: { id: selectedPositionId }, // posisi sama dengan user shift yg dipilih
              include: [
                {
                  model: Division,
                  attributes: ["name"],
                  include: [{ model: Department, attributes: ["name"] }],
                },
              ],
            },
          ],
        },
        {
          model: WorkShift,
          attributes: ["id", "name", "startTime", "endTime"],
        },
      ],
    });

    return res.status(200).json({
      message: "Berhasil menampilkan opsi tukar shift",
      data: availableShifts,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mendapatkan opsi tukar shift" });
  }
};

// export const importShifts = async (req, res) => {
//   try {
//     const { shifts } = req.body; // array shift

//     if (!shifts || !Array.isArray(shifts)) {
//       return res.status(400).json({ message: "Data tidak valid" });
//     }

//     const results = [];

//     for (const item of shifts) {
//       const { userId, workShiftId, date } = item;

//       const user = await User.findByPk(userId);
//       if (!user) {
//         results.push({
//           ...item,
//           status: "Gagal",
//           reason: "User tidak ditemukan",
//         });
//         continue;
//       }

//       if (user.employmentType === "Non-Shift") {
//         results.push({
//           ...item,
//           status: "Gagal",
//           reason: "User non-shift tidak perlu shift",
//         });
//         continue;
//       }

//       const existingShift = await ShiftAssignment.findOne({
//         where: { userId, date },
//       });
//       if (existingShift) {
//         results.push({ ...item, status: "Gagal", reason: "Shift bentrok" });
//         continue;
//       }

//       const createdShift = await ShiftAssignment.create({
//         userId,
//         workShiftId,
//         date,
//       });
//       results.push({ ...item, status: "Berhasil", shiftId: createdShift.id });
//     }

//     res.status(200).json({ message: "Import selesai", data: results });
//   } catch (error) {
//     console.error(error);
//     res
//       .status(500)
//       .json({ message: "Gagal import shift", error: error.message });
//   }
// };

import * as XLSX from "xlsx";
export const importShifts = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "File tidak ditemukan" });
    }

    let shifts = [];

    // ==============================
    // 1. PARSE CSV
    // ==============================
    if (req.file.mimetype === "text/csv") {
      const text = req.file.buffer.toString("utf8");
      const rows = text.split("\n");

      const header = rows[0].replace(/\r/g, "").split(",");

      for (let i = 1; i < rows.length; i++) {
        if (!rows[i].trim()) continue;

        const cols = rows[i].replace(/\r/g, "").split(",");

        shifts.push({
          userId: cols[0],
          workShiftId: cols[1],
          date: cols[2],
        });
      }
    }

    // ==============================
    // 2. PARSE EXCEL (XLSX)
    // ==============================
    if (
      req.file.mimetype ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      req.file.mimetype === "application/vnd.ms-excel"
    ) {
      const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet);

      shifts = json.map((row) => ({
        userId: row.userId,
        workShiftId: row.workShiftId,
        date: row.date,
      }));
    }

    // Kalau shifts kosong:
    if (!shifts.length) {
      return res.status(400).json({ message: "Format file tidak valid" });
    }

    // ==============================
    // 3. PROSES IMPORT SHIFT
    // ==============================
    const results = [];

    for (const item of shifts) {
      const { userId, workShiftId, date } = item;

      const user = await User.findByPk(userId);
      if (!user) {
        results.push({
          ...item,
          status: "Gagal",
          reason: "User tidak ditemukan",
        });
        continue;
      }

      // Nama otomatis (handle middleName kosong)
      const fullName =
        [user.firstName, user.middleName].filter(Boolean).join(" ") || "-";

      if (user.employmentType === "Non-Shift") {
        results.push({
          ...item,
          fullName,
          status: "Gagal",
          reason: "User non-shift tidak perlu shift",
        });
        continue;
      }

      const existingShift = await ShiftAssignment.findOne({
        where: { userId, date },
      });
      if (existingShift) {
        results.push({
          ...item,
          fullName,
          status: "Gagal",
          reason: "Shift bentrok",
        });
        continue;
      }

      const createdShift = await ShiftAssignment.create({
        userId,
        workShiftId,
        date,
      });

      results.push({
        ...item,
        fullName,
        status: "Berhasil",
        shiftId: createdShift.id,
      });
    }

    res.status(200).json({
      message: "Import selesai",
      data: results,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal import shift",
      error: error.message,
    });
  }
};
