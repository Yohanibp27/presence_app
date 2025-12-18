// import { Sequelize } from "sequelize";
// import db from "../config/Database.js";
// import Attendance from "../models/AttendanceModel.js";

// const { DataTypes } = Sequelize;

// const AttendanceLog = db.define(
//   "attendanceLogs",
//   {
//     checkType: {
//       type: DataTypes.ENUM("IN", "OUT", "KEDUANYA"),
//       allowNull: false,
//     },
//     checkTime: {
//       type: DataTypes.DATE,
//       allowNull: false,
//     },
//     attendanceId: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: "attendances",
//         key: "id",
//       },
//     },
//   },
//   {
//     freezeTableName: true,
//     timestamps: true, // supaya ada createdAt dan updatedAt
//     indexes: [
//       {
//         fields: ["attendanceId"], // mempercepat query
//       },
//     ],
//   }
// );

// AttendanceLog.belongsTo(Attendance, { foreignKey: "attendanceId" });
// Attendance.hasMany(AttendanceLog, { foreignKey: "attendanceId" });

// export default AttendanceLog;
