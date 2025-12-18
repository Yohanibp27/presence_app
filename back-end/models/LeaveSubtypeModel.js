// lanjut ta
import { Sequelize } from "sequelize";
import db from "../config/Database.js";
import Leavetype from "./LeaveTypeModel.js";

const { DataTypes } = Sequelize;

// sub dari jenis pengajuan
// semua daftar: izin, cuti, dinas luar
const LeaveSubtype = db.define(
  "leavesubtypes",
  {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    leaveTypeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "leavetypes",
        key: "id",
      },
      //   onUpdate: "CASCADE",
      //   onDelete: "RESTRICT",
    },
    // Perlu bukti atau tidak (perlu buat yang izin sakit)
    requireEvidence: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    // Boleh izin di hari yang sama atau tidak
    allowSameDay: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    // Batas jam pengajuan hari yang sama, batas izin sakit/pribadi jam 10 pagi
    // Batas waktu maksimal pengajuan izin di hari yang sama
    // Disimpan dalam format jam 24 (WIB)
    // Contoh: 10 = 10.00 WIB
    cutoffHour: {
      type: DataTypes.INTEGER,
      defaultValue: 10,
    },
  },
  {
    freezeTableName: true,
  }
);

Leavetype.hasMany(LeaveSubtype, {
  foreignKey: "leaveTypeId",
  onUpdate: "CASCADE",
  onDelete: "RESTRICT",
}); // satu jenis pengajuan bisa punya banyak sub

LeaveSubtype.belongsTo(Leavetype, { foreignKey: "leaveTypeId" }); // satu sub hanya milik satu jenis pengajuan

export default LeaveSubtype;

// Atribut requireEvidence, allowSameDay, dan cutoffHour digunakan untuk merepresentasikan kebijakan pengajuan izin yang berbeda pada setiap jenis izin, sehingga aturan sistem dapat dikelola secara dinamis tanpa perubahan kode aplikasi.
