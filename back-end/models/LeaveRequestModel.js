// LANJUT TA
import { Sequelize } from "sequelize";
import db from "../config/Database.js";
import User from "./UserModel.js";
import Leavetype from "./LeaveTypeModel.js";
import LeaveSubtype from "./LeaveSubtypeModel.js";

const { DataTypes } = Sequelize;

// user mengajukan cuti/izin/dinas luar, kemudian manager akan menerima notifikasi pengajuan dari user, jika manager tidak menyetujui pengajuan tersebut maka pada verifikasi sdm akan sama tidak menyutujui. jika manager tidak ada respon baik menyetujui/tidak menyetujui maka yang memiliki hak untuk persetujuan pengajuan ada di sdm langsung dan langsung diverifikasi

// tabel pengajuan yang diajukan user
const LeaveRequest = db.define(
  "leaverequests",
  {
    // name: {
    //   type: DataTypes.STRING,
    //   allowNull: false,
    // },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    positionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "positions",
        key: "id",
      },
    },
    leaveTypeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "leavetypes",
        key: "id",
      },
    },
    leaveSubtypeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "leavesubtypes",
        key: "id",
      },
    },
    startDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    endDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    note: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM(
        "pending_manager",
        "approved_manager",
        "rejected_manager",
        "approved_sdm",
        "rejected_sdm"
      ),
      defaultValue: "pending_manager",
    },
  },
  {
    freezeTableName: true,
  }
);

User.hasMany(LeaveRequest, { foreignKey: "userId" }); // satu user bisa punya banyak pengajuan
LeaveRequest.belongsTo(User, { foreignKey: "userId" }); // satu pengajuan hanya milik satu user

Leavetype.hasMany(LeaveRequest, { foreignKey: "leaveTypeId" }); // satu jenis pengajuan bisa punya banyak pengajuan
LeaveRequest.belongsTo(Leavetype, { foreignKey: "leaveTypeId" }); // satu pengajuan hanya milik satu jenis pengajuan

LeaveSubtype.hasMany(LeaveRequest, { foreignKey: "leaveSubtypeId" }); // satu sub jenis pengajuan bisa punya banyak pengajuan
LeaveRequest.belongsTo(LeaveSubtype, { foreignKey: "leaveSubtypeId" }); // satu pengajuan hanya milik satu sub jenis pengajuan

Leavetype.hasMany(LeaveSubtype, { foreignKey: "leaveTypeId" }); // satu jenis pengajuan memiliki banyak sub tipe pengajuan
LeaveSubtype.belongsTo(Leavetype, { foreignKey: "leaveTypeId" });

export default LeaveRequest;
