import User from "./UserModel.js";
import Role from "./RoleModel.js";
import WorkShift from "./WorkShiftModel.js";
import Department from "./DepartmentModel.js";
import Division from "./DivisionModel.js";
import Position from "./PositionModel.js";
import ShiftAssignment from "./ShiftAssignmentModel.js";

// Role ↔ User
Role.hasMany(User, { foreignKey: "roleId" });
User.belongsTo(Role, { foreignKey: "roleId" });

// WorkShift ↔ User
WorkShift.hasMany(User, { foreignKey: "workShiftId" });
User.belongsTo(WorkShift, { foreignKey: "workShiftId" });

// Department ↔ Division
Department.hasMany(Division, { foreignKey: "departmentId" });
Division.belongsTo(Department, { foreignKey: "departmentId" });

// Division ↔ Position
Division.hasMany(Position, { foreignKey: "divisionId" });
Position.belongsTo(Division, { foreignKey: "divisionId" });

// Position ↔ User
Position.hasMany(User, { foreignKey: "positionId" });
User.belongsTo(Position, { foreignKey: "positionId" });

User.hasMany(ShiftAssignment, { foreignKey: "userId" });
ShiftAssignment.belongsTo(User, { foreignKey: "userId" });

WorkShift.hasMany(ShiftAssignment, { foreignKey: "workShiftId" });
ShiftAssignment.belongsTo(WorkShift, { foreignKey: "workShiftId" });
// User → Position → Division → Department (NESTEED)

export {
  User,
  Role,
  WorkShift,
  Department,
  Division,
  Position,
  ShiftAssignment,
};

// // Division ↔ User (kalau ada divisionId di User)
// Division.hasMany(User, { foreignKey: "divisionId" });
// User.belongsTo(Division, { foreignKey: "divisionId" });

// // Department ↔ User (kalau ada departmentId di User)
// Department.hasMany(User, { foreignKey: "departmentId" });
// User.belongsTo(Department, { foreignKey: "departmentId" });
