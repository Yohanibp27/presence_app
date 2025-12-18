import { Sequelize } from "sequelize";
import db from "../config/Database.js";
import User from "./UserModel.js";

const { DataTypes } = Sequelize;

const UserActivity = db.define(
  "userActivities",
  {
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    type: {
      type: DataTypes.ENUM(
        "shift_submission",
        "shift_approved",
        "shift_rejected",
        "checkin_success",
        "checkin_late",
        "checkout_missed",
        "checkin_missed"
      ),
      allowNull: false,
    },
    referenceId: {
      type: DataTypes.INTEGER,
      allowNull: true, // bisa merujuk ke shift_exchange.id atau attendance.id
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: Sequelize.NOW,
    },
  },
  {
    freezeTableName: true,
    updatedAt: false, // kita tidak perlu kolom updatedAt
  }
);

UserActivity.belongsTo(User, { foreignKey: "userId" });
User.hasMany(UserActivity, { foreignKey: "userId" });

export default UserActivity;
