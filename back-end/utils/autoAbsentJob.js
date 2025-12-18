// Setiap 10 menit, sistem otomatis memeriksa semua user yang belum melakukan presensi dan menandainya sebagai “Tidak Hadir”
import cron from "node-cron";
import Attendances from "../models/AttendanceModel.js";
import Users from "../models/UserModel.js";
import WorkShift from "../models/WorkShiftModel.js";
import ShiftAssignment from "../models/ShiftAssignmentModel.js";
import UserActivity from "../models/UserActivityModel.js";

export const autoAbsentJob = () => {
  cron.schedule("*/10 * * * *", async () => {
    console.log("⏰ Menjalankan auto-check presensi...");
    const now = new Date();
    const today = now.toISOString().split("T")[0];

    try {
      const users = await Users.findAll({
        where: { status: "Aktif" },
        include: [{ model: WorkShift, as: "workShift" }],
      });

      await Promise.all(
        users.map(async (user) => {
          try {
            const dayOfWeek = now.getDay();

            if (user.status === "Cuti") {
              console.log(`🏖️ User ${user.id} cuti, dilewati.`);
              return;
            }

            // ===== SKIP NON-AKTIF SHIFT HARI LIBUR =====
            if (user.employmentType !== "Shift") {
              if (dayOfWeek === 0 || dayOfWeek === 6) {
                console.log(`📅 ${user.id} non-shift libur, presensi dilewati`);
                return;
              }
            }

            // ===== CEK USER SHIFT: ADA SHIFT ASSIGNMENT HARI INI? =====
            if (user.employmentType === "Shift") {
              const shiftAssignment = await ShiftAssignment.findOne({
                where: { userId: user.id, date: today },
                include: [{ model: WorkShift, as: "workShift" }],
              });

              if (!shiftAssignment) {
                console.log(
                  `📌 User ${user.id} tidak punya shift hari ini, dilewati.`
                );
                return;
              }

              // replace workShift user to shift assignment shift
              user.workShift = shiftAssignment.workShift;
            }

            // ===== CEK JIKA SUDAH ADA PRESENSI =====
            const existing = await Attendances.findOne({
              where: { userId: user.id, date: today },
            });

            // simpan existing attendance untuk pengecekan tidak check-out
            const attendanceToday = existing;

            const [sh, sm] = user.workShift.startTime.split(":").map(Number);
            const [eh, em] = user.workShift.endTime.split(":").map(Number);

            const shiftStart = new Date();
            shiftStart.setHours(sh, sm, 0, 0);

            const shiftEnd = new Date();
            shiftEnd.setHours(eh, em, 0, 0);

            if (shiftEnd <= shiftStart)
              shiftEnd.setDate(shiftEnd.getDate() + 1);

            const diffMinutes = (now - shiftEnd) / 60000;

            // Shift malam 23:00 - 07:00
            const isNightShift = user.workShift.startTime === "23:00";
            if (isNightShift) {
              const afterMorningCutoff =
                now.getHours() > 7 ||
                (now.getHours() === 7 && now.getMinutes() >= 10);

              if (!afterMorningCutoff) {
                console.log(
                  `🌙 Shift malam user ${user.id} masih berlangsung (23:00 - 07:00).`
                );
                return;
              }
            }

            // ===== CREATE "TIDAK HADIR" + ACTIVITY (TIDAK CHECK IN) =====
            if (!existing && diffMinutes >= 10) {
              await Attendances.create({
                userId: user.id,
                date: today,
                attendanceStatus: "Tidak Hadir",
                notes: "Tidak melakukan presensi selama jam kerja",
              });

              console.log(`🚫 User ${user.id} otomatis ditandai Tidak Hadir.`);

              await UserActivity.create({
                userId: user.id,
                type: "checkin_missed",
                referenceId: null,
                description: `Anda tidak melakukan check-in pada tanggal ${today}`,
                isRead: false,
              });
            }

            // CEK TIDAK MELAKUKAN CHECK OUT
            if (
              attendanceToday &&
              attendanceToday.checkInTime &&
              !attendanceToday.checkOutTime
            ) {
              const nowMinutes = now.getHours() * 60 + now.getMinutes();
              const endMinutes = eh * 60 + em;

              const shiftOverMidnight =
                user.workShift.startTime > user.workShift.endTime;

              let isLateForCheckout = false;

              if (shiftOverMidnight) {
                // Shift malam → maksimal check-out jam 07:10
                if (
                  now.getHours() > 7 ||
                  (now.getHours() === 7 && now.getMinutes() >= 10)
                ) {
                  isLateForCheckout = true;
                }
              } else {
                // Shift normal → 30 menit setelah jam selesai
                if (nowMinutes >= endMinutes + 30) {
                  isLateForCheckout = true;
                }
              }

              if (isLateForCheckout) {
                await attendanceToday.update({
                  attendanceStatus: "Tidak Hadir",
                  notes: "Tidak melakukan check-out hingga jam kerja berakhir",
                });

                await UserActivity.create({
                  userId: user.id,
                  type: "checkout_missed",
                  referenceId: attendanceToday.id,
                  description: `Anda tidak melakukan check-out pada tanggal ${today}`,
                  isRead: false,
                });

                console.log(`⚠️ User ${user.id} ditandai tidak check-out.`);
              }
            }

            // ===== END USER PROCESS =====
          } catch (errUser) {
            console.error(
              `❌ Gagal memproses user ${user.id}:`,
              errUser.message
            );
          }
        })
      );

      console.log("✅ Auto-check presensi selesai.");
    } catch (error) {
      console.error("Gagal menjalankan auto-check presensi:", error.message);
    }
  });
};

// LAMA AGAK BARU
// export const autoAbsentJob = () => {
//   cron.schedule("*/10 * * * *", async () => {
//     console.log("⏰ Menjalankan auto-check presensi...");
//     const now = new Date();
//     const today = now.toISOString().split("T")[0];

//     try {
//       const users = await Users.findAll({
//         where: { status: "Aktif" },
//         include: [{ model: WorkShift, as: "workShift" }],
//       });

//       await Promise.all(
//         users.map(async (user) => {
//           try {
//             const dayOfWeek = now.getDay();

//             if (user.status === "Cuti") {
//               console.log(`🏖️ User ${user.id} cuti, dilewati.`);
//               return;
//             }

//             // ===== SKIP NON-AKTIF SHIFT HARI LIBUR =====
//             if (user.employmentType !== "Shift") {
//               if (dayOfWeek === 0 || dayOfWeek === 6) {
//                 console.log(`📅 ${user.id} non-shift libur, presensi dilewati`);
//                 return;
//               }
//             }

//             // ===== CEK USER SHIFT: ADA SHIFT ASSIGNMENT HARI INI? =====
//             if (user.employmentType === "Shift") {
//               const shiftAssignment = await ShiftAssignment.findOne({
//                 where: { userId: user.id, date: today },
//                 include: [{ model: WorkShift, as: "workShift" }],
//               });

//               if (!shiftAssignment) {
//                 console.log(
//                   `📌 User ${user.id} tidak punya shift hari ini, dilewati.`
//                 );
//                 return;
//               }

//               // replace workShift user to shift assignment shift
//               user.workShift = shiftAssignment.workShift;
//             }

//             // ===== CEK JIKA SUDAH ADA PRESENSI =====
//             const existing = await Attendances.findOne({
//               where: { userId: user.id, date: today },
//             });

//             if (existing) return;

//             // ===== CEK WAKTU SHIFT =====
//             const [sh, sm] = user.workShift.startTime.split(":").map(Number);
//             const [eh, em] = user.workShift.endTime.split(":").map(Number);

//             const shiftStart = new Date();
//             shiftStart.setHours(sh, sm, 0, 0);

//             const shiftEnd = new Date();
//             shiftEnd.setHours(eh, em, 0, 0);

//             if (shiftEnd <= shiftStart)
//               shiftEnd.setDate(shiftEnd.getDate() + 1);

//             const diffMinutes = (now - shiftEnd) / 60000;

//             // Shift malam 23:00 - 07:00
//             const isNightShift = user.workShift.startTime === "23:00";
//             if (isNightShift) {
//               const afterMorningCutoff =
//                 now.getHours() > 7 ||
//                 (now.getHours() === 7 && now.getMinutes() >= 10);

//               if (!afterMorningCutoff) {
//                 console.log(
//                   `🌙 Shift malam user ${user.id} masih berlangsung (23:00 - 07:00).`
//                 );
//                 return;
//               }
//             }

//             if (diffMinutes >= 10) {
//               //   await Attendances.create({
//               //     userId: user.id,
//               //     date: today,
//               //     attendanceStatus: "Tidak Hadir",
//               //     notes: "Tidak melakukan presensi selama jam kerja",
//               //   });
//               //   console.log(`🚫 User ${user.id} otomatis ditandai Tidak Hadir.`);

//               // Cek lagi apakah sudah ada attendance untuk hari ini
//               const checkExisting = await Attendances.findOne({
//                 where: { userId: user.id, date: today },
//               });
//               if (!checkExisting) {
//                 await Attendances.create({
//                   userId: user.id,
//                   date: today,
//                   attendanceStatus: "Tidak Hadir",
//                   notes: "Tidak melakukan presensi selama jam kerja",
//                 });
//                 console.log(
//                   `🚫 User ${user.id} otomatis ditandai Tidak Hadir.`
//                 );
//               } else {
//                 console.log(
//                   `ℹ️ Attendance sudah ada untuk user ${user.id}, skip.`
//                 );
//               }
//             }
//           } catch (errUser) {
//             console.error(
//               `❌ Gagal memproses user ${user.id}:`,
//               errUser.message
//             );
//           }
//         })
//       );

//       console.log("✅ Auto-check presensi selesai.");
//     } catch (error) {
//       console.error("Gagal menjalankan auto-check presensi:", error.message);
//     }
//   });
// };

// LAMA BANGET
// import cron from "node-cron";
// import Attendances from "../models/AttendanceModel.js";
// import Users from "../models/UserModel.js";
// import WorkShift from "../models/WorkShiftModel.js";
// import ShiftAssignment from "../models/ShiftAssignmentModel.js";

// export const autoAbsentJob = () => {
//   cron.schedule("*/10 * * * *", async () => {
//     console.log("⏰ Menjalankan auto-check presensi...");
//     const now = new Date();
//     const today = now.toISOString().split("T")[0];

//     try {
//       const users = await Users.findAll({
//         where: { status: "Aktif" },
//         include: [{ model: WorkShift, as: "workShift" }],
//       });

//       // Gunakan Promise.all biar semua user diproses paralel
//       //   await Promise.all(
//       //     users.map(async (user) => {
//       //       try {
//       //         if (!user.workShift) {
//       //           console.log(`⚠️ User ${user.id} tidak punya shift, dilewati.`);
//       //           return;
//       //         }

//       //         // Cek apakah sudah ada presensi
//       //         const existing = await Attendances.findOne({
//       //           where: { userId: user.id, date: today },
//       //         });
//       //         // Lewatkan user yang sudah ada record-nya
//       //         if (existing) return;

//       //         // const [endHour, endMinute] = user.workShift.endTime
//       //         //   .split(":")
//       //         //   .map(Number);
//       //         // const shiftEnd = new Date();
//       //         // shiftEnd.setHours(endHour, endMinute, 0, 0);

//       //         // // Hitung selisih waktu (dalam menit)
//       //         // const diffMinutes = (now - shiftEnd) / 60000;

//       //         // // Jika waktu sekarang lebih dari 10 menit setelah shift berakhir
//       //         // if (diffMinutes >= 10) {
//       //         //   await Attendances.create({
//       //         //     userId: user.id,
//       //         //     date: today,
//       //         //     checkIn: null,
//       //         //     checkInLocation: null,
//       //         //     checkOut: null,
//       //         //     checkOutLocation: null,
//       //         //     attendanceStatus: "Tidak Hadir",
//       //         //     notes: "Tidak melakukan presensi selama jam kerja",
//       //         //   });
//       //         //   console.log(`🚫 User ${user.id} otomatis ditandai Tidak Hadir.`);
//       //         // }

//       //         // VALIDASI USER SHIFT DAN NON SHIFT
//       //         // === Hitung waktu shift ===
//       //         const [sh, sm] = user.workShift.startTime.split(":").map(Number);
//       //         const [eh, em] = user.workShift.endTime.split(":").map(Number);

//       //         const shiftStart = new Date();
//       //         shiftStart.setHours(sh, sm, 0, 0);

//       //         const shiftEnd = new Date();
//       //         shiftEnd.setHours(eh, em, 0, 0);

//       //         // Jika shift melewati tengah malam (contoh 23:00–07:00)
//       //         if (shiftEnd <= shiftStart) {
//       //           shiftEnd.setDate(shiftEnd.getDate() + 1);
//       //         }

//       //         const diffMinutes = (now - shiftEnd) / 60000;

//       //         // ✅ Kasus shift malam
//       //         // Kalau sekarang masih dalam rentang shift malam (antara 23:00–07:00 besok)
//       //         // jangan tandai tidak hadir dulu
//       //         if (user.workShift.startTime === "23:00") {
//       //           // Boleh tandai tidak hadir hanya setelah jam 07:10 besok
//       //           const afterMorningCutoff =
//       //             now.getHours() >= 7 && now.getMinutes() >= 10;

//       //           if (!afterMorningCutoff && now < shiftEnd) {
//       //             console.log(
//       //               `🌙 Shift malam user ${user.id} masih berlangsung, dilewati.`
//       //             );
//       //             return;
//       //           }
//       //         }

//       //         if (diffMinutes >= 10) {
//       //           await Attendances.create({
//       //             userId: user.id,
//       //             date: today,
//       //             checkIn: null,
//       //             checkInLocation: null,
//       //             checkOut: null,
//       //             checkOutLocation: null,
//       //             attendanceStatus: "Tidak Hadir",
//       //             notes: "Tidak melakukan presensi selama jam kerja",
//       //           });
//       //           console.log(`🚫 User ${user.id} otomatis ditandai Tidak Hadir.`);
//       //         }
//       //       } catch (errUser) {
//       //         console.error(
//       //           `❌ Gagal memproses presensi user ${user.id}:`,
//       //           errUser.message
//       //         );
//       //       }
//       //     })
//       //   );

//       await Promise.all(
//         users.map(async (user) => {
//           try {
//             const dayOfWeek = now.getDay();

//             if (user.status === "Cuti") {
//               console.log(`🏖️ User ${user.id} cuti, dilewati.`);
//               return;
//             }

//             // ===== SKIP NON-AKTIF SHIFT HARI LIBUR =====
//             if (user.employmentType !== "Shift") {
//               if (dayOfWeek === 0 || dayOfWeek === 6) {
//                 console.log(`📅 ${user.id} non-shift libur, presensi dilewati`);
//                 return;
//               }
//             }

//             // ===== CEK USER SHIFT: ADA SHIFT ASSIGNMENT HARI INI? =====
//             if (user.employmentType === "Shift") {
//               const shiftAssignment = await ShiftAssignment.findOne({
//                 where: { userId: user.id, date: today },
//                 include: [{ model: WorkShift, as: "workShift" }],
//               });

//               if (!shiftAssignment) {
//                 console.log(
//                   `📌 User ${user.id} tidak punya shift hari ini, dilewati.`
//                 );
//                 return;
//               }

//               // replace workShift user to shift assignment shift
//               user.workShift = shiftAssignment.workShift;
//             }

//             // ===== CEK JIKA SUDAH ADA PRESENSI =====
//             const existing = await Attendances.findOne({
//               where: { userId: user.id, date: today },
//             });

//             if (existing) return;

//             // ===== CEK WAKTU SHIFT =====
//             const [sh, sm] = user.workShift.startTime.split(":").map(Number);
//             const [eh, em] = user.workShift.endTime.split(":").map(Number);

//             const shiftStart = new Date();
//             shiftStart.setHours(sh, sm, 0, 0);

//             const shiftEnd = new Date();
//             shiftEnd.setHours(eh, em, 0, 0);

//             if (shiftEnd <= shiftStart)
//               shiftEnd.setDate(shiftEnd.getDate() + 1);

//             const diffMinutes = (now - shiftEnd) / 60000;

//             // ===== SHIFT MALAM =====
//             // if (user.workShift.startTime === "23:00") {
//             //   const afterMorningCutoff =
//             //     now.getHours() >= 7 && now.getMinutes() >= 10;

//             //   if (!afterMorningCutoff && now < shiftEnd) {
//             //     console.log(
//             //       `🌙 Shift malam user ${user.id} masih berlangsung.`
//             //     );
//             //     return;
//             //   }
//             // }

//             // Shift malam 23:00 - 07:00
//             const isNightShift = user.workShift.startTime === "23:00";
//             if (isNightShift) {
//               const afterMorningCutoff =
//                 now.getHours() > 7 ||
//                 (now.getHours() === 7 && now.getMinutes() >= 10);

//               if (!afterMorningCutoff) {
//                 console.log(
//                   `🌙 Shift malam user ${user.id} masih berlangsung (23:00 - 07:00).`
//                 );
//                 return;
//               }
//             }

//             if (diffMinutes >= 10) {
//               await Attendances.create({
//                 userId: user.id,
//                 date: today,
//                 attendanceStatus: "Tidak Hadir",
//                 notes: "Tidak melakukan presensi selama jam kerja",
//               });
//               console.log(`🚫 User ${user.id} otomatis ditandai Tidak Hadir.`);
//             }
//           } catch (errUser) {
//             console.error(
//               `❌ Gagal memproses user ${user.id}:`,
//               errUser.message
//             );
//           }
//         })
//       );

//       console.log("✅ Auto-check presensi selesai.");
//     } catch (error) {
//       console.error("Gagal menjalankan auto-check presensi:", error.message);
//     }
//   });
// };
