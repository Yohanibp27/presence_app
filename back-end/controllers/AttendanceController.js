import { Op } from "sequelize";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

import Attendances from "../models/AttendanceModel.js";
import Users from "../models/UserModel.js";
import Position from "../models/PositionModel.js";
import Department from "../models/DepartmentModel.js";
import Division from "../models/DivisionModel.js";
import Role from "../models/RoleModel.js";
import WorkShift from "../models/WorkShiftModel.js";
import Profession from "../models/ProfessionModel.js";
import ShiftAssignment from "../models/ShiftAssignmentModel.js";
import UserActivity from "../models/UserActivityModel.js";

dayjs.extend(utc);
dayjs.extend(timezone);

export const getAttendances = async (req, res) => {
  try {
    let response;
    if (["Admin", "Supervisor", "Manager", "Super Admin"].includes(req.role)) {
      response = await Attendances.findAll({
        attributes: [
          "id",
          "date",
          "checkIn",
          "checkOut",
          "checkInLocation",
          "checkOutLocation",
          "attendanceStatus",
          "notes",
        ],
        include: [
          {
            model: Users,
            attributes: ["id", "firstName", "middleName", "nip", "email"],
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
                model: WorkShift,
                attributes: ["id", "name", "startTime", "endTime"],
              },
              {
                model: Role,
              },
            ],
          },
          //   {
          //     model: AttendanceLog,
          //     attributes: ["checkType", "checkTime"],
          //   },
        ],
        order: [["date", "ASC"]],
      });
    } else {
      // hanya menampilkan data absensi user yang sedang login
      response = await Attendances.findAll({
        attributes: [
          "id",
          "date",
          "checkIn",
          "checkOut",
          "checkInLocation",
          "checkOutLocation",
          "attendanceStatus",
          "notes",
        ],
        where: {
          userId: req.userId,
        },
      });
    }
    res
      .status(200)
      .json({ message: "Berhasil menampilkan data absensi", data: response });
  } catch (e) {
    console.log(e);
    res
      .status(500)
      .json({ message: "Gagal mengambil data absensi", error: e.message });
  }
};

export const getAttendanceById = async (req, res) => {
  try {
    const attend = await Attendances.findOne({
      where: {
        id: req.params.id,
      },
      include: [
        {
          model: Users,
          attributes: [
            "id",
            "firstName",
            "middleName",
            "lastName",
            "nip",
            "email",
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
              model: WorkShift,
              attributes: ["id", "name", "startTime", "endTime"],
            },
            {
              model: Role,
              attributes: ["id", "name"],
            },
          ],
        },
      ],
    });

    if (!attend)
      return res.status(404).json({ message: "Data absensi tidak ditemukan" });

    if (
      req.role === "Admin" ||
      req.role === "Super Admin" ||
      req.role === "Supervisor" ||
      req.role === "Manager" ||
      attend.userId === req.userId
    ) {
      res.status(200).json({
        message: "Berhasil menampilkan data absensi by id",
        data: attend,
      });
    } else {
      res.status(403).json({
        message: "Forbidden",
      });
    }
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};

// baru
export const getAttendancesByUserId = async (req, res) => {
  try {
    const { id } = req.params;
    const attendances = await Attendances.findAll({ where: { userId: id } });
    res.status(200).json(attendances);
  } catch (error) {
    res.status(500).json({ message: "Error fetching attendances" });
  }
};

// STATUS AKUN USER BUKAN AKTIF
// - Jika status akun user NON-AKTIF maka tidak record hanya tampil status "Akun Anda tidak aktif. Hubungi tim TI untuk mengaktifkan kembali",
// - Jika status akun user CUTI maka tidak record hanya tampil status "Anda sedang dalam masa cuti"

// STATUS AKUN USER AKTIF:
// 1. AKUN USER NON-SHIFT
// - Jika scan masuk terlalu awal misal sebelum jam 07:00 pagi (ada sesi 1 jam sesbelum jam kerja dimulai pukul 06.00 pagi udah bisa scan) → ga record presensi, ditolak status "Presensi terlalu awal. Belum boleh presensi!", harusnya button scan disable jadi ga bakal bisa scan terlalu awal (1 jam sebelum sesi kerja dimulai)
// - Jika scan masuk antara waktu pukul 6.00 - 07:15 → recod presensi status “Presensi hadir”
// - Jika scan masuk antara pukul 07:16 - 15:59 → record presensi status “Terlambat”
// - Jika scan masuk setelah pukul 15:00 → record presensi dari auto job, tetapi status tetap ditolak “Jam kerja telah berakhir. Status otomatis: Tidak Hadir (akan diperbarui oleh sistem harian)”
// - Jika presensi masuk berhasil atau sudah ada, ketika scan pulang terlalu awal hingga sebelum jam pulang berakhir pada jam 15.00 → ga record presensi, status ditolak "Belum waktunya presensi pulang!"
// - Jika presensi masuk berhasil atau sudah ada, ketika scan pulang setelah jam pulang berakhir pukul 15.00 hingga sebelum jam hari berikutnya → record presensi status "Presensi pulang berhasil"
// - Jika presensi masuk & keluar sudah ada maka status "Terima kasih sudah melakukan presensi hari ini!"
// - Jika user tidak melakukan presensi masuk & pulang hingga waktu sesi berakhir maka auto job record presensi status "Jam kerja telah berakhir. Status otomatis: Tidak Hadir (akan diperbarui oleh sistem harian)", harusnya button scan disable jadi ga mungkin bisa scan
// - Jika hari tersebut, hari libur yaitu hari sabtu & minggu maka ditolak, status "Hari ini libur". harusnya button disable jadi ga mungkin bisa scan

// 2. USER SHIFT
// - Jika scan masuk terlalu awal misal 1 jam sebelum jam kerja atau sesi dimulai → ga record presensi, ditolak status "Presensi terlalu awal. Belum boleh presensi!", harusnya button scan disable jadi ga bakal bisa scan terlalu awal (1 jam sebelum sesi kerja dimulai)
// - Jika scan masuk antara waktu jam kerja atau sesi dimulai - 15 menit setelah jam kerja/sesi dimulai → recod presensi status “Presensi hadir”
// - Jika scan masuk antara lebih 15 menit dari jam kerja/sesi dimulai - 1 menit jam kerja/sesi akan berakhir → record presensi status “Terlambat”
// - Jika scan masuk setelah jam kerja/sesi berakhir → record presensi dari auto job, tetapi status tetap ditolak “Jam kerja telah berakhir. Status otomatis: Tidak Hadir (akan diperbarui oleh sistem harian)”
// - Jika presensi masuk berhasil atau sudah ada, ketika scan pulang terlalu awal → ga record presensi, status ditolak "Belum waktunya presensi pulang!"
// - Jika presensi masuk berhasil atau sudah ada, scan pulang ketika jam kerja/sesi sudah berakhir → record presensi status "Presensi pulang berhasil"
// - Jika presensi masuk & keluar sudah ada maka status "Terima kasih sudah melakukan presensi hari ini!"
// - Jika user tidak melakukan presensi masuk & pulang hingga waktu sesi berakhir maka auto job record presensi status "Jam kerja telah berakhir. Status otomatis: Tidak Hadir (akan diperbarui oleh sistem harian)", harusnya button scan disable jadi ga mungkin bisa scan
// - Jika hari tersebut, hari libur yaitu tidak ada shift maka ditolak, status "Hari ini libur". harusnya button disable jadi ga mungkin bisa scan

// Mulai Presensi →
// ├─ Ambil data user (termasuk shiftAssigments, workShift, , employmentType, status akun)
// ├─ Validasi status akun user
// │   ├─ Jika NON-AKTIF → Tampil "Akun Anda tidak aktif. Hubungi tim TI untuk mengaktifkan kembali" (tidak record presensi, hentikan)
// │   └─ Jika CUTI → Tampil "Anda sedang dalam masa cuti" (tidak record presensi, button disable, hentikan)
// ├─ Jika status AKTIF → Lanjut ke cek employmentType
// │   ├─ Jika employmentType == 'non-shift'
// │   │   ├─ Cek hari libur (Sabtu/Minggu)?
// │   │   │   ├─ Ya → Tampil "Hari ini libur" (button disable, tidak record, hentikan)
// │   │   │   └─ Tidak → Lanjut
// │   │   ├─ Cek sudah ada presensi hari ini?
// │   │   │   ├─ Belum ada → Proses Check-In (jam kerja tetap: mulai 06:00, berakhir 15:00)
// │   │   │   │   ├─ Validasi waktu scan masuk
// │   │   │   │   │   ├─ Sebelum 06:00 (terlalu awal, 1 jam sebelum) → Tampil "Presensi terlalu awal. Belum boleh presensi!" (button disable, tidak record)
// │   │   │   │   │   ├─ 06:00 - 07:15 → Simpan status "Presensi hadir" (waktu, lokasi)
// │   │   │   │   │   ├─ 07:16 - 15:59 → Simpan status "Terlambat" (waktu, lokasi)
// │   │   │   │   │   └─ Setelah 15:00 → Auto-job simpan status "Jam kerja telah berakhir. Status otomatis: Tidak Hadir (akan diperbarui oleh sistem harian)" (ditolak, tidak record manual)
// │   │   │   ├─ Sudah ada check-in tapi belum check-out → Proses Check-Out
// │   │   │   │   ├─ Validasi waktu scan pulang
// │   │   │   │   │   ├─ Sebelum 15:00 (terlalu awal) → Tampil "Belum waktunya presensi pulang!" (tidak record)
// │   │   │   │   │   └─ Setelah 15:00 hingga waktu hari itu berakhir (23.59) → Simpan status "Presensi pulang berhasil" (waktu, lokasi)
// │   │   │   └─ Sudah ada check-in & check-out → Tampil "Terima kasih sudah melakukan presensi hari ini!" (tolak, hentikan)
// │   │   └─ Jika tidak ada presensi hingga 15:00 → Auto-job simpan status "Jam kerja telah berakhir. Status otomatis: Tidak Hadir (akan diperbarui oleh sistem harian)" (button disable)
// │   └─ Jika employmentType == 'shift'
// │       ├─ Cek ada shift hari ini? (ambil dari database shiftAssigments dan workShift user)
// │       │   ├─ Tidak ada → Tampil "Hari ini libur" (button disable, tidak record, hentikan)
// │       │   └─ Ada → Ambil jam shift (jadwal shiftnya ada 3, yaitu sesi pagi: mulai 06:00, berakhir 15:00; sesi siang: mulai 14.00, berakhir: 23.00; sesi malam: mulai 22.00, berakhir 07.00 hari berikutnya)
// │       ├─ Cek sudah ada presensi hari ini?
// │       │   ├─ Belum ada → Proses Check-In (berdasarkan jam shift atau shiftAssigments)
// │       │   │   ├─ Validasi waktu scan masuk
// │       │   │   │   ├─ 1 jam sebelum shift mulai (terlalu awal) → Tampil "Presensi terlalu awal. Belum boleh presensi!" (button disable, tidak record)
// │       │   │   │   ├─ Shift mulai - 15 menit setelah mulai → Simpan status "Presensi hadir" (waktu, lokasi)
// │       │   │   │   ├─ Lebih 15 menit setelah mulai - 1 menit sebelum berakhir → Simpan status "Terlambat" (waktu, lokasi)
// │       │   │   │   └─ Setelah shift berakhir → Auto-job simpan status "Jam kerja telah berakhir. Status otomatis: Tidak Hadir (akan diperbarui oleh sistem harian)" (ditolak, tidak record manual)
// │       │   ├─ Sudah ada check-in tapi belum check-out → Proses Check-Out
// │       │   │   ├─ Validasi waktu scan pulang
// │       │   │   │   ├─ Terlalu awal (sebelum shift berakhir) → Tampil "Belum waktunya presensi pulang!" (tidak record)
// │       │   │   │   └─ Setelah shift berakhir → Simpan status "Presensi pulang berhasil" (waktu, lokasi)
// │       │   └─ Sudah ada check-in & check-out → Tampil "Terima kasih sudah melakukan presensi hari ini!" (tolak, hentikan)
// │       └─ Jika tidak ada presensi hingga shift berakhir → Auto-job simpan status "Jam kerja telah berakhir. Status otomatis: Tidak Hadir (akan diperbarui oleh sistem harian)" (button disable)
// └─ Proses berakhir

// jika user NON-SHIFT -> workshift langsung dari user, shiftassigment = null kemudian catat ke tabel attendance
// jika user SHIFT -> cek apakah ada shiftassigment di tanggal tersebut, ambil workshift dari shiftassigment kemudian isi shiftassigmentId pada presensi supaya terhubungn dengan jadwalnya

// YANG INI JANGAN DIHAPUS!!!!
export const createAttendance = async (req, res) => {
  try {
    const userId = req.user?.id || req.body.userId;
    const { checkInLocation, checkOutLocation } = req.body;

    if (!checkInLocation && !checkOutLocation) {
      return res.status(400).json({ message: "Lokasi presensi wajib diisi!" });
    }

    const user = await Users.findOne({
      where: { id: userId },
      include: [{ model: WorkShift, as: "workShift" }],
    });

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan!" });
    } else if (!user.workShift) {
      return res.status(404).json({ message: "WorkShift tidak ditemukan!" });
    }

    // CEK STATUS AKUN USER
    if (user.status === "Nonaktif") {
      return res.status(403).json({
        message:
          "Akun Anda tidak aktif. Hubungi tim TI untuk mengaktifkan kembali",
      });
    } else if (user.status === "Cuti") {
      return res.status(403).json({
        message: "Anda sedang dalam masa cuti",
      });
    }
    // let now = new Date();
    // let date = now.toISOString().split("T")[0];
    // const dayOfWeek = now.getDay();

    // Waktu sekarang di Jakarta
    const now = dayjs().tz("Asia/Jakarta");
    let date = now.format("YYYY-MM-DD"); // tanggal sesuai WIB
    const dayOfWeek = now.day();
    const timeNow = now.valueOf(); // timestamp

    // VALIDASI USER SHIFT
    let shiftStart;
    let shiftEnd;
    if (user.employmentType === "Shift") {
      const shiftAssignment = await ShiftAssignment.findOne({
        where: { userId, date },
        include: [{ model: WorkShift, as: "workShift" }],
      });

      if (!shiftAssignment || !shiftAssignment.workShift) {
        return res
          .status(404)
          .json({ message: "Tidak ada jadwal shift hari ini" });
      }
      const shift = shiftAssignment.workShift;
      const [sh, sm] = shift.startTime.split(":").map(Number);
      const [eh, em] = shift.endTime.split(":").map(Number);

      //   shiftStart = new Date(now);
      //   shiftStart.setHours(sh, sm, 0, 0);

      //   shiftEnd = new Date(now);
      //   shiftEnd.setHours(eh, em, 0, 0);

      //   //   shift malam
      //   if (shiftEnd < shiftStart) shiftEnd.setDate(shiftEnd.getDate() + 1);

      //   //   Jika sekarang lewat tengah malam tapi masih dalam shift malam, maka tanggal presensi tetap dianggap tanggal MULAI shift (hari sebelumnya)
      //   if (now < shiftEnd && now.getHours() < 7 && sh >= 23) {
      //     const prev = new Date(now);
      //     prev.setDate(prev.getDate() - 1);
      //     date = prev.toISOString().split("T")[0];
      //   }

      shiftStart = dayjs.tz(
        `${date} ${String(sh).padStart(2, "0")}:${String(sm).padStart(
          2,
          "0"
        )}:00`,
        "YYYY-MM-DD HH:mm:ss",
        "Asia/Jakarta"
      );
      shiftEnd = dayjs.tz(
        `${date} ${String(eh).padStart(2, "0")}:${String(em).padStart(
          2,
          "0"
        )}:00`,
        "YYYY-MM-DD HH:mm:ss",
        "Asia/Jakarta"
      );

      // Jika shiftEnd sebelum shiftStart => shift malam, tambahkan 1 hari ke shiftEnd
      if (shiftEnd.isBefore(shiftStart)) {
        shiftEnd = shiftEnd.add(1, "day");
      }

      // Jika sekarang masih sebelum shiftEnd tetapi jam lokal < 7 dan shift mulai malam (sh >= 23),
      // itu berarti kita berada di dini hari dari shift yang dimulai kemarin → anggap tanggal presensi hari sebelumnya
      if (now.isBefore(shiftEnd) && now.hour() < 7 && sh >= 23) {
        const prev = now.subtract(1, "day");
        date = prev.format("YYYY-MM-DD");

        // recompute shiftStart/shiftEnd berdasarkan tanggal shiftStart (hari sebelumnya)
        shiftStart = dayjs.tz(
          `${date} ${String(sh).padStart(2, "0")}:${String(sm).padStart(
            2,
            "0"
          )}:00`,
          "YYYY-MM-DD HH:mm:ss",
          "Asia/Jakarta"
        );
        shiftEnd = dayjs.tz(
          `${date} ${String(eh).padStart(2, "0")}:${String(em).padStart(
            2,
            "0"
          )}:00`,
          "YYYY-MM-DD HH:mm:ss",
          "Asia/Jakarta"
        );
        if (shiftEnd.isBefore(shiftStart)) shiftEnd = shiftEnd.add(1, "day");
      }
    } else {
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        return res.status(200).json({ message: "Hari ini libur" });
      }
      shiftStart = new Date(now);
      shiftStart.setHours(7, 0, 0, 0);

      shiftEnd = new Date(now);
      shiftEnd.setHours(15, 0, 0, 0);
    }

    // const earlyBound = new Date(shiftStart.getTime() - 60 * 60000); // 1H sebelum
    // const toleranceBound = new Date(shiftStart.getTime() + 15 * 60000); // +15m
    const earlyBound = new Date(shiftStart.valueOf() - 60 * 60000);
    const toleranceBound = new Date(shiftStart.valueOf() + 15 * 60000);
    // const timeNow = now.getTime();

    console.log("DEBUG - timeNow (timestamp):", timeNow);
    // console.log("DEBUG - shiftEnd timestamp:", shiftEnd.getTime());
    console.log("DEBUG - shiftEnd timestamp:", shiftEnd.valueOf());
    console.log("DEBUG - earlyBound:", earlyBound.toISOString());
    console.log("DEBUG - toleranceBound:", toleranceBound.toISOString());

    // Cek apakah sudah presensi hari ini
    const existing = await Attendances.findOne({ where: { userId, date } });
    console.log(
      "DEBUG - Existing attendance for date:",
      date,
      existing ? "Found" : "Not found"
    );

    // ========== CASE 1: Sudah presensi masuk ==========
    // if (existing && existing.checkIn && !existing.checkOut) {
    //   //   if (timeNow < shiftEnd.getTime()) {
    //   if (timeNow < shiftEnd.valueOf()) {
    //     return res
    //       .status(400)
    //       .json({ message: "Belum waktunya presensi pulang!" });
    //   }

    //   //   existing.checkOut = now.toTimeString().slice(0, 8);
    //   existing.checkOut = now.format("HH:mm:ss");
    //   existing.checkOutLocation = checkOutLocation || null;
    //   await existing.save();

    //   await UserActivity.create({
    //     userId,
    //     type: "checkout_success",
    //     description: "Presensi pulang berhasil",
    //     createdAt: new Date(`${existing.date} ${existing.checkOut}`),
    //   });

    //   return res.status(200).json({
    //     message: "Presensi pulang berhasil!",
    //     data: existing,
    //   });
    // }

    // //   PAKSA ADA LOKASI PULANG
    if (existing && existing.checkIn && !existing.checkOut) {
      // pastikan shiftEnd adalah timestamp (dayjs.valueOf())
      if (timeNow < shiftEnd.valueOf()) {
        return res
          .status(400)
          .json({ message: "Belum waktunya presensi pulang!" });
      }

      // set waktu checkout
      existing.checkOut = now.format("HH:mm:ss");

      // ===== TOLERANT: terima checkOutLocation, atau fallback ke checkInLocation jika checkOutLocation tidak dikirim =====
      // (berguna ketika client hanya mengirim 'checkInLocation' padahal server menganggap ini checkout)
      const resolvedCheckoutLocation =
        typeof checkOutLocation !== "undefined" &&
        checkOutLocation !== null &&
        String(checkOutLocation).trim() !== ""
          ? checkOutLocation
          : typeof checkInLocation !== "undefined" &&
            checkInLocation !== null &&
            String(checkInLocation).trim() !== ""
          ? checkInLocation
          : existing.checkOutLocation || null;

      existing.checkOutLocation = resolvedCheckoutLocation;

      await existing.save();
      // reload supaya instance punya nilai terbaru (terutama kalau ada hooks/transform di model)
      await existing.reload();

      await UserActivity.create({
        userId,
        type: "checkout_success",
        description: "Presensi pulang berhasil",
        createdAt: new Date(`${existing.date} ${existing.checkOut}`),
      });

      return res.status(200).json({
        message: "Presensi pulang berhasil!",
        data: existing,
      });
    }

    // ========== CASE 2: Sudah presensi masuk & keluar ==========
    // if (existing && existing.checkIn && existing.checkOut) {
    if (existing && existing.checkOut) {
      return res.status(400).json({
        message: "Terima kasih sudah melakukan presensi hari ini!",
      });
    }

    // ========== CASE 3: Belum ada presensi sama sekali ==========
    if (!existing) {
      //   if (timeNow > shiftEnd.getTime()) {
      if (timeNow > shiftEnd.valueOf()) {
        // ⚙️ diproses cron job harian
        const absen = await Attendances.create({
          userId,
          date,
          checkIn: null,
          checkInLocation: null,
          checkOut: null,
          checkOutLocation: null,
          attendanceStatus: "Tidak Hadir",
          notes: "Tidak melakukan presensi selama jam kerja",
        });

        return res.status(200).json({
          message:
            "Jam kerja telah berakhir. Status otomatis: Tidak Hadir (akan diperbarui oleh sistem harian)",
          data: absen,
        });
      }

      // Jika presensi terlalu awal
      if (timeNow < earlyBound.getTime()) {
        return res.status(400).json({
          message: "Presensi terlalu awal. Belum boleh presensi!",
        });
      }

      // Jika presensi dalam jam kerja
      let status = "Hadir";
      if (timeNow > toleranceBound.getTime()) status = "Terlambat";

      const checkInTime = now.format("HH:mm:ss");
      console.log(
        "DEBUG - Creating checkIn for date:",
        date,
        "time:",
        checkInTime
      );

      const attendance = await Attendances.create({
        userId,
        date,
        // checkIn: now.toTimeString().slice(0, 8),
        checkIn: checkInTime,
        checkInLocation: checkInLocation || null,
        checkOut: null,
        checkOutLocation: null,
        attendanceStatus: status,
        notes: "",
      });

      await UserActivity.create({
        userId,
        type: status === "Hadir" ? "checkin_success" : "checkin_late",
        description:
          status === "Hadir"
            ? "Presensi masuk berhasil"
            : "Presensi Anda terlambat",
        // createdAt: new Date(`${date} ${now.toTimeString().slice(0, 8)}`),
        createdAt: new Date(`${date} ${now.format("HH:mm:ss")}`),
      });

      return res.status(201).json({
        message: `Presensi ${status === "Hadir" ? "berhasil" : status}`,
        data: attendance,
      });
    }
    // ========== CASE 4: Sudah ada presensi tapi status "Tidak Hadir" ==========
    if (existing && existing.attendanceStatus === "Tidak Hadir") {
      return res.status(400).json({
        message: "Jam kerja telah berakhir. Status Anda: Tidak Hadir",
      });
    }

    console.log("Server time now:", now.toISOString());
    console.log("timeNow:", timeNow, "shiftEnd:", shiftEnd.getTime());

    console.log("BUG Server time now:", now.toISOString());
    console.log("BUG Local date:", date);
    console.log("BUG timeNow:", timeNow, "shiftEnd:", shiftEnd.getTime());

    // ========== Default fallback ==========
    return res
      .status(400)
      .json({ message: "Terjadi kondisi tidak terduga saat presensi!" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Terjadi kesalahan pada server",
      error: error.message,
    });
  }
};

// metode baru 10 desember 2025
// export const createAttendance = async (req, res) => {
//   try {
//     const userId = req.user?.id || req.body.userId;
//     const { checkInLocation, checkOutLocation } = req.body;

//     if (!checkInLocation && !checkOutLocation) {
//       return res.status(400).json({ message: "Lokasi presensi wajib diisi!" });
//     }

//     const user = await Users.findOne({
//       where: { id: userId },
//       include: [{ model: WorkShift, as: "workShift" }],
//     });

//     if (!user) {
//       return res.status(404).json({ message: "User tidak ditemukan!" });
//     } else if (!user.workShift) {
//       return res.status(404).json({ message: "WorkShift tidak ditemukan!" });
//     }

//     // CEK STATUS AKUN USER
//     if (user.status === "Nonaktif") {
//       return res.status(403).json({
//         message:
//           "Akun Anda tidak aktif. Hubungi tim TI untuk mengaktifkan kembali",
//       });
//     } else if (user.status === "Cuti") {
//       return res.status(403).json({
//         message: "Anda sedang dalam masa cuti",
//       });
//     }

//     // Waktu sekarang (Dayjs di timezone Jakarta)
//     const now = dayjs().tz("Asia/Jakarta");
//     let date = now.format("YYYY-MM-DD"); // gunakan let karena bisa disesuaikan untuk shift malam
//     const dayOfWeek = now.day(); // 0 = Sunday, 6 = Saturday
//     const timeNow = now.valueOf(); // timestamp ms

//     // Variabel untuk shift (kita pakai dayjs untuk keduanya)
//     let shiftStart = null; // dayjs object
//     let shiftEnd = null; // dayjs object

//     if (user.employmentType === "Shift") {
//       // Ambil shift assignment berdasarkan date (yang awalnya sekarang)
//       const shiftAssignment = await ShiftAssignment.findOne({
//         where: { userId, date },
//         include: [{ model: WorkShift, as: "workShift" }],
//       });

//       if (!shiftAssignment || !shiftAssignment.workShift) {
//         return res
//           .status(404)
//           .json({ message: "Tidak ada jadwal shift hari ini" });
//       }

//       const shift = shiftAssignment.workShift;
//       const [sh, sm] = shift.startTime.split(":").map(Number);
//       const [eh, em] = shift.endTime.split(":").map(Number);

//       // Buat shiftStart/shiftEnd dayjs berdasarkan date (tanggal shift mulai)
//       shiftStart = dayjs.tz(
//         `${date} ${String(sh).padStart(2, "0")}:${String(sm).padStart(
//           2,
//           "0"
//         )}:00`,
//         "YYYY-MM-DD HH:mm:ss",
//         "Asia/Jakarta"
//       );
//       shiftEnd = dayjs.tz(
//         `${date} ${String(eh).padStart(2, "0")}:${String(em).padStart(
//           2,
//           "0"
//         )}:00`,
//         "YYYY-MM-DD HH:mm:ss",
//         "Asia/Jakarta"
//       );

//       // Jika shiftEnd sebelum shiftStart => shift malam, tambahkan 1 hari ke shiftEnd
//       if (shiftEnd.isBefore(shiftStart)) {
//         shiftEnd = shiftEnd.add(1, "day");
//       }

//       // Jika sekarang masih sebelum shiftEnd tetapi jam lokal < 7 dan shift mulai malam (sh >= 23),
//       // itu berarti kita berada di dini hari dari shift yang dimulai kemarin → anggap tanggal presensi hari sebelumnya
//       if (now.isBefore(shiftEnd) && now.hour() < 7 && sh >= 23) {
//         const prev = now.subtract(1, "day");
//         date = prev.format("YYYY-MM-DD");

//         // recompute shiftStart/shiftEnd berdasarkan tanggal shiftStart (hari sebelumnya)
//         shiftStart = dayjs.tz(
//           `${date} ${String(sh).padStart(2, "0")}:${String(sm).padStart(
//             2,
//             "0"
//           )}:00`,
//           "YYYY-MM-DD HH:mm:ss",
//           "Asia/Jakarta"
//         );
//         shiftEnd = dayjs.tz(
//           `${date} ${String(eh).padStart(2, "0")}:${String(em).padStart(
//             2,
//             "0"
//           )}:00`,
//           "YYYY-MM-DD HH:mm:ss",
//           "Asia/Jakarta"
//         );
//         if (shiftEnd.isBefore(shiftStart)) shiftEnd = shiftEnd.add(1, "day");
//       }
//     } else {
//       // NON-SHIFT: default 07:00 - 15:00, dan libur Sabtu/Minggu
//       if (dayOfWeek === 0 || dayOfWeek === 6) {
//         return res.status(200).json({ message: "Hari ini libur" });
//       }
//       shiftStart = now
//         .set("hour", 7)
//         .set("minute", 0)
//         .set("second", 0)
//         .millisecond(0);
//       shiftEnd = now
//         .set("hour", 15)
//         .set("minute", 0)
//         .set("second", 0)
//         .millisecond(0);
//       // note: .set returns dayjs clones
//     }

//     // Hitung early/tolerance menggunakan dayjs
//     const earlyBoundMs = shiftStart.subtract(1, "hour").valueOf(); // ms
//     const toleranceBoundMs = shiftStart.add(15, "minute").valueOf(); // ms

//     console.log("DEBUG - timeNow (timestamp):", timeNow);
//     console.log("DEBUG - shiftEnd timestamp:", shiftEnd.valueOf());
//     console.log("DEBUG - earlyBound:", dayjs(earlyBoundMs).toISOString());
//     console.log(
//       "DEBUG - toleranceBound:",
//       dayjs(toleranceBoundMs).toISOString()
//     );
//     console.log("DEBUG - date used for attendance:", date);

//     // Ambil existing attendance (berdasarkan date yang sudah disesuaikan)
//     const existing = await Attendances.findOne({ where: { userId, date } });
//     console.log(
//       "DEBUG - Existing attendance for date:",
//       date,
//       existing ? "Found" : "Not found"
//     );

//     // CASE 1: Sudah check-in tapi belum check-out
//     if (existing && existing.checkIn && !existing.checkOut) {
//       if (timeNow < shiftEnd.valueOf()) {
//         return res
//           .status(400)
//           .json({ message: "Belum waktunya presensi pulang!" });
//       }

//       existing.checkOut = now.format("HH:mm:ss");
//       existing.checkOutLocation = checkOutLocation || null;
//       await existing.save();

//       await UserActivity.create({
//         userId,
//         type: "checkout_success",
//         description: "Presensi pulang berhasil",
//         createdAt: new Date(`${existing.date} ${existing.checkOut}`),
//       });

//       return res.status(200).json({
//         message: "Presensi pulang berhasil!",
//         data: existing,
//       });
//     }

//     // CASE 2: Sudah ada check-out
//     if (existing && existing.checkOut) {
//       return res
//         .status(400)
//         .json({ message: "Terima kasih sudah melakukan presensi hari ini!" });
//     }

//     // CASE 3: Belum ada presensi sama sekali
//     if (!existing) {
//       // kalau sudah lewat shiftEnd -> auto-create "Tidak Hadir"
//       if (timeNow > shiftEnd.valueOf()) {
//         const absen = await Attendances.create({
//           userId,
//           date,
//           checkIn: null,
//           checkInLocation: null,
//           checkOut: null,
//           checkOutLocation: null,
//           attendanceStatus: "Tidak Hadir",
//           notes: "Tidak melakukan presensi selama jam kerja",
//         });

//         return res.status(200).json({
//           message:
//             "Jam kerja telah berakhir. Status otomatis: Tidak Hadir (akan diperbarui oleh sistem harian)",
//           data: absen,
//         });
//       }

//       // terlalu awal
//       if (timeNow < earlyBoundMs) {
//         return res
//           .status(400)
//           .json({ message: "Presensi terlalu awal. Belum boleh presensi!" });
//       }

//       // dalam jam kerja: tentukan status berdasarkan tolerance
//       let status = "Hadir";
//       if (timeNow > toleranceBoundMs) status = "Terlambat";

//       const checkInTime = now.format("HH:mm:ss");
//       console.log(
//         "DEBUG - Creating checkIn for date:",
//         date,
//         "time:",
//         checkInTime
//       );

//       const attendance = await Attendances.create({
//         userId,
//         date,
//         checkIn: checkInTime,
//         checkInLocation: checkInLocation || null,
//         checkOut: null,
//         checkOutLocation: null,
//         attendanceStatus: status,
//         notes: "",
//       });

//       await UserActivity.create({
//         userId,
//         type: status === "Hadir" ? "checkin_success" : "checkin_late",
//         description:
//           status === "Hadir"
//             ? "Presensi masuk berhasil"
//             : "Presensi Anda terlambat",
//         createdAt: new Date(`${date} ${checkInTime}`),
//       });

//       return res.status(201).json({
//         message: `Presensi ${status === "Hadir" ? "berhasil" : status}`,
//         data: attendance,
//       });
//     }

//     // CASE 4: existing.status == "Tidak Hadir"
//     if (existing && existing.attendanceStatus === "Tidak Hadir") {
//       return res.status(400).json({
//         message: "Jam kerja telah berakhir. Status Anda: Tidak Hadir",
//       });
//     }

//     // fallback
//     console.log("Server time now:", now.toISOString());
//     console.log("timeNow:", timeNow, "shiftEnd:", shiftEnd.valueOf());

//     return res
//       .status(400)
//       .json({ message: "Terjadi kondisi tidak terduga saat presensi!" });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       message: "Terjadi kesalahan pada server",
//       error: error.message,
//     });
//   }
// };

// ADA TOKEN KADALUARSA QR CODE
// export const createAttendance = async (req, res) => {
//   try {
//     const userId = req.user?.id || req.body.userId;
//     const { token, checkInLocation, checkOutLocation } = req.body;

//     // VALIDASI: lokasi harus ada
//     if (!checkInLocation && !checkOutLocation) {
//       return res.status(400).json({ message: "Lokasi presensi wajib diisi!" });
//     }

//     // VALIDASI: token QR wajib
//     if (!token) {
//       return res.status(400).json({ message: "Token QR wajib dikirim!" });
//     }

//     // CARI TOKEN DALAM DATABASE
//     const qr = await QrCodeToken.findOne({
//       where: {
//         token,
//         expiresAt: { [Op.gt]: new Date() },
//         isUsed: false,
//       },
//     });

//     if (!qr) {
//       return res.status(400).json({
//         message: "QR Code tidak valid atau sudah kadaluarsa!",
//       });
//     }

//     // AMBIL DATA USER
//     const user = await Users.findOne({
//       where: { id: userId },
//       include: [{ model: WorkShift, as: "workShift" }],
//     });

//     if (!user) {
//       return res.status(404).json({ message: "User tidak ditemukan!" });
//     }

//     // CEK STATUS AKUN
//     if (user.status === "Nonaktif") {
//       return res.status(403).json({ message: "Akun Anda tidak aktif. Hubungi tim TI untuk mengaktifkan kembali" });
//     }
//     if (user.status === "Cuti") {
//       return res.status(403).json({ message: "Anda sedang dalam masa cuti" });
//     }

// // 🔥 Jika sudah sampai sini → token valid
// // tandai token sudah dipakai
// await qr.update({ isUsed: true });

// // === lanjutkan logika shift/non-shift milikmu ===
//  if (!user.workShift) {
//   return res.status(404).json({ message: "WorkShift tidak ditemukan!" });
// }

//     let now = new Date();
//     let date = now.toISOString().split("T")[0];
//     const dayOfWeek = now.getDay();

//     // VALIDASI USER SHIFT
//     let shiftStart, shiftEnd;
//     if (user.employmentType === "Shift") {
//       const shiftAssignments = await ShiftAssignment.findOne({
//         where: { userId, date },
//         include: [{ model: WorkShift, as: "workShift" }],
//       });

//       if (!shiftAssignments || !shiftAssignments.workShift) {
//         return res
//           .status(404)
//           .json({ message: "Tidak ada jadwal shift hari ini" });
//       }

//       const shift = shiftAssignments.workShift;
//       const [sh, sm] = shift.startTime.split(":").map(Number);
//       const [eh, em] = shift.endTime.split(":").map(Number);

//       shiftStart = new Date(now);
//       shiftStart.setHours(sh, sm, 0, 0);

//       shiftEnd = new Date(now);
//       shiftEnd.setHours(eh, em, 0, 0);

//       // shift malam
//       if (shiftEnd < shiftStart) shiftEnd.setDate(shiftEnd.getDate() + 1);

//       // Jika sekarang lewat tengah malam tapi masih dalam shift malam, maka tanggal presensi tetap dianggap tanggal MULAI shift (hari sebelumnya)
//       if (now < shiftEnd && now.getHours() < 7 && sh >= 23) {
//         const prev = new Date(now);
//         prev.setDate(prev.getDate() - 1);
//         date = prev.toISOString().split("T")[0];
//       }
//     } else {
//       if (dayOfWeek === 0 || dayOfWeek === 6) {
//         return res.status(200).json({ message: "Hari ini libur" });
//       }
//       shiftStart = new Date(now);
//       shiftStart.setHours(7, 0, 0, 0);

//       shiftEnd = new Date(now);
//       shiftEnd.setHours(15, 0, 0, 0);
//     }

//     const earlyBound = new Date(shiftStart.getTime() - 60 * 60000); // 1H sebelum
//     const toleranceBound = new Date(shiftStart.getTime() + 15 * 60000); // +15m
//     const timeNow = now.getTime();

//     // Cek apakah sudah presensi hari ini
//     const existing = await Attendances.findOne({ where: { userId, date } });

//     // ========== CASE 1: Sudah presensi masuk ==========
//     if (existing && existing.checkIn && !existing.checkOut) {
//       if (timeNow < shiftEnd.getTime()) {
//         return res
//           .status(400)
//           .json({ message: "Belum waktunya presensi pulang!" });
//       }

//       existing.checkOut = now.toTimeString().slice(0, 8);
//       existing.checkOutLocation = checkOutLocation || null;
//       await existing.save();

//       return res.status(200).json({
//         message: "Presensi pulang berhasil!",
//         data: existing,
//       });
//     }

//     // ========== CASE 2: Sudah presensi masuk & keluar ==========
//     if (existing && existing.checkOut) {
//       return res.status(400).json({
//         message: "Terima kasih sudah melakukan presensi hari ini!",
//       });
//     }

//     // ========== CASE 3: Belum ada presensi sama sekali ==========
//     if (!existing) {
//       if (timeNow > shiftEnd.getTime()) {
//         // ⚙️ diproses cron job harian
//         const absen = await Attendances.create({
//           userId,
//           date,
//           checkIn: null,
//           checkInLocation: null,
//           checkOut: null,
//           checkOutLocation: null,
//           attendanceStatus: "Tidak Hadir",
//           notes: "Tidak melakukan presensi selama jam kerja",
//         });

//         return res.status(200).json({
//           message:
//             "Jam kerja telah berakhir. Status otomatis: Tidak Hadir (akan diperbarui oleh sistem harian)",
//           data: absen,
//         });
//       }

//       // Jika presensi terlalu awal
//       if (timeNow < earlyBound.getTime()) {
//         return res.status(400).json({
//           message: "Presensi terlalu awal. Belum boleh presensi!",
//         });
//       }

//       // Jika presensi dalam jam kerja
//       let status = "Hadir";
//       if (timeNow > toleranceBound.getTime()) status = "Terlambat";

//       const attendance = await Attendances.create({
//         userId,
//         date,
//         checkIn: now.toTimeString().slice(0, 8),
//         checkInLocation: checkInLocation || null,
//         checkOut: null,
//         checkOutLocation: null,
//         attendanceStatus: status,
//         notes: "",
//       });

//       return res.status(201).json({
//         message: `Presensi ${status === "Hadir" ? "berhasil" : status}`,
//         data: attendance,
//       });
//     }
//     // ========== CASE 4: Sudah ada presensi tapi status "Tidak Hadir" ==========
//     if (existing && existing.attendanceStatus === "Tidak Hadir") {
//       return res.status(400).json({
//         message: "Jam kerja telah berakhir. Status Anda: Tidak Hadir",
//       });
//     }

//     // ========== Default fallback ==========
//     return res
//       .status(400)
//       .json({ message: "Terjadi kondisi tidak terduga saat presensi!" });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       message: "Terjadi kesalahan pada server",
//       error: error.message,
//     });
//   }
// };

// export const createAttendance = async (req, res) => {
//   try {
//     const userId = req.user?.id || req.body.userId;
//     const { token, checkInLocation, checkOutLocation } = req.body;

//     // VALIDASI LOKASI
//     if (!checkInLocation && !checkOutLocation) {
//       return res.status(400).json({ message: "Lokasi presensi wajib diisi!" });
//     }

//     // VALIDASI TOKEN QR
//     if (!token) {
//       return res.status(400).json({ message: "Token QR wajib dikirim!" });
//     }

//     // VALIDASI TOKEN DI DATABASE
//     const qr = await QrCodeToken.findOne({
//       where: {
//         token,
//         expiresAt: { [Op.gt]: new Date() },
//         isUsed: false,
//       },
//     });

//     if (!qr) {
//       return res.status(400).json({
//         message: "QR Code tidak valid atau sudah kadaluarsa!",
//       });
//     }

//     // AMBIL DATA USER
//     const user = await Users.findOne({
//       where: { id: userId },
//       include: [{ model: WorkShift, as: "workShift" }],
//     });

//     if (!user) {
//       return res.status(404).json({ message: "User tidak ditemukan!" });
//     }

//     // CEK STATUS AKUN
//     if (user.status === "Nonaktif") {
//       return res.status(403).json({
//         message:
//           "Akun Anda tidak aktif. Hubungi tim TI untuk mengaktifkan kembali",
//       });
//     }

//     if (user.status === "Cuti") {
//       return res.status(403).json({
//         message: "Anda sedang dalam masa cuti",
//       });
//     }

//     // ============================================
//     // =========== LOGIKA SHIFT/NONSHIFT ==========
//     // ============================================

//     let now = new Date();
//     let date = now.toISOString().split("T")[0];
//     const dayOfWeek = now.getDay();

//     let shiftStart, shiftEnd;

//     if (user.employmentType === "Shift") {
//       const shiftAssignments = await ShiftAssignment.findOne({
//         where: { userId, date },
//         include: [{ model: WorkShift, as: "workShift" }],
//       });

//       if (!shiftAssignments || !shiftAssignments.workShift) {
//         return res
//           .status(404)
//           .json({ message: "Tidak ada jadwal shift hari ini" });
//       }

//       const shift = shiftAssignments.workShift;
//       const [sh, sm] = shift.startTime.split(":").map(Number);
//       const [eh, em] = shift.endTime.split(":").map(Number);

//       shiftStart = new Date(now);
//       shiftStart.setHours(sh, sm, 0, 0);

//       shiftEnd = new Date(now);
//       shiftEnd.setHours(eh, em, 0, 0);

//       if (shiftEnd < shiftStart) shiftEnd.setDate(shiftEnd.getDate() + 1);

//       if (now < shiftEnd && now.getHours() < 7 && sh >= 23) {
//         const prev = new Date(now);
//         prev.setDate(prev.getDate() - 1);
//         date = prev.toISOString().split("T")[0];
//       }
//     } else {
//       if (dayOfWeek === 0 || dayOfWeek === 6) {
//         return res.status(200).json({ message: "Hari ini libur" });
//       }

//       shiftStart = new Date(now);
//       shiftStart.setHours(7, 0, 0, 0);

//       shiftEnd = new Date(now);
//       shiftEnd.setHours(15, 0, 0, 0);
//     }

//     const earlyBound = new Date(shiftStart.getTime() - 60 * 60000);
//     const toleranceBound = new Date(shiftStart.getTime() + 15 * 60000);
//     const timeNow = now.getTime();

//     const existing = await Attendances.findOne({ where: { userId, date } });

//     // ============================================
//     // =========== CASE 1: CHECK OUT =============
//     // ============================================

//     if (existing && existing.checkIn && !existing.checkOut) {
//       if (timeNow < shiftEnd.getTime()) {
//         return res
//           .status(400)
//           .json({ message: "Belum waktunya presensi pulang!" });
//       }

//       existing.checkOut = now.toTimeString().slice(0, 8);
//       existing.checkOutLocation = checkOutLocation || null;
//       await existing.save();

//       // TOKEN TIDAK dihapus untuk checkout (opsional)
//       return res.status(200).json({
//         message: "Presensi pulang berhasil!",
//         data: existing,
//       });
//     }

//     // ============================================
//     // ========== CASE 2: SUDAH SELESAI ============
//     // ============================================

//     if (existing && existing.checkOut) {
//       return res.status(400).json({
//         message: "Terima kasih sudah melakukan presensi hari ini!",
//       });
//     }

//     // ============================================
//     // =========== CASE 3: ABSEN MASUK ============
//     // ============================================

//     if (!existing) {
//       if (timeNow > shiftEnd.getTime()) {
//         const absen = await Attendances.create({
//           userId,
//           date,
//           checkIn: null,
//           checkInLocation: null,
//           checkOut: null,
//           checkOutLocation: null,
//           attendanceStatus: "Tidak Hadir",
//           notes: "Tidak melakukan presensi selama jam kerja",
//         });

//         return res.status(200).json({
//           message:
//             "Jam kerja telah berakhir. Status otomatis: Tidak Hadir (akan diperbarui oleh sistem harian)",
//           data: absen,
//         });
//       }

//       if (timeNow < earlyBound.getTime()) {
//         return res.status(400).json({
//           message: "Presensi terlalu awal. Belum boleh presensi!",
//         });
//       }

//       let status = "Hadir";
//       if (timeNow > toleranceBound.getTime()) status = "Terlambat";

//       const attendance = await Attendances.create({
//         userId,
//         date,
//         checkIn: now.toTimeString().slice(0, 8),
//         checkInLocation: checkInLocation || null,
//         checkOut: null,
//         checkOutLocation: null,
//         attendanceStatus: status,
//         notes: "",
//       });

//       // 🟢 Token ditandai used SETELAH presensi berhasil
//       await qr.update({ isUsed: true });

//       return res.status(201).json({
//         message: `Presensi ${status === "Hadir" ? "berhasil" : status}`,
//         data: attendance,
//       });
//     }

//     // ============================================
//     // =========== CASE 4: TIDAK HADIR ============
//     // ============================================

//     if (existing && existing.attendanceStatus === "Tidak Hadir") {
//       return res.status(400).json({
//         message: "Jam kerja telah berakhir. Status Anda: Tidak Hadir",
//       });
//     }

//     return res
//       .status(400)
//       .json({ message: "Terjadi kondisi tidak terduga saat presensi!" });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       message: "Terjadi kesalahan pada server",
//       error: error.message,
//     });
//   }
// };

export const updateAttendance = async (req, res) => {
  const { id } = req.params;
  const {
    date,
    checkIn,
    checkOut,
    checkInLocation,
    checkOutLocation,
    attendanceStatus,
    notes,
  } = req.body;

  // Hanya admin, super admin, atau supervisor yang bisa update
  if (
    req.role !== "Admin" &&
    req.role !== "Super Admin" &&
    req.role !== "Supervisor" &&
    req.role !== "Manager"
  ) {
    return res.status(403).json({
      message: "Forbidden",
    });
  }

  try {
    const attendance = await Attendances.findOne({ where: { id: id } });
    if (!attendance) {
      return res.status(404).json({ message: "Data absensi tidak ditemukan" });
    }

    await Attendances.update(
      {
        date,
        checkIn,
        checkOut,
        checkInLocation,
        checkOutLocation,
        attendanceStatus,
        notes,
      },
      { where: { id: id } }
    );

    const updatedAttendance = await Attendances.findOne({
      where: { id: id },
      include: [
        {
          model: Users,
          attributes: ["middleName", "nip", "positionId", "email", "roleId"],
        },
      ],
    });

    res.status(200).json({
      message: "Berhasil mengubah data absensi",
      data: updatedAttendance,
    });
  } catch (e) {
    console.error(e);
    res
      .status(500)
      .json({ message: "Gagal mengubah data absensi", error: e.message });
  }
};

export const deleteAttendance = async (req, res) => {
  const { id } = req.params;

  // Hanya admin, super admin, atau supervisor yang bisa menghapus
  if (
    req.role !== "Admin" &&
    req.role !== "Super Admin" &&
    req.role !== "Supervisor" &&
    req.role !== "Manager"
  ) {
    return res.status(403).json({
      message: "Forbidden",
    });
  }

  try {
    const attendance = await Attendances.findOne({ where: { id: id } });
    if (!attendance) {
      return res.status(404).json({ message: "Data absensi tidak ditemukan" });
    }

    await Attendances.destroy({ where: { id: id } });
    res.status(200).json({ message: "Berhasil menghapus data absensi" });
  } catch (e) {
    console.error(e);
    res
      .status(500)
      .json({ message: "Gagal menghapus data absensi", error: e.message });
  }
};

export const getAttendanceByNipOrName = async (req, res) => {
  const { q } = req.query;
  if (!q)
    return res.status(400).json({ message: "Query pencarian diperlukan" });

  const query = q.trim();

  try {
    const attendance = await Attendances.findAll({
      include: [
        {
          model: Users,
          required: true,
          attributes: ["nip", "firstName", "middleName", "lastName"],
          where: {
            [Op.or]: [
              { nip: { [Op.like]: `%${query}%` } },
              { firstName: { [Op.like]: `%${query}%` } },
              { middleName: { [Op.like]: `%${query}%` } },
              { lastName: { [Op.like]: `%${query}%` } },
            ],
          },
        },
      ],
      order: [["date", "ASC"]],
    });

    if (!attendance.length) {
      return res.status(404).json({ message: "Data absensi tidak ditemukan" });
    }

    res.status(200).json({
      message: "Berhasil menampilkan data absensi",
      data: attendance,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menampilkan data absensi",
      error: error.message,
    });
  }
};

// ... (import yang sudah ada)
// export const scanAttendance = async (req, res) => {
//   try {
//     const { userId } = req.query; // Ambil dari query param

//     if (!userId) {
//       return res.status(400).json({ message: "userId diperlukan!" });
//     }

//     // Validasi user (opsional, tapi disarankan)
//     const user = await Users.findOne({ where: { id: userId } });
//     if (!user) {
//       return res.status(404).json({ message: "User tidak ditemukan!" });
//     }

//     // Panggil createAttendance dengan body kosong (atau simulasikan)
//     // Karena ini GET, kita tidak punya req.body lokasi. Gunakan null atau default.
//     const mockReq = {
//       user: req.user, // Jika ada auth
//       body: { userId, checkInLocation: null, checkOutLocation: null }, // Lokasi null karena tidak ada device
//     };
//     const mockRes = {
//       status: (code) => ({
//         json: (data) => res.status(code).json(data),
//       }),
//     };

//     // Panggil createAttendance
//     await createAttendance(mockReq, mockRes);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Kesalahan server", error: error.message });
//   }
// };
