import ShiftExchange from "../models/ShiftExchangeModel.js";
import Users from "../models/UserModel.js";
import Positions from "../models/PositionModel.js";
import Professions from "../models/ProfessionModel.js";
import ShiftAssignment from "../models/ShiftAssignmentModel.js";
import WorkShift from "../models/WorkShiftModel.js";
import { Op } from "sequelize";
import Divisions from "../models/DivisionModel.js";
import Departments from "../models/DepartmentModel.js";
import db from "../config/Database.js";
import UserActivity from "../models/UserActivityModel.js";

export const requestShiftExchange = async (req, res) => {
  try {
    const { requesterShiftId, partnerShiftId, partnerId, reason } = req.body;
    const requesterId = req.user.id;

    const requesterShift = await ShiftAssignment.findOne({
      where: { id: requesterShiftId },
      include: [{ model: WorkShift }],
    });

    if (!requesterShift) {
      return res
        .status(404)
        .json({ message: "Shift requester tidak ditemukan" });
    }

    // 🔥 VALIDASI PARTNER SHIFT WAJIB
    const partnerShift = await ShiftAssignment.findOne({
      where: { id: partnerShiftId, userId: partnerId },
      include: [{ model: WorkShift }],
    });

    if (!partnerShift) {
      return res.status(404).json({
        message: "Shift partner tidak valid atau tidak ditemukan",
      });
    }

    const expiry = new Date(requesterShift.date);
    expiry.setDate(expiry.getDate() - 1);
    expiry.setHours(18, 0, 0, 0);

    const exchange = await ShiftExchange.create({
      requesterId,
      partnerId,
      requesterShiftId,
      partnerShiftId,
      status: "Pending",
      reason,
      expiryDate: expiry,
    });

    await UserActivity.create({
      userId: requesterId,
      type: "shift_submission",
      description: `Mengajukan permintaan pertukaran shift`,
    });

    res.status(201).json({
      message: "Permintaan pertukaran berhasil dibuat",
      data: exchange,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Gagal membuat permintaan pertukaran", error });
  }
};

export const approveShiftExchange = async (req, res) => {
  const t = await db.transaction();
  try {
    const { id } = req.params;
    const approvedBy = req.user.id;

    // 1️⃣ Ambil data pertukaran
    const exchange = await ShiftExchange.findByPk(id, {
      transaction: t,
    });
    if (!exchange) {
      await t.rollback();
      return res
        .status(404)
        .json({ message: "Data pertukaran tidak ditemukan" });
    }

    if (exchange.status !== "Pending") {
      await t.rollback();
      return res.status(400).json({
        message: "Pertukaran sudah diproses sebelumnya",
      });
    }

    const requesterShift = await ShiftAssignment.findByPk(
      exchange.requesterShiftId,
      { transaction: t }
    );
    const partnerShift = await ShiftAssignment.findByPk(
      exchange.partnerShiftId,
      { transaction: t }
    );

    if (!requesterShift || !partnerShift) {
      await t.rollback();
      return res.status(404).json({
        message: "Shift assignment tidak ditemukan",
      });
    }

    // 3️⃣ Tukar userId antar shift
    const tempUserId = requesterShift.userId;
    requesterShift.userId = partnerShift.userId;
    partnerShift.userId = tempUserId;

    await requesterShift.save({ transaction: t });
    await partnerShift.save({ transaction: t });

    // 4️⃣ Update status pertukaran
    exchange.status = "Disetujui";
    exchange.approvedBy = approvedBy;
    await exchange.save({ transaction: t });

    await t.commit();

    // aktivitas untuk admin yang menyetujui
    await UserActivity.create({
      userId: approvedBy,
      //   type: "Approve tukar shift",
      //   description: `Menyetujui pertukaran shift ID ${exchange.id}`,
      type: "shift_approved",
      description: `Menyetujui pertukaran shift ID ${exchange.id}`,
    });

    // aktivitas untuk requester (notifikasi aktivitas)
    await UserActivity.create({
      userId: exchange.requesterId,
      //   type: "Shift Exchange Approved",
      //   description: `Pengajuan pertukaran shift kamu telah disetujui.`,
      type: "shift_approved",
      description: `Pengajuan pertukaran shift telah disetujui`,
    });

    res.status(200).json({
      message: "Pertukaran shift berhasil disetujui dan shift telah ditukar.",
      data: exchange,
    });
  } catch (error) {
    console.error(error);
    await t.rollback();
    res.status(500).json({
      message: "Gagal memproses persetujuan pertukaran shift",
      error: error.message,
    });
  }
};

export const rejectShiftExchange = async (req, res) => {
  try {
    const { id } = req.params;
    const rejectedBy = req.user.id;

    // Ambil data pertukaran
    const exchange = await ShiftExchange.findByPk(id);
    if (!exchange) {
      return res.status(404).json({
        message: "Data pertukaran tidak ditemukan",
      });
    }

    if (exchange.status !== "Pending") {
      return res.status(400).json({
        message: "Pertukaran sudah diproses sebelumnya",
      });
    }

    // Update status
    exchange.status = "Ditolak";
    exchange.approvedBy = rejectedBy;
    await exchange.save();

    // Tambah aktivitas untuk admin
    await UserActivity.create({
      userId: rejectedBy,
      type: "shift_rejected",
      description: `Menolak pertukaran shift ID ${exchange.id}`,
    });

    // Aktivitas untuk requester
    await UserActivity.create({
      userId: exchange.requesterId,
      type: "shift_rejected",
      description: `Pengajuan pertukaran shift kamu telah ditolak.`,
    });

    res.status(200).json({
      message: "Pengajuan pertukaran shift ditolak.",
      data: exchange,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menolak pertukaran shift",
      error: error.message,
    });
  }
};

// tampil semua permintaan shift exchange oleh user yang login
export const getUserShiftExchanges = async (req, res) => {
  try {
    const userId = req.user.id; // user yang login

    const whereCondition =
      req.user.role === "Admin"
        ? {} // tampilkan semua
        : { [Op.or]: [{ requesterId: userId }, { partnerId: userId }] };

    const exchanges = await ShiftExchange.findAll({
      //   where: {
      //     // tampilkan yang dia request atau yang ditujukan ke dia
      //     // [Op.or]: [{ requesterId: userId }, { partnerId: userId }],
      //     where: whereCondition,
      //   },
      where: whereCondition,
      include: [
        {
          model: Users,
          as: "requester",
          attributes: ["id", "firstName", "middleName", "lastName"],
          include: [
            {
              model: Positions,
              attributes: ["id", "name"],
              include: [
                {
                  model: Divisions,
                  attributes: ["id", "name"],
                  include: [{ model: Departments, attributes: ["id", "name"] }],
                },
              ],
            },
            {
              model: Professions,
              attributes: ["id", "name"],
            },
          ],
        },
        {
          model: Users,
          as: "partner",
          attributes: ["id", "firstName", "middleName", "lastName"],
          include: [
            {
              model: Positions,
              attributes: ["id", "name"],
              include: [
                {
                  model: Divisions,
                  attributes: ["id", "name"],
                  include: [{ model: Departments, attributes: ["id", "name"] }],
                },
              ],
            },
            {
              model: Professions,
              attributes: ["id", "name"],
            },
          ],
        },
        {
          model: ShiftAssignment,
          as: "requesterShift",
          attributes: ["id", "userId", "workShiftId", "date"],
          include: [
            {
              model: WorkShift,
              as: "shiftDetail",
              attributes: ["name", "startTime", "endTime"],
            },
          ],
        },
        {
          model: ShiftAssignment,
          as: "partnerShift",
          attributes: ["id", "userId", "workShiftId", "date"],
          include: [
            {
              model: WorkShift,
              as: "shiftDetail",
              attributes: ["name", "startTime", "endTime"],
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({ data: exchanges });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal memuat pertukaran shift", error });
  }
};

export const getAllShiftExchanges = async (req, res) => {
  try {
    const exchanges = await ShiftExchange.findAll({
      include: [
        {
          model: Users,
          as: "requester",
          attributes: ["id", "firstName", "middleName", "lastName"],
          include: [
            {
              model: Positions,
              attributes: ["id", "name"],
              include: [
                {
                  model: Divisions,
                  attributes: ["id", "name"],
                  include: [{ model: Departments, attributes: ["id", "name"] }],
                },
              ],
            },
            { model: Professions, attributes: ["id", "name"] },
          ],
        },
        {
          model: Users,
          as: "partner",
          attributes: ["id", "firstName", "middleName", "lastName"],
          include: [
            {
              model: Positions,
              attributes: ["id", "name"],
              include: [
                {
                  model: Divisions,
                  attributes: ["id", "name"],
                  include: [{ model: Departments, attributes: ["id", "name"] }],
                },
              ],
            },
            { model: Professions, attributes: ["id", "name"] },
          ],
        },
        {
          model: ShiftAssignment,
          as: "requesterShift",
          attributes: ["id", "userId", "workShiftId", "date"],
          include: [
            {
              model: WorkShift,
              as: "shiftDetail",
              attributes: ["name", "startTime", "endTime"],
            },
          ],
        },
        {
          model: ShiftAssignment,
          as: "partnerShift",
          attributes: ["id", "userId", "workShiftId", "date"],
          include: [
            {
              model: WorkShift,
              as: "shiftDetail",
              attributes: ["name", "startTime", "endTime"],
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({ data: exchanges });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Gagal memuat semua pertukaran shift", error });
  }
};

// oleh admin/supervisor
export const createShiftExchange = async (req, res) => {
  try {
    const { requesterShiftId, partnerShiftId, partnerId, reason } = req.body;
    const requesterId = req.body.requesterId;
    const requesterShift = await ShiftAssignment.findOne({
      where: { id: requesterShiftId },
      include: [{ model: WorkShift }],
    });

    if (!requesterShift) {
      return res
        .status(404)
        .json({ message: "Shift requester tidak ditemukan" });
    }

    const expiry = new Date(requesterShift.date);
    expiry.setDate(expiry.getDate() - 1);
    expiry.setHours(18, 0, 0, 0);
    const exchange = await ShiftExchange.create({
      requesterId,
      partnerId,
      requesterShiftId,
      partnerShiftId,
      status: "Dipending",
      reason,
      expiryDate: expiry,
    });

    // Tukar userId antar shift
    const partnerShift = await ShiftAssignment.findByPk(partnerShiftId);
    if (!partnerShift) {
      return res.status(404).json({ message: "Shift partner tidak ditemukan" });
    }

    const tempUserId = requesterShift.userId;
    requesterShift.userId = partnerShift.userId;
    partnerShift.userId = tempUserId;
    await requesterShift.save();
    await partnerShift.save();

    await UserActivity.create({
      userId: req.user.id,
      type: "shift_submission",
      description: `Membuat pertukaran shift atas nama user ID ${requesterId}`,
    });

    res.status(201).json({
      message: "Pertukaran shift berhasil dibuat dan dipending",
      data: exchange,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal membuat pertukaran shift", error });
  }
};

// oleh karyawan yang mengajukan
export const cancelShiftExchange = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const exchange = await ShiftExchange.findByPk(id);

    if (!exchange) {
      return res.status(404).json({
        message: "Data pertukaran tidak ditemukan",
      });
    }

    // Hanya requester yang boleh cancel
    if (exchange.requesterId !== userId) {
      return res.status(403).json({
        message: "Kamu tidak memiliki akses untuk membatalkan pengajuan ini",
      });
    }

    // Hanya bisa cancel saat pending
    if (exchange.status !== "Pending") {
      return res.status(400).json({
        message: "Pengajuan tidak dapat dibatalkan karena sudah diproses",
      });
    }

    // Update status
    exchange.status = "Dibatalkan";
    await exchange.save();

    // Log aktivitas requester
    await UserActivity.create({
      userId,
      type: "shift_cancelled",
      description: `Membatalkan pengajuan pertukaran shift ID ${exchange.id}`,
    });

    res.status(200).json({
      message: "Pengajuan pertukaran shift berhasil dibatalkan.",
      data: exchange,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal membatalkan pengajuan pertukaran shift",
      error: error.message,
    });
  }
};

// hanya admin
export const deleteShiftExchange = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.id;

    // Cek role admin
    if (req.user.role !== "Admin") {
      return res.status(403).json({
        message: "Hanya admin yang dapat menghapus data pertukaran shift",
      });
    }

    const exchange = await ShiftExchange.findByPk(id);

    if (!exchange) {
      return res.status(404).json({
        message: "Data pertukaran shift tidak ditemukan",
      });
    }

    // Tidak boleh hapus data pending
    if (exchange.status === "Pending") {
      return res.status(400).json({
        message: "Tidak dapat menghapus pengajuan yang masih pending",
      });
    }

    await exchange.destroy();

    // Aktivitas admin
    await UserActivity.create({
      userId: adminId,
      type: "shift_deleted",
      description: `Menghapus data pertukaran shift ID ${id}`,
    });

    res.status(200).json({
      message: "Data pertukaran shift berhasil dihapus.",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menghapus data pertukaran shift",
      error: error.message,
    });
  }
};
