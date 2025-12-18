import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import session from "express-session";

import db from "./config/Database.js";
import "./models/association.js";
import RefreshTokenRoute from "./router/RefreshTokenRoute.js";
import qrRoute from "./router/qrRoute.js";

import { autoAbsentJob } from "./utils/autoAbsentJob.js";

import UserRoute from "./router/UserRoute.js";
import DepartmentRoute from "./router/DepartmentRoute.js";
import PositionRoute from "./router/PositionRoute.js";
import RoleRoute from "./router/RoleRouter.js";
import WorkShiftRoute from "./router/WorkShiftRoute.js";
import AttendanceRoute from "./router/AttendanceRoute.js";

import AuthRoute from "./router/AuthRoute.js";
import ProfessionRoute from "./router/ProfessionRoute.js";
import DivisionRoute from "./router/DivisionRoute.js";
import ShiftAssignmentRoute from "./router/ShiftAssignmentRoute.js";
import ShiftExchangeRoute from "./router/ShiftExchangeRoute.js";
import UserActivityRoute from "./router/UserActivityRoute.js";

// BUAT LANJUTAN TA
import LeaveTypeRoute from "./router/LeaveTypeRoute.js";
import LeaveSubTypeRoute from "./router/LeaveSubTypeRoute.js";
import LeaveRequestRoute from "./router/LeaveRequestRoute.js";

dotenv.config();

const app = express();

(async () => {
  await db.sync();
  console.log("✅ Running Database...");
})();

app.use(
  cors({
    origin: "http://localhost:5173", // sesuaikan dengan port frontend
    // origin: "http://localhost:3000",
    credentials: true,
  })
);
app.use(cookieParser());
app.use(
  session({
    secret: "yourSecretKey",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // true jika HTTPS
      httpOnly: true,
      sameSite: "lax", // atau "none" jika cross-site
    },
  })
);
app.use(express.json());
app.use(UserRoute);
app.use(DepartmentRoute);
app.use(PositionRoute);
app.use(RoleRoute);
app.use(WorkShiftRoute);
app.use(AttendanceRoute);
app.use(AuthRoute);
app.use(ProfessionRoute);
app.use(DivisionRoute);
app.use(ShiftAssignmentRoute);
app.use(ShiftExchangeRoute);
app.use(UserActivityRoute);

app.use(LeaveSubTypeRoute);
app.use(LeaveTypeRoute);
app.use(LeaveRequestRoute);

app.use(RefreshTokenRoute);
app.use(qrRoute);
// store.sync(); // membuat tabel session jika belum ada

// Jalankan job cek presensi otomatis
autoAbsentJob();

app.listen(3000, () => {
  console.log("Server up and running ...");
});

// app.use(LeaveTypeRoute);
// app.use(LeaveSubTypeRoute);
// pada terminal nodemon index.js atau nodemon index

// ganti pake jsonwebtoken
// npm install jsonwebtoken
