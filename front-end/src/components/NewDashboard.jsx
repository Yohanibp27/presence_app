// yang dipake sekarang yang ini
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FaUserMd,
  FaCalendarDay,
  FaExchangeAlt,
  FaClock,
  FaUsers,
  FaUserCheck,
  FaUserClock,
  FaUserTimes,
  FaArrowRight,
} from "react-icons/fa";
import "../style/NewDashboard.css";
import { Link } from "react-router-dom";
import BarChart from "../utils/BarAnalytic";
// import QuickActionButton from "../utils/QuickActionButton.jsx";

const mockQuickActions = [
  {
    // label: "Tambah Staff",
    label: "Tambah Karyawan",
    icon: FaUserMd,
    color: "#0d6efd",
    subColor: "#eff6ff",
  },
  {
    // label: "Buat Jadwal",
    label: "Tambah Jadwal",
    icon: FaCalendarDay,
    color: "#28a745",
    subColor: "#d1fae5",
  },
  {
    label: "Review Tukar Shift",
    icon: FaExchangeAlt,
    color: "#ffc107",
    subColor: "#fffbe6",
  },
  {
    label: "Lihat Laporan",
    icon: FaClock,
    color: "#6f42c1",
    subColor: "#f5f0ff",
  },
];

const QuickActionButton = ({ action }) => (
  <div
    className="quick-action-button"
    style={{ backgroundColor: action.subColor }}
  >
    <div
      className="action-icon-wrapper"
      style={{ backgroundColor: action.color }}
    >
      <action.icon className="action-icon" />
    </div>
    <div className="action-label">{action.label}</div>
  </div>
);

function Dashboard() {
  const token = localStorage.getItem("token");
  const today = new Date().toISOString().slice(0, 10);
  const [shiftExchanges, setShiftExchanges] = useState([]);
  const [chartData, setChartData] = useState([]);

  const user = JSON.parse(localStorage.getItem("user")) || {
    middleName: "Admin",
  };

  const [attendanceMetrics, setAttendanceMetrics] = useState({
    totalEmployees: 0,
    presentToday: 0,
    lateToday: 0,
    absentToday: 0,
  });

  const [todaySchedule, setTodaySchedule] = useState([]);
  const [metrics, setMetrics] = useState({
    totalStaff: 0,
    todaySchedule: 0,
    activeShifts: 0,
    exchangeRequests: 0,
  });

  useEffect(() => {
    fetchAttendanceMetrics();
    fetchTodaySchedule();
    fetchMetrics();
    fetchShiftExchanges();
    fetchMonthlyAttendance();
  }, []);

  const fetchAttendanceMetrics = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3000/attendances?date=${today}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const total = res.data.data.length;
      // const present = res.data.data.filter(
      //   (a) => a.attendanceStatus === "Hadir"
      // ).length;
      // const late = res.data.data.filter(
      //   (a) => a.attendanceStatus === "Terlambat"
      // ).length;
      // const absent = res.data.data.filter((a) =>
      //   ["Izin", "Sakit", "Tidak Hadir"].includes(a.attendanceStatus)
      // ).length;

      const todayAttendances = res.data.data.filter(
        (att) => att.date.slice(0, 10) === today
      );
      //   const total = todayAttendances.length;
      const present = todayAttendances.filter(
        (a) => a.attendanceStatus === "Hadir"
      ).length;
      const late = todayAttendances.filter(
        (a) => a.attendanceStatus === "Terlambat"
      ).length;
      const absent = todayAttendances.filter((a) =>
        ["Izin", "Sakit", "Tidak Hadir"].includes(a.attendanceStatus)
      ).length;

      setAttendanceMetrics((prev) => ({
        // totalEmployees: total,
        ...prev,
        presentToday: present,
        lateToday: late,
        absentToday: absent,
      }));
      //   console.log(res);
    } catch (err) {
      console.log("Error fetch attendance metrics:", err);
    }
  };

  const attendaceMetrics = [
    {
      label: "Total Karyawan",
      value: attendanceMetrics.totalEmployees,
      icon: FaUsers,
      color: "#0d6efd",
    },
    {
      label: "Total Kehadiran",
      value: attendanceMetrics.presentToday,
      icon: FaUserCheck,
      color: "#28a745",
    },
    {
      label: "Total Keterlambatan",
      value: attendanceMetrics.lateToday,
      icon: FaUserClock,
      color: "#ffc107",
    },
    {
      label: "Izin/Sakit/Tidak Hadir",
      value: attendanceMetrics.absentToday,
      icon: FaUserTimes,
      color: "#6f42c1",
    },
  ];

  const AttendaceMetricCard = ({ data }) => (
    <div className="metric-card">
      <div className="metric-value">{data.value}</div>
      <div className="metric-label">{data.label}</div>
      <data.icon className="metric-icon" style={{ color: data.color }} />
    </div>
  );

  const fetchTodaySchedule = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3000/shifts?date=${today}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const filtered = res.data.data.filter((sh) => {
        const shiftDate = sh.date?.slice(0, 10); // yyyy-mm-dd
        return shiftDate === today;
      });

      const mapped = filtered.map((sh) => ({
        name: `${sh.user.firstName} ${sh.user.middleName} ${sh.user.lastName}`,
        unit: sh.user?.position?.name || "-",
        shift: sh.workShift?.name || "Tidak ditemukan",
        time: `${sh.workShift?.startTime.slice(
          0,
          5
        )} - ${sh.workShift?.endTime.slice(0, 5)}`,
      }));

      setTodaySchedule(mapped);
      //   console.log(mapped);
      setMetrics((prev) => ({ ...prev, todaySchedule: mapped.length }));
    } catch (err) {
      console.log("Error fetch schedule:", err);
    }
  };

  const fetchMetrics = async () => {
    try {
      const staffRes = await axios.get("http://localhost:3000/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const allUsers = staffRes.data.data;

      //   console.log("Total users:", allUsers.length);
      //   allUsers.forEach((u, i) => {
      //     console.log(
      //       `#${i + 1}`,
      //       "Nama:",
      //       u.firstName,
      //       "| Status:",
      //       u.status,
      //       "| professionId:",
      //       u.professionId,
      //       "| profession:",
      //       u.profession
      //     );
      //   });

      // Total Karyawan: aktif + cuti
      const totalEmployees = allUsers.filter(
        (u) => u.status === "Aktif" || u.status === "Cuti"
      ).length;

      // Filter tenaga medis
      const medicalProfessions = [
        "Analis",
        "Apoteker",
        "Asisten Apoteker",
        "Bidan",
        "Dokpol",
        "Dokter",
        "Dokter Spesialis",
        "Fisioterapis",
        "Penata Anestesi",
        "Penunjang Medis",
        "Perawat",
        "Perekam Medis",
        "Psikolog",
        "Radiografer",
      ];

      const totalMedicalStaff = allUsers.filter(
        (u) =>
          (u.status === "Aktif" || u.status === "Cuti") &&
          u.profession &&
          medicalProfessions.includes(u.profession.name)
      ).length;

      setMetrics((prev) => ({
        ...prev,
        totalStaff: totalMedicalStaff,
      }));

      setAttendanceMetrics((prev) => ({
        ...prev,
        totalEmployees: totalEmployees,
      }));

      // Totak Tenaga Medis: aktif shift
      const shiftRes = await axios.get("http://localhost:3000/workshifts", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMetrics((prev) => ({
        ...prev,
        activeShifts: shiftRes.data.data.length,
      }));

      const exchangeRes = await axios.get(
        "http://localhost:3000/all-shift-exchanges",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMetrics((prev) => ({
        ...prev,
        exchangeRequests: exchangeRes.data.data.length,
      }));
    } catch (error) {
      console.log(error);
    }
  };

  const dashboardMetrics = [
    {
      label: "Total Tenaga Medis",
      value: metrics.totalStaff,
      icon: FaUserMd,
      color: "#0d6efd",
    },
    {
      label: "Jadwal Hari Ini",
      value: metrics.todaySchedule,
      icon: FaCalendarDay,
      color: "#28a745",
    },
    {
      label: "Permintaan Tukar",
      value: metrics.exchangeRequests,
      icon: FaExchangeAlt,
      color: "#ffc107",
    },
    {
      label: "Shift Aktif",
      value: metrics.activeShifts,
      icon: FaClock,
      color: "#6f42c1",
    },
  ];

  const MetricCard = ({ data }) => (
    <div className="metric-card">
      <div className="metric-value">{data.value}</div>
      <div className="metric-label">{data.label}</div>
      <data.icon className="metric-icon" style={{ color: data.color }} />
    </div>
  );

  const ScheduleItem = ({ item }) => (
    <div className="schedule-item">
      <div className="user-info">
        <div className="user-details-text">
          <div className="user-name">{item.name}</div>
          <div className="user-unit">{item.unit}</div>
        </div>
      </div>
      <div className="shift-details">
        <div className="shift-name">Shift {item.shift}</div>
        <div className="shift-time">{item.time}</div>
      </div>
    </div>
  );

  const fetchShiftExchanges = async () => {
    try {
      const res = await axios.get("http://localhost:3000/all-shift-exchanges", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const mapped = res.data.data.map((ex) => ({
        id: ex.id,
        status: ex.status,
        reason: ex.reason,
        requesterName:
          `${ex.requester.firstName} ${ex.requester.middleName}`.trim(),
        partnerName: `${ex.partner.firstName} ${ex.partner.middleName}`.trim(),
        requesterShift: ex.requesterShift?.shiftDetail
          ? `${
              ex.requesterShift.shiftDetail.name
            } (${ex.requesterShift.shiftDetail.startTime.slice(
              0,
              5
            )} - ${ex.requesterShift.shiftDetail.endTime.slice(0, 5)})`
          : "-",
        partnerShift: ex.partnerShift?.shiftDetail
          ? `${
              ex.partnerShift.shiftDetail.name
            } (${ex.partnerShift.shiftDetail.startTime.slice(
              0,
              5
            )} - ${ex.partnerShift.shiftDetail.endTime.slice(0, 5)})`
          : "-",
      }));

      setShiftExchanges(mapped);
    } catch (err) {
      console.log("Error fetch shift exchanges:", err);
    }
  };

  const ShiftExchangeItem = ({ item }) => (
    <div className="exchange-item">
      <div className="exchange-details">
        <p className="exchange-names">
          {item.requesterName} → {item.partnerName}
          {/* {item.requesterName}{" "}<FaArrowRight />{" "}{item.partnerName} */}
        </p>
        <p className="exchange-reason">{item.reason}</p>
      </div>

      <div
        className={`exchange-status-tag 
    ${
      item.status === "Pending" || item.status === "Pending"
        ? "status-pending"
        : ""
    }
    ${
      item.status === "Disetujui" || item.status === "Approved"
        ? "status-approved"
        : ""
    }
    ${
      item.status === "Ditolak" || item.status === "Rejected"
        ? "status-rejected"
        : ""
    }
  `}
      >
        {item.status}
      </div>
    </div>
  );

  const fetchMonthlyAttendance = async () => {
    try {
      const now = new Date();
      const currentMonth = now.getMonth(); // 0-11
      const currentYear = now.getFullYear();
      const todayDate = now.getDate();

      const res = await axios.get("http://localhost:3000/attendances", {
        headers: { Authorization: `Bearer ${token}` },
      });

      //   const data = res.data.data;
      const data = res.data.data.filter((item) => {
        const date = new Date(item.date + "T00:00:00");
        return (
          date.getMonth() === currentMonth && date.getFullYear() === currentYear
        );
      });

      const weeks = {
        "Minggu 1": {
          hadir: 0,
          terlambat: 0,
          "tidak-hadir": 0,
          "izin-sakit": 0,
        },
        "Minggu 2": {
          hadir: 0,
          terlambat: 0,
          "tidak-hadir": 0,
          "izin-sakit": 0,
        },
        "Minggu 3": {
          hadir: 0,
          terlambat: 0,
          "tidak-hadir": 0,
          "izin-sakit": 0,
        },
        "Minggu 4": {
          hadir: 0,
          terlambat: 0,
          "tidak-hadir": 0,
          "izin-sakit": 0,
        },
      };

      data.forEach((item) => {
        // const day = new Date(item.date + "T00:00:00").getDate(); // aman untuk timezone
        const dateObj = new Date(item.date + "T00:00:00");
        const day = dateObj.getDate();

        let weekKey = "";
        if (day <= 7) weekKey = "Minggu 1";
        else if (day <= 14) weekKey = "Minggu 2";
        else if (day <= 21) weekKey = "Minggu 3";
        else weekKey = "Minggu 4";

        switch (item.attendanceStatus) {
          case "Hadir":
            weeks[weekKey].hadir++;
            break;
          case "Terlambat":
            weeks[weekKey].terlambat++;
            break;
          case "Tidak Hadir":
            weeks[weekKey]["tidak-hadir"]++;
            break;
          case "Izin":
          case "Sakit":
            weeks[weekKey]["izin-sakit"]++;
            break;
          default:
            break;
        }
      });

      const formatted = Object.entries(weeks).map(([week, value]) => ({
        week,
        hadir: value.hadir,
        terlambat: value.terlambat,
        "tidak-hadir": value["tidak-hadir"],
        "izin-sakit": value["izin-sakit"],
      }));

      setChartData(formatted);
    } catch (err) {
      console.log("Error fetch monthly:", err);
    }
  };

  return (
    <div className="dashboard-container">
      <header className="admin-header">
        <h2>Selamat Datang, {user ? user.middleName : "Admin"}</h2>
        <p>Kelola Presensi Karyawan Rumah Sakit Bhayangkara Tk III Indramayu</p>
      </header>

      <div className="metrics-grid">
        {attendaceMetrics.map((metric) => (
          <AttendaceMetricCard key={metric.label} data={metric} />
        ))}
      </div>

      <div className="presence-chart-wrapper">
        <BarChart title="Rekap Presensi Bulanan" data={chartData} />
      </div>

      <div className="metrics-grid">
        {dashboardMetrics.map((metric) => (
          <MetricCard key={metric.label} data={metric} />
        ))}
      </div>

      <div className="main-content-grid">
        <div className="card-column">
          <div className="column-header header-with-link">
            <span>Jadwal Hari Ini</span>
            <Link to="/shiftschedule" className="view-all-schedule">
              Lihat Semua
            </Link>
          </div>
          <div className="schedule-list">
            {todaySchedule.length === 0 ? (
              <div className="empty">Tidak ada jadwal hari ini</div>
            ) : (
              todaySchedule
                .slice(0, 5)
                .map((item, index) => <ScheduleItem key={index} item={item} />)
            )}
          </div>
        </div>

        <div className="card-column">
          <div className="column-header header-with-link">
            <span>Permintaan Tukar Shift Terbaru</span>
            <Link to="/shift-exchange" className="view-all-schedule">
              Lihat Semua
            </Link>
          </div>
          <div className="exchange-list">
            {shiftExchanges.length === 0 ? (
              <div className="empty">Tidak ada permintaan tukar shift</div>
            ) : (
              shiftExchanges
                .sort(
                  (a, b) =>
                    new Date(b.requestDate || b.createdAt) -
                    new Date(a.requestDate || a.createdAt)
                )
                .slice(0, 5)
                .map((item) => <ShiftExchangeItem key={item.id} item={item} />)
            )}
          </div>
        </div>
      </div>

      <div className="quick-actions-bar">
        <h3 className="quick-actions-header">Aksi Cepat</h3>
        <div className="actions-grid">
          {mockQuickActions.map((action) => (
            <QuickActionButton key={action.label} action={action} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

//   const fetchMonthlyAttendance = async () => {
//     try {
//       const res = await axios.get("http://localhost:3000/attendances", {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       const data = res.data.data;
//       const weeks = {
//         "Minggu 1": {
//           hadir: 0,
//           terlambat: 0,
//           "tidak hadir": 0,
//           "izin-sakit": 0,
//         },
//         "Minggu 2": {
//           hadir: 0,
//           terlambat: 0,
//           "tidak hadir": 0,
//           "izin-sakit": 0,
//         },
//         "Minggu 3": {
//           hadir: 0,
//           terlambat: 0,
//           "tidak hadir": 0,
//           "izin-sakit": 0,
//         },
//         "Minggu 4": {
//           hadir: 0,
//           terlambat: 0,
//           "tidak hadir": 0,
//           "izin-sakit": 0,
//         },
//       };

//       data.forEach((item) => {
//         const day = new Date(item.date).getDate();

//         let weekKey = "";
//         if (day <= 7) weekKey = "Minggu 1";
//         else if (day <= 14) weekKey = "Minggu 2";
//         else if (day <= 21) weekKey = "Minggu 3";
//         else weekKey = "Minggu 4";

//         if (item.attendanceStatus === "Hadir") weeks[weekKey].hadir++;
//         if (item.attendanceStatus === "Terlambat") weeks[weekKey].terlambat++;
//         if (item.attendanceStatus === "Tidak Hadir")
//           weeks[weekKey].tidakHadir++;
//         if (["Izin", "Sakit"].includes(item.attendanceStatus))
//           weeks[weekKey].izinSakit++;
//       });

//       const formatted = Object.entries(weeks).map(([week, value]) => ({
//         week,
//         hadir: value.hadir,
//         terlambat: value.terlambat,
//         "tidak-hadir": value."tidak-hadir",
//         "izin-sakit": value."izin-sakit",
//       }));

//       setChartData(formatted);
//       console.log(formatted);
//     } catch (err) {
//       console.log("Error fetch monthly:", err);
//     }
//   };
{
  /* <div
        className={`exchange-status-tag ${
          item.status === "Disetujui"
            ? "approved"
            : item.status === "Ditolak"
            ? "rejected"
            : "pending"
        }`}
        style={{ backgroundColor: item.statusColor, color: item.textColor }}
      >
        {item.status}
      </div> */
}

// Total Tenaga Medis: aktif + role/position profesi medis
//   const totalMedicalStaff = allUsers.filter(
//     (u) =>
//       u.status === "Aktif" &&
//       (u.professionId === 2 || // analis
//         u.professionId === 3 || // apoteker
//         u.professionId === 4 || // asisten apoteker
//         u.professionId === 5 || // bidan
//         u.professionId === 6 || // dokpol
//         u.professionId === 7 || // dokter
//         u.professionId === 8 || // dokter spesialis
//         u.professionId === 9 || // fisioterapis
//         u.professionId === 11 || // penata anestesi
//         u.professionId === 12 || // penunjang medis
//         u.professionId === 14 || // perawat
//         u.professionId === 15 || // perekam medis
//         u.professionId === 16 || // psikolog
//         u.professionId === 17) // radiografer
//   ).length;

// const mockMetricAttendaces = [
//   { label: "Total Karyawan", value: 9, icon: FaUsers, color: "#6f42c1" },
//   { label: "Tingkat Kehdiran", value: 9, icon: FaUserCheck, color: "#6f42c1" },
//   {
//     label: "Total Keterlambatan",
//     value: 9,
//     icon: FaUserClock,
//     color: "#6f42c1",
//   },
//   {
//     label: "Izin/Sakit/Tidak Hadir",
//     value: 9,
//     icon: FaUserTimes,
//     color: "#6f42c1",
//   },
// ];

// const mockMetrics = [
//   { label: "Total Tenaga Medis", value: 6, icon: FaUserMd, color: "#0d6efd" },
//   { label: "Jadwal Hari Ini", value: 0, icon: FaCalendarDay, color: "#28a745" },
//   {
//     label: "Permintaan Tukar",
//     value: 1,
//     icon: FaExchangeAlt,
//     color: "#ffc107",
//   },
//   { label: "Shift Aktif", value: 9, icon: FaClock, color: "#6f42c1" },
// ];

// const mockTodaySchedule = [
//   {
//     name: "Dr. Sari Wijaya",
//     unit: "IGD",
//     shift: "Shift Pagi",
//     time: "07:00 - 15:00",
//     avatar: "https://i.pravatar.cc/150?img=1",
//   },
//   {
//     name: "Ns. Budi Santoso",
//     unit: "IGD",
//     shift: "Shift Siang",
//     time: "15:00 - 23:00",
//     avatar: "https://i.pravatar.cc/150?img=2",
//   },
//   {
//     name: "Dr. Maya Putri",
//     unit: "Pediatri",
//     shift: "Shift Malam",
//     time: "23:00 - 07:00",
//     avatar: "https://i.pravatar.cc/150?img=3",
//   },
//   {
//     name: "Ns. Andi Rahman",
//     unit: "ICU",
//     shift: "Shift Pagi",
//     time: "07:00 - 15:00",
//     avatar: "https://i.pravatar.cc/150?img=4",
//   },
//   {
//     name: "Dr. Lisa Hartono",
//     unit: "Bedah",
//     shift: "Shift Siang",
//     time: "15:00 - 23:00",
//     avatar: "https://i.pravatar.cc/150?img=5",
//   },
// ];

// const mockRecentExchanges = [
//   {
//     proposer: "Ns. Andi Rahman",
//     target: "Ns. Budi Santoso",
//     reason: "Ada keperluan keluarga mendadak",
//     status: "Menunggu",
//     statusColor: "#fef08a",
//     textColor: "#a16207",
//   },
//   {
//     proposer: "Dr. Maya Putri",
//     target: "Ns. Budi Santoso",
//     reason: "Kondisi kesehatan kurang baik untuk shift malam",
//     status: "Disetujui",
//     statusColor: "#d1fae5",
//     textColor: "#065f46",
//   },
//   {
//     proposer: "Ns. Dina Lestari",
//     target: "Dr. Sari Wijaya",
//     reason: "Ingin mengambil shift tambahan",
//     status: "Ditolak",
//     statusColor: "#fee2e2",
//     textColor: "#991b1b",
//   },
// ];

// const MetricCard = ({ data }) => (
//   <div className="metric-card">
//     <div className="metric-value">{data.value}</div>
//     <div className="metric-label">{data.label}</div>
//     <data.icon className="metric-icon" style={{ color: data.color }} />
//   </div>
// );

// const ScheduleItem = ({ item }) => (
//   <div className="schedule-item">
//     <div className="user-info">
//       {/* <img src={item.avatar} alt={item.name} className="user-avatar" /> */}
//       <div className="user-details-text">
//         <div className="user-name">{item.name}</div>
//         <div className="user-unit">{item.unit}</div>
//       </div>
//     </div>
//     <div className="shift-details">
//       <div className="shift-name">{item.shift}</div>
//       <div className="shift-time">{item.time}</div>
//     </div>
//   </div>
// );

// const ExchangeItem = ({ item }) => (
//   <div className="exchange-item">
//     <div className="exchange-details">
//       <p className="exchange-names">
//         {item.proposer} → {item.target}
//       </p>
//       <p className="exchange-reason">{item.reason}</p>
//     </div>
//     <div
//       className="exchange-status-tag"
//       style={{ backgroundColor: item.statusColor, color: item.textColor }}
//     >
//       {item.status}
//     </div>
//   </div>
// );
