// PERTUKARAN JADWAL SHIFT TENAGA MEDIS
import { Sequelize } from "sequelize";
import db from "../config/Database.js";
import Users from "./UserModel.js";
import ShiftAssignment from "./ShiftAssignmentModel.js";

const { DataTypes } = Sequelize;

const ShiftExchange = db.define(
  "shiftExchanges",
  {
    requesterId: {
      // tenaga medis yang meminta tukar
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: Users, key: "id" },
    },
    partnerId: {
      // tenaga medis yang ditukar
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: Users, key: "id" },
    },
    requesterShiftId: {
      // shift asli si requester
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: ShiftAssignment, key: "id" },
    },
    partnerShiftId: {
      // shift asli si partner
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: ShiftAssignment, key: "id" },
    },
    status: {
      type: DataTypes.ENUM("Pending", "Disetujui", "Ditolak"),
      defaultValue: "Pending",
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    approvedBy: {
      type: DataTypes.INTEGER,
      allowNull: true, // misal supervisor atau admin
      references: { model: Users, key: "id" },
    },
    expiryDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  { freezeTableName: true }
);

Users.hasMany(ShiftExchange, {
  foreignKey: "requesterId",
  as: "requestedExchanges",
});
Users.hasMany(ShiftExchange, {
  foreignKey: "partnerId",
  as: "receivedExchanges",
});
ShiftExchange.belongsTo(Users, { foreignKey: "requesterId", as: "requester" });
ShiftExchange.belongsTo(Users, { foreignKey: "partnerId", as: "partner" });

ShiftExchange.belongsTo(ShiftAssignment, {
  foreignKey: "requesterShiftId",
  as: "requesterShift",
});

ShiftExchange.belongsTo(ShiftAssignment, {
  foreignKey: "partnerShiftId",
  as: "partnerShift",
});

export default ShiftExchange;
