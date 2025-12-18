import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../style/ShiftAnalytics.css";

const ShiftAnalytics = () => {
  return (
    <div className="analytic-container">
      <section className="analytic-section">
        <div className="analytic-card">
          <p>Kinerja sangat baik</p>
          <h3 className="analytic-excellent">32</h3>
          <p>Skor ≥ 95</p>
        </div>
        <div className="analytic-card">
          <p>Kinerja baik</p>
          <h3 className="analytic-good">156</h3>
          <p>Skor 85-94</p>
        </div>
        <div className="analytic-card enough">
          <p>Kinerja cukup</p>
          <h3 className="analytic-enough">48</h3>
          <p>Skor 75-84</p>
        </div>
        <div className="analytic-card bad">
          <p>Perlu perhatian</p>
          <h3 className="analytic-bad">9</h3>
          <p>Skor 75</p>
        </div>
      </section>

      <div className="filter-analytic-card">
        <div className="filter-analytic-grid">
          <div>
            <input
              className="analytic-input"
              type="text"
              placeholder="Cari nama karyawan..."
            />
          </div>
          <div>
            <select>
              <option value="semua">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="cuti">Cuti</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShiftAnalytics;

// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import "../../style/ShiftAnalytics.css";

// const ShiftSummaryCard = ({
//   shiftName,
//   timeRange,
//   employeeCount,
//   attendanceRate,
//   avgDelay,
//   status,
//   icon,
//   color,
// }) => {
//   const getStatusStyle = (status) => {
//     switch (status) {
//       case "Excellent":
//         return { backgroundColor: "#E6FFE6", color: "#32CD32" };
//       case "Good":
//         return { backgroundColor: "#FFF5E0", color: "#FF8C00" };
//       default:
//         return { backgroundColor: "#F0F0F0", color: "#555" };
//     }
//   };

//   const ProgressBar = ({ percentage, progressColor }) => {
//     const width = parseFloat(percentage);
//     return (
//       <div className="summary-progress-container">
//         <div
//           className="summary-progress-fill"
//           style={{ width: `${width}%`, backgroundColor: progressColor }}
//         ></div>
//       </div>
//     );
//   };

//   const statusStyle = getStatusStyle(status);

//   return (
//     <div className="shift-summary-card">
//       <div className="summary-header">
//         <div className="summary-icon" style={{ backgroundColor: color }}>
//           {icon}
//         </div>
//         <h3 className="summary-title">
//           {shiftName} ({timeRange})
//         </h3>
//         <span className="summary-status-badge" style={statusStyle}>
//           {status}
//         </span>
//       </div>

//       <p className="summary-employee-count">{employeeCount} karyawan</p>

//       <div className="summary-metric">
//         <p className="metric-label">
//           Tingkat Kehadiran{" "}
//           <span className="metric-value">{attendanceRate}</span>
//         </p>
//         <ProgressBar
//           percentage={attendanceRate.replace("%", "")}
//           progressColor={color}
//         />
//       </div>

//       <div className="summary-metric">
//         <p className="metric-label">
//           Rata-rata Terlambat{" "}
//           <span className="metric-value">{avgDelay} menit</span>
//         </p>
//         <ProgressBar
//           percentage={(1 - parseFloat(avgDelay) / 20) * 100}
//           progressColor="#DC143C"
//         />
//       </div>
//     </div>
//   );
// };

// const BarChart = ({ title, data, type }) => {
//   const getBarColor = (name) => {
//     if (type === "delay") return "#DC143C";
//     switch (name) {
//       case "Pagi":
//         return "#FFC300";
//       case "Siang":
//         return "#4169E1";
//       case "Malam":
//         return "#8A2BE2";
//       default:
//         return "#ccc";
//     }
//   };

//   // Logika sederhana untuk menemukan nilai maksimal untuk skala bar
//   //   const maxVal = Math.max(...data.map((d) => parseFloat(d.value)));
//   const maxVal = Math.max(...data.map((d) => parseFloat(d.value) || 0), 1);

//   return (
//     <div className="chart-container">
//       <h3>{title}</h3>
//       <div className={`bar-chart ${type}`}>
//         {data.map((item, index) => (
//           <div key={index} className="bar-wrapper">
//             <div
//               className="bar"
//               style={{
//                 height: `${(parseFloat(item.value) / maxVal) * 90}%`,
//                 backgroundColor: getBarColor(item.name),
//               }}
//             ></div>
//             <div className="bar-label-top">{item.value}</div>
//             <div className="bar-label-bottom">{item.name}</div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// const DetailShiftTable = ({ data }) => {
//   const ProgressBar = ({ percentage, progressColor }) => {
//     const width = parseFloat(percentage);
//     return (
//       <div className="detail-progress-container">
//         <div
//           className="detail-progress-fill"
//           style={{ width: `${width}%`, backgroundColor: progressColor }}
//         ></div>
//       </div>
//     );
//   };

//   const getStatusStyle = (status) => {
//     switch (status) {
//       case "Bagus Sekali":
//         return { backgroundColor: "#E6FFE6", color: "#32CD32" };
//       case "Bagus":
//         return { backgroundColor: "#FFF5E0", color: "#FF8C00" };
//       case "Perlu Perbaikan":
//         return { backgroundColor: "#FFCDCD", color: "#DC143C" };
//       default:
//         return {};
//     }
//   };

//   return (
//     <div className="table-card">
//       <h2>Detail Analitik Shift</h2>
//       <table className="detail-shift-table">
//         <thead>
//           <tr>
//             <th>Shift</th>
//             <th>Jam Kerja</th>
//             <th>Jumlah Karyawan</th>
//             <th>Tingkat Kehadiran</th>
//             <th>Rata-rata Terlambat</th>
//             <th>Status</th>
//           </tr>
//         </thead>
//         <tbody>
//           {data.map((row, index) => (
//             <tr key={index}>
//               <td className="shift-name-cell">
//                 <span className="shift-icon" style={{ color: row.color }}>
//                   {row.icon}
//                 </span>{" "}
//                 {row.shift}
//               </td>
//               <td>{row.jamKerja}</td>
//               <td>{row.jumlahKaryawan}</td>
//               <td>
//                 <ProgressBar
//                   percentage={row.tingkatKehadiran.replace("%", "")}
//                   progressColor={row.color}
//                 />
//               </td>
//               <td>{row.rataRataTerlambat} menit</td>
//               <td>
//                 <span
//                   className="status-badge"
//                   style={getStatusStyle(row.status)}
//                 >
//                   {row.status}
//                 </span>
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// };

// const ShiftAnalyticsPage = () => {
//   const [attendances, setAttendances] = useState([]);
//   const [shiftData, setShiftData] = useState([]);

//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     const fetchData = async (token) => {
//       try {
//         const res = await axios.get("http://localhost:3000/attendances", {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         setAttendances(res.data.data);
//       } catch (err) {
//         console.error("Gagal mengambil data:", err);
//       }
//     };
//     fetchData(token);
//   }, []);

//   useEffect(() => {
//     if (attendances.length > 0) {
//       const now = new Date();
//       const currentMonth = now.getMonth();
//       const currentYear = now.getFullYear();

//       // Filter hanya data bulan ini
//       const monthlyAttendances = attendances.filter((a) => {
//         const date = new Date(a.date);
//         return (
//           date.getMonth() === currentMonth && date.getFullYear() === currentYear
//         );
//       });

//       const groupedByShift = {};
//       monthlyAttendances.forEach((a) => {
//         const shiftName = a.user?.workShift?.name || "Tanpa Shift";
//         if (!groupedByShift[shiftName]) groupedByShift[shiftName] = [];
//         groupedByShift[shiftName].push(a);
//       });

//       const result = Object.entries(groupedByShift).map(([shift, records]) => {
//         const total = records.length;
//         const hadir = records.filter(
//           (r) => r.attendanceStatus === "Hadir"
//         ).length;
//         const terlambat = records.filter(
//           (r) => r.attendanceStatus === "Terlambat"
//         ).length;

//         const delays = records
//           .filter((r) => r.attendanceStatus === "Terlambat" && r.checkIn)
//           .map((r) => {
//             const shiftStart = new Date(
//               `${r.date}T${r.user.workShift.startTime}`
//             );
//             const actualIn = new Date(`${r.date}T${r.checkIn}`);
//             return Math.max(0, (actualIn - shiftStart) / 60000);
//           });
//         const avgDelay = delays.length
//           ? (delays.reduce((a, b) => a + b, 0) / delays.length).toFixed(1)
//           : 0;

//         const attendanceRate = ((hadir + terlambat) / total) * 100;

//         let status = "Bagus";
//         if (attendanceRate > 93 && avgDelay < 10) status = "Bagus Sekali";
//         else if (attendanceRate < 85) status = "Perlu Perbaikan";

//         // Warna & ikon
//         const color =
//           shift === "Pagi"
//             ? "#FFC300"
//             : shift === "Siang"
//             ? "#4169E1"
//             : "#8A2BE2";
//         const icon = shift === "Pagi" ? "☀️" : shift === "Siang" ? "🌤️" : "🌙";

//         const jamKerja =
//           shift === "Pagi"
//             ? "07:00 - 15:00"
//             : shift === "Siang"
//             ? "15:00 - 23:00"
//             : "23:00 - 07:00";

//         return {
//           shift,
//           jamKerja,
//           jumlahKaryawan: total,
//           tingkatKehadiran: `${attendanceRate.toFixed(1)}%`,
//           rataRataTerlambat: avgDelay,
//           status,
//           color,
//           icon,
//         };
//       });

//       setShiftData(result);
//     }
//   }, [attendances]);

//   const attendanceComparison = shiftData.map((item) => ({
//     name: item.shift,
//     value: item.tingkatKehadiran.replace("%", ""),
//   }));

//   const delayPattern = shiftData.map((item) => ({
//     name: item.shift,
//     value: item.rataRataTerlambat,
//   }));

//   return (
//     <div className="shift-analytics-page">
//       <div className="shift-analytics-container">
//         <h2>Analitik Shift Kerja (Bulan Ini)</h2>

//         <div className="summary-cards-grid">
//           {shiftData.map((data, index) => (
//             <ShiftSummaryCard
//               key={index}
//               shiftName={data.shift}
//               timeRange={data.jamKerja}
//               employeeCount={data.jumlahKaryawan}
//               attendanceRate={data.tingkatKehadiran}
//               avgDelay={data.rataRataTerlambat}
//               status={data.status}
//               icon={data.icon}
//               color={data.color}
//             />
//           ))}
//         </div>
//       </div>

//       <div className="charts-shift-grid">
//         <BarChart
//           title="Perbandingan Kehadiran Antar Shift"
//           data={attendanceComparison}
//           type="attendance"
//         />
//         <BarChart
//           title="Pola Keterlambatan per Shift"
//           data={delayPattern}
//           type="delay"
//         />
//       </div>

//       <DetailShiftTable data={shiftData} />
//     </div>
//   );
// };

// export default ShiftAnalyticsPage;
