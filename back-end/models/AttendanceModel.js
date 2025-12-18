import { Sequelize } from "sequelize";
import db from "../config/Database.js";
import Users from "./UserModel.js";

const { DataTypes } = Sequelize;

const Attendances = db.define(
  "attendances",
  {
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    checkIn: {
      type: DataTypes.TIME,
      allowNull: true, // jika karyawan tidak hadir
    },
    checkOut: {
      type: DataTypes.TIME,
      allowNull: true, // belum tentu karyawan pulang tepat waktu
    },
    // koordinat GPS
    checkInLocation: {
      type: DataTypes.STRING,
      allowNull: true, // belum tentu karyawan pulang tepat waktu
    },
    checkOutLocation: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    attendanceStatus: {
      type: DataTypes.ENUM(
        "Hadir",
        "Terlambat",
        "Cuti",
        "Izin",
        "Dinas Luar",
        "Tidak Hadir"
      ),
      allowNull: false,
      defaultValue: "Hadir",
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Users,
        key: "id",
      },
    },
  },
  {
    freezeTableName: true,
    indexes: [
      {
        unique: true,
        fields: ["userId", "date"], // satu user, satu attendance per hari
      },
    ],
  }
);

Users.hasMany(Attendances, { foreignKey: "userId", onDelete: "CASCADE" }); // kalo user dihapus maka data presensi ikut terhapus
Attendances.belongsTo(Users, { foreignKey: "userId" });

export default Attendances;
