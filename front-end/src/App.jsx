import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { StayLoggedIn } from "./features/authSlice";
import { setUser } from "./features/authSlice";

import getAxiosJWT from "./utils/AxiosJwt.js";
import Login from "./auth/Login";
import ForgotPass from "./auth/ForgotPass";
import ResetPassword from "./auth/ResetPassword";
import Dashboard from "./components/Dashboard";
import Layout from "./layouts/Layouts";
import NewDashboard from "./components/NewDashboard.jsx";

import UserList from "./components/user/UserList";
import EditUser from "./components/user/EditUser";
import AddUser from "./components/user/AddUser";
import UserReport from "./components/report/UserReport.jsx";
import UserReportPreview from "./components/report/UserReportPreview.jsx";
import UserProfile from "./components/user/UserProfile";

import DepartmentList from "./components/organizations/department/DepartmentList.jsx";
import AddDepartment from "./components/organizations/department/AddDepartment.jsx";
import EditDepartment from "./components/organizations/department/EditDepartment.jsx";

import DivisionList from "./components/organizations/division/DivisionList.jsx";
import AddDivision from "./components/organizations/division/AddDivision.jsx";
import EditDivision from "./components/organizations/division/EditDivision.jsx";

import PositionList from "./components/organizations/position/PositionList";
import AddPosition from "./components/organizations/position/AddPosition";
import EditPosition from "./components/organizations/position/EditPosition";

import ProfessionList from "./components/organizations/profession/ProfessionList";
import AddProfession from "./components/organizations/profession/AddProfession";
import EditProfession from "./components/organizations/profession/EditProfession";

import AttendanceList from "./components/attendance/AttendanceList";
import AttendanceDetailModal from "./components/attendance/AttendanceDetailModal";
import AddAttendance from "./components/attendance/AddAttendance";
import EditAttendance from "./components/attendance/EditAttendance";
import AttendanceHistory from "./components/attendance/AttendanceHistory";
import AttendanceReport from "./components/report/AttendanceReport";
import AttendanceExport from "./components/report/AttendanceExport";

import QrCodeSettings from "./components/attendance/QrCodeSettings.jsx";
import AttendanceQrPage from "./components/attendance/AttendanceQrPage.jsx";

import WorkShiftList from "./components/workshift/WorkShiftList";
import AddWorkShift from "./components/workshift/AddWorkShift";
import EditWorkShift from "./components/workshift/EditWorkShift";

import PresenceDashboard from "./components/analytic/PresenceDashboard.jsx";
import DivisionAnalyticsPage from "./components/analytic/DivisionAnalytics.jsx";
import ShiftAnalyticsPage from "./components/analytic/ShiftAnalytics.jsx";
import ReportGeneratorPage from "./components/report/ReportGenerator.jsx";
import Analytic from "./components/analytic/Analytic.jsx";

import ShiftList from "./components/shift/ShiftList.jsx";
import AddShift from "./components/shift/AddShift.jsx";
import EditShift from "./components/shift/EditShift.jsx";

import ShiftSchedule from "./components/shift/ShiftSchedule.jsx";
import ShiftExchangeList from "./components/shift/ShiftExchangeList.jsx";
import AddShiftExchange from "./components/shift/AddShiftExchange.jsx";
import ShiftExchangeSchedule from "./components/shift/ShiftExchangeSchedule.jsx";

// TA
import LeaveTypeList from "./components/leaves/types/LeaveTypeList.jsx";
import AddLeaveType from "./components/leaves/types/AddLeaveType.jsx";
import EditLeaveType from "./components/leaves/types/EditLeaveType.jsx";

import LeaveSubTypeList from "./components/leaves/subtypes/LeaveSubTypeList.jsx";
import AddLeaveSubType from "./components/leaves/subtypes/AddLeaveSubType.jsx";
import EditLeaveSubType from "./components/leaves/subtypes/EditLeaveSubType.jsx";

import LeaveRequestList from "./components/requests/LeaveRequestList.jsx";
import LeaveRequestDetailModal from "./components/requests/LeaveRequestDetailModal.jsx";
import LeaveRequestHistory from "./components/requests/LeaveRequestHistory.jsx";
import LeavaRequestForm from "./components/requests/LeavaRequestForm.jsx";

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

function AppContent() {
  const dispatch = useDispatch();
  const location = useLocation();

  const noLayoutRoutes = ["/", "/forgot-password", "/reset-password"];
  const isNoLayout =
    noLayoutRoutes.includes(location.pathname) ||
    location.pathname.startsWith("/reset-password");

  useEffect(() => {
    const token = localStorage.getItem("token");

    const stay = async () => {
      try {
        const axiosJWT = getAxiosJWT();
        const res = await axiosJWT.get("/stay", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.status === 200) {
          dispatch(setUser(res.data.data));
        }
      } catch (err) {
        console.error("StayLoggedIn error:", err);
      }
    };

    stay();
  }, [dispatch]);

  return (
    <>
      {isNoLayout ? (
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPass />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
        </Routes>
      ) : (
        <Layout>
          <Routes>
            {/* <Route path="/dashboard" element={<Dashboard />} /> */}
            {/* <Route path="/dashboard" element={<Analytic />} /> */}
            <Route path="/dashboard" element={<NewDashboard />} />
            {/* <Route path="/presence-dashboard" element={<PresenceDashboard />} /> */}
            {/* <Route
              path="/division-analytic"
              element={<DivisionAnalyticsPage />}
            /> */}
            <Route path="/report-generator" element={<ReportGeneratorPage />} />
            <Route path="/shift-analytic" element={<ShiftAnalyticsPage />} />
            {/* CRUD USER */}
            <Route path="/users" element={<UserList />} />
            <Route path="/user/add" element={<AddUser />} />
            <Route path="/user/edit/:id" element={<EditUser />} />
            <Route path="/user/profile" element={<UserProfile />} />
            <Route path="/user/report" element={<UserReport />} />
            <Route path="/report/preview" element={<UserReportPreview />} />
            {/* CRUD DEPARTMENT */}
            <Route path="/departments" element={<DepartmentList />} />
            <Route path="/department/add" element={<AddDepartment />} />
            <Route path="/department/edit/:id" element={<EditDepartment />} />
            {/* CRUD  DIVISI */}
            <Route path="/divisions" element={<DivisionList />} />
            <Route path="/division/add" element={<AddDivision />} />
            <Route path="/division/edit/:id" element={<EditDivision />} />
            {/* CRUD JABATAN */}
            <Route path="/positions" element={<PositionList />} />
            <Route path="/position/add" element={<AddPosition />} />
            <Route path="/position/edit/:id" element={<EditPosition />} />
            {/* CRUD PROFESI */}
            <Route path="/professions" element={<ProfessionList />} />
            <Route path="/profession/add" element={<AddProfession />} />
            <Route path="/profession/edit/:id" element={<EditProfession />} />
            {/* CRUD WORK SHIFT */}
            <Route path="/workshifts" element={<WorkShiftList />} />
            <Route path="/workshift/add" element={<AddWorkShift />} />
            <Route path="/workshift/edit/:id" element={<EditWorkShift />} />
            {/* CRUD SHIFT */}
            <Route path="/shifts" element={<ShiftList />} />
            <Route path="/shift/add" element={<AddShift />} />
            <Route path="/shift/edit/:id" element={<EditShift />} />
            <Route path="/shift-schedule" element={<ShiftSchedule />} />
            <Route path="/shift-exchanges" element={<ShiftExchangeList />} />
            <Route path="/add-shift-exchange" element={<AddShiftExchange />} />
            <Route
              path="/shift-exchange-schedule"
              element={<ShiftExchangeSchedule />}
            />
            {/* CRUD ATTEDANCES */}
            <Route path="/attendances" element={<AttendanceList />} />
            <Route path="/attendance/add" element={<AddAttendance />} />
            <Route path="/attendance/edit/:id" element={<EditAttendance />} />
            <Route
              path="/attendances/:id"
              element={<AttendanceDetailModal />}
            />
            <Route
              path="/attendances/history"
              element={<AttendanceHistory />}
            />
            <Route path="/attendance/report" element={<AttendanceReport />} />
            <Route path="/attendance/export" element={<AttendanceExport />} />
            {/* CRUD PENGAJUAN */}
            <Route path="/leaves" element={<LeaveTypeList />} />
            <Route path="/leaves/add" element={<AddLeaveType />} />
            <Route path="/leaves/:id" element={<EditLeaveType />} />

            <Route path="/sub-leaves" element={<LeaveSubTypeList />} />
            <Route path="/sub-leaves/add" element={<AddLeaveSubType />} />
            <Route path="/sub-leaves/:id" element={<EditLeaveSubType />} />

            <Route path="/leave-requests" element={<LeaveRequestList />} />
            <Route
              path="/leave-requests/:id"
              element={<LeaveRequestDetailModal />}
            />
            <Route
              path="/leave-request-history"
              element={<LeaveRequestHistory />}
            />
            <Route path="/form-request" element={<LeavaRequestForm />} />
            {/* CRUD  QR CODE PRESENSI */}
            <Route path="/daily-qrcode-settings" element={<QrCodeSettings />} />
            <Route path="/qr-page" element={<AttendanceQrPage />} />
          </Routes>
        </Layout>
      )}
    </>
  );
}

export default App;
