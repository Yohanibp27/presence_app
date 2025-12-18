import LeaveRequest from "../models/LeaveRequestModel.js";
import User from "../models/UserModel.js";
import Position from "../models/PositionModel.js";
import Division from "../models/DivisionModel.js";
import Department from "../models/DepartmentModel.js";
import Leavetype from "../models/LeaveTypeModel.js";
import LeaveSubtype from "../models/LeaveSubtypeModel.js";
import { Op } from "sequelize";

/**
 * =========================
 * USER - AJUKAN PENGAJUAN
 * =========================
 */
export const createLeaveRequest = async (req, res) => {
  try {
    const { leaveTypeId, leaveSubtypeId, startDate, endDate, note } = req.body;

    const user = await User.findByPk(req.user.id, {
      include: {
        model: Position,
        include: {
          model: Division,
          include: {
            model: Department,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }
    const positionId = user.position?.id;

    if (!positionId) {
      return res.status(400).json({
        message: "Posisi user tidak ditemukan",
      });
    }

    const leave = await LeaveRequest.create({
      userId: user.id,
      positionId,
      leaveTypeId,
      leaveSubtypeId,
      startDate,
      endDate,
      note,
      status: "pending_manager",
    });

    res.status(201).json({
      message: "Pengajuan berhasil dibuat",
      data: leave,
    });
  } catch (error) {
    res.status(500).json({
      message: "Gagal membuat pengajuan",
      error: error.message,
    });
  }
};

/**
 * =========================
 * LIST PENGAJUAN
 * =========================
 * user     -> lihat pengajuan sendiri
 * manager  -> lihat pengajuan departemen
 * sdm      -> lihat semua
 */
export const getLeaveRequests = async (req, res) => {
  try {
    let whereClause = {};

    if (req.user.role === "user") {
      whereClause.userId = req.user.id;
    }

    if (req.user.role === "manager") {
      whereClause.positionId = req.user.positionId;
    }

    const data = await LeaveRequest.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          attributes: ["id", "firstName", "middleName", "lastName", "nip"],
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
        { model: Leavetype, attributes: ["id", "name"] },
        { model: LeaveSubtype, attributes: ["id", "name"] },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json({
      message: "Berhasil menampilkan data pengajuan",
      data,
    });
  } catch (error) {
    res.status(500).json({
      message: "Gagal mengambil data pengajuan",
      error: error.message,
    });
  }
};

/**
 * =========================
 * DETAIL PENGAJUAN
 * =========================
 */
export const getLeaveRequestById = async (req, res) => {
  try {
    const data = await LeaveRequest.findByPk(req.params.id, {
      include: [
        {
          model: User,
          attributes: ["id", "firstName", "middleName", "lastName", "nip"],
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
        { model: Leavetype, attributes: ["id", "name"] },
        { model: LeaveSubtype, attributes: ["id", "name"] },
      ],
    });

    if (!data) {
      return res.status(404).json({ message: "Pengajuan tidak ditemukan" });
    }

    res.json({ data });
  } catch (error) {
    res.status(500).json({
      message: "Gagal mengambil detail pengajuan",
      error: error.message,
    });
  }
};

/**
 * =========================
 * MANAGER APPROVAL
 * =========================
 */
export const approveByManager = async (req, res) => {
  try {
    const leave = await LeaveRequest.findByPk(req.params.id);

    if (!leave) {
      return res.status(404).json({ message: "Pengajuan tidak ditemukan" });
    }

    if (leave.status !== "pending_manager") {
      return res.status(400).json({
        message: "Pengajuan sudah diproses",
      });
    }

    await leave.update({ status: "approved_manager" });

    res.json({ message: "Pengajuan disetujui manager" });
  } catch (error) {
    res.status(500).json({
      message: "Gagal menyetujui pengajuan",
      error: error.message,
    });
  }
};

export const rejectByManager = async (req, res) => {
  try {
    const leave = await LeaveRequest.findByPk(req.params.id);

    if (!leave) {
      return res.status(404).json({ message: "Pengajuan tidak ditemukan" });
    }

    await leave.update({ status: "rejected_manager" });

    res.json({ message: "Pengajuan ditolak manager" });
  } catch (error) {
    res.status(500).json({
      message: "Gagal menolak pengajuan",
      error: error.message,
    });
  }
};

/**
 * =========================
 * SDM APPROVAL (FINAL)
 * =========================
 * - Jika manager reject → SDM auto reject
 * - Jika manager tidak respon → SDM bisa approve langsung
 */
export const approveBySDM = async (req, res) => {
  try {
    const leave = await LeaveRequest.findByPk(req.params.id);

    if (!leave) {
      return res.status(404).json({ message: "Pengajuan tidak ditemukan" });
    }

    if (leave.status === "rejected_manager") {
      return res.status(400).json({
        message: "Pengajuan sudah ditolak manager",
      });
    }

    await leave.update({ status: "approved_sdm" });

    res.json({ message: "Pengajuan disetujui SDM" });
  } catch (error) {
    res.status(500).json({
      message: "Gagal menyetujui pengajuan SDM",
      error: error.message,
    });
  }
};

export const rejectBySDM = async (req, res) => {
  try {
    const leave = await LeaveRequest.findByPk(req.params.id);

    if (!leave) {
      return res.status(404).json({ message: "Pengajuan tidak ditemukan" });
    }

    await leave.update({ status: "rejected_sdm" });

    res.json({ message: "Pengajuan ditolak SDM" });
  } catch (error) {
    res.status(500).json({
      message: "Gagal menolak pengajuan SDM",
      error: error.message,
    });
  }
};
