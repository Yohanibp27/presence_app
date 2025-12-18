import { Sequelize } from "sequelize";
import db from "../config/Database.js";

const { DataTypes } = Sequelize;

const User = db.define(
  "users",
  {
    firstName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    middleName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    nip: {
      type: DataTypes.STRING,
      unique: true, //  unik per user
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    professionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "professions",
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
    email: {
      type: DataTypes.STRING,
      allowNull: true, // sebelumnya false: tidak boleh kosong
      unique: true, // email sebaiknya unik
      validate: {
        notEmpty: false, // sebelumnya true: tidak boleh kosong
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        isNumeric: true,
        len: [10, 15],
      },
    },
    joinDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    workShiftId: {
      type: DataTypes.INTEGER,
      allowNull: false, // harusnya false karna setiap user pasti punya jam kerja
      references: {
        model: "workShifts",
        key: "id",
      },
    },
    employmentType: {
      type: DataTypes.ENUM("Non-Shift", "Shift"),
      allowNull: false,
      defaultValue: "Non-Shift", // default: PNS/Polri
    },
    status: {
      type: DataTypes.ENUM("Aktif", "Cuti", "Nonaktif"),
      allowNull: false,
      defaultValue: "Aktif",
    },
    roleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "roles",
        key: "id",
      },
      //   onUpdate: "CASCADE",
      //   onDelete: "RESTRICT",
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        // len: [6, 15], // antara 6 - 15 karakter
      },
    },
    refresh_token: {
      type: DataTypes.TEXT,
      allowNull: true, // JWT refresh token bisa kosong awalnya
    },
  },
  {
    freezeTableName: true,
  }
);

export default User;
