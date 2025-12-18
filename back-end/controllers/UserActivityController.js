import Activity from "../models/UserActivityModel.js";
import User from "../models/UserModel.js";

export const getAllActivities = async (req, res) => {
  try {
    const activities = await Activity.findAll({
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({
      message: "Berhasil menampilkan semua aktivitas",
      data: activities,
    });
  } catch (e) {
    console.error(e);
    res
      .status(500)
      .json({ message: "Gagal menampilkan semua aktivitas", error: e.message });
  }
};

export const getMyActivities = async (req, res) => {
  try {
    const userId = req.user.id;

    const activities = await Activity.findAll({
      where: { userId },
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({
      message: "Berhasil menampilkan aktivitas user",
      data: activities,
    });
  } catch (e) {
    console.error(e);
    res
      .status(500)
      .json({ message: "Gagal menampilkan aktivitas user", error: e.message });
  }
};

export const getActivityById = async (req, res) => {
  try {
    const { id } = req.params;

    const activity = await Activity.findByPk(id);

    if (!activity) {
      return res.status(404).json({ message: "Aktivitas tidak ditemukan" });
    }

    res.status(200).json({
      message: `Berhasil menampilkan aktivitas berdasarkan id ${id}`,
      data: activity,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      message: `Gagal menampilkan aktivitas berdasarkan id {$id}`,
      error: e.message,
    });
  }
};

export const createActivity = async (req, res) => {
  try {
    const { userId, type, referenceId, description } = req.body;

    const activity = await Activity.create({
      userId,
      type,
      referenceId,
      description,
      isRead: false,
    });

    res
      .status(201)
      .json({ message: "Berhasil membuat aktivitas user", data: activity });
  } catch (e) {
    console.error(e);
    res
      .status(500)
      .json({ message: "Gagal membuat aktivitas user", error: e.message });
  }
};

export const markActivityAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const activity = await Activity.findByPk(id);
    if (!activity) {
      return res.status(404).json({ message: "Aktivitas tidak ditemukan" });
    }

    activity.isRead = true;
    await activity.save();

    res
      .status(200)
      .json({ message: "Berhasil membaca aktivitas user", data: activity });
  } catch (e) {
    console.error(e);
    res
      .status(500)
      .json({ message: "Gagal membaca aktivitas user", error: e.message });
  }
};

export const deleteActivity = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Activity.destroy({ where: { id } });
    if (!deleted) {
      return res.status(404).json({ message: "Aktivitas tidak ditemukan" });
    }

    res.status(200).json({ message: "Berhasil menghapus aktivitas user" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error", error: e.message });
  }
};

export const getFilteredActivities = async (req, res) => {
  try {
    const userId = req.user.id;

    // Ambil data user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    const roleId = user.roleId;

    // Ambil semua aktivitas miliknya
    let activities = await Activity.findAll({
      where: { userId },
      order: [["createdAt", "DESC"]],
    });

    // ==============================
    // ROLE FILTER
    // ==============================

    const restrictedTypes = [
      "shift_submission",
      "shift_approved",
      "shift_rejected",
    ];

    // Jika admin / supervisor / manager → sembunyikan aktivitas shift
    if ([1, 2, 3].includes(roleId)) {
      activities = activities.filter((a) => !restrictedTypes.includes(a.type));
    }

    return res.status(200).json({
      message: "Berhasil menampilkan aktivitas user (filtered)",
      data: activities,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({
      message: "Gagal menampilkan aktivitas user",
      error: e.message,
    });
  }
};
