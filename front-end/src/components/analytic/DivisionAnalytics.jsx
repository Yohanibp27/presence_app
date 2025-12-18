import React, { useEffect, useState } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import "../../style/DivisionAnalytics.css";

const ProgressBar = ({ percentage }) => {
  const width = parseFloat(percentage);
  return (
    <div className="progress-bar-container">
      <div
        className="progress-bar-fill"
        style={{
          width: `${width}%`,
          background: "#4caf50",
          height: "100%",
          borderRadius: 4,
        }}
      ></div>
    </div>
  );
};

const DivisionComparisonTable = ({ data }) => {
  const getStatusStyle = (status) => {
    switch (status) {
      case "Perlu Perbaikan":
        return {
          backgroundColor: "#FFDEDE",
          color: "#DC143C",
          border: "1px solid #FFCDCD",
        };
      case "Bagus":
        return {
          backgroundColor: "#FFF5E0",
          color: "#FF8C00",
          border: "1px solid #FFE6C7",
        };
      case "Bagus Sekali":
        return {
          backgroundColor: "#E6FFE6",
          color: "#32CD32",
          border: "1px solid #D9FFD9",
        };
      default:
        return {};
    }
  };

  const topTenData = [...data]
    .sort(
      (a, b) =>
        parseFloat(b.tingkatKehadiran.replace("%", "")) -
        parseFloat(a.tingkatKehadiran.replace("%", ""))
    )
    .slice(0, 10);

  return (
    <div className="table-card">
      <h2>Perbandingan Kehadiran per Divisi</h2>
      <table className="division-table">
        <thead>
          <tr>
            <th>Divisi</th>
            <th>Jumlah Karyawan</th>
            <th>Tingkat Kehadiran</th>
            <th>Rata-rata Keterlambatan</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {topTenData.map((row, index) => (
            <tr key={index}>
              <td className="division-name">
                <span className="division-icon">📄</span> {row.divisi}
              </td>
              <td>{row.jumlahKaryawan}</td>
              <td>
                <ProgressBar
                  percentage={row.tingkatKehadiran.replace("%", "")}
                />
                <span className="percentage-text">{row.tingkatKehadiran}</span>
              </td>
              <td>{row.rataRataKeterlambatan} menit</td>
              <td>
                <span
                  className="status-badge"
                  style={getStatusStyle(row.status)}
                >
                  {row.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const RankingCard = ({ title, data, type }) => (
  <div
    className={`ranking-card ${type === "best" ? "card-best" : "card-late"}`}
  >
    <h3>{title}</h3>
    <div className="ranking-list">
      {data.map((item, index) => (
        <div key={index} className={`ranking-item rank-${index + 1}`}>
          <div className="rank-number-box">{index + 1}</div>
          <div className="rank-details">
            <span className="rank-division-name">{item.divisi}</span>
            <span className="rank-employee-count">
              {item.jumlahKaryawan} karyawan
            </span>
          </div>
          <div className="rank-metric">
            <span className="rank-metric-value">{item.metricValue}</span>
            <span className="rank-metric-label">{item.metricLabel}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const DivisionAnalyticsPage = () => {
  const [divisionData, setDivisionData] = useState([]);
  const [bestDivisions, setBestDivisions] = useState([]);
  const [lateDivisions, setLateDivisions] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const decoded = jwtDecode(token);
    if (decoded.exp < Date.now() / 1000) {
      localStorage.removeItem("token");
      return;
    }

    fetchDivisionAnalytics(token);
  }, []);

  const fetchDivisionAnalytics = async (token) => {
    try {
      const [userRes, attendRes] = await Promise.all([
        axios.get("http://localhost:3000/users", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("http://localhost:3000/attendances", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const users = userRes.data.data.filter((u) => u.status === "Aktif");
      const attendances = attendRes.data.data || [];
      console.log("Users Aktif:", users);

      const divisionMap = {};
      users.forEach((u) => {
        const div = u.position?.division;
        if (!div) return;

        if (!divisionMap[div.id]) {
          divisionMap[div.id] = {
            divisi: div.name,
            jumlahKaryawan: 0,
            users: [],
          };
        }
        divisionMap[div.id].users.push(u);
        divisionMap[div.id].jumlahKaryawan++;
      });

      const analytics = Object.values(divisionMap)
        .map((d) => {
          if (!d.users.length) return null;

          const userAttendanceStats = d.users.map((u) => {
            //    perhari
            // const today = new Date().toISOString().split("T")[0]; // format YYYY-MM-DD
            // const userAttend = attendances.filter(
            //   (a) => Number(a.user.id) === Number(u.id) && a.date === today
            // );

            // per bulan
            const today = new Date();
            const currentYear = today.getFullYear();
            const currentMonth = today.getMonth(); // 0 = Januari, 1 = Februari, dst
            const userAttend = attendances.filter((a) => {
              const date = new Date(a.date);
              return (
                Number(a.user.id) === Number(u.id) &&
                date.getFullYear() === currentYear &&
                date.getMonth() === currentMonth
              );
            });

            // ambil semua di database
            // const userAttend = attendances.filter(
            //   (a) => Number(a.user.id) === Number(u.id)
            // );
            // const userAttend = attendances.filter(
            //   (a) => a.user && Number(a.user.id) === Number(u.id)
            // );
            // console.log("USER ATTEND:", userAttend);

            // const totalAttend = userAttend.length || 1;
            const totalAttend = userAttend.length;
            const hadirCount = userAttend.filter(
              (a) => a.attendanceStatus === "Hadir"
            ).length;
            const lateCount = userAttend.filter(
              (a) => a.attendanceStatus === "Terlambat"
            ).length;

            const userAttendancePercent = (hadirCount / totalAttend) * 100;
            const userLateMinutes = lateCount * 10;

            return { userAttendancePercent, userLateMinutes };
          });

          const totalUsers = d.users.length;
          const avgKehadiran =
            userAttendanceStats.reduce(
              (sum, u) => sum + u.userAttendancePercent,
              0
            ) / totalUsers;
          const avgKeterlambatan =
            userAttendanceStats.reduce((sum, u) => sum + u.userLateMinutes, 0) /
            totalUsers;

          let status = "Perlu Perbaikan";
          if (avgKehadiran >= 95) status = "Bagus Sekali";
          else if (avgKehadiran >= 90) status = "Bagus";

          return {
            divisi: d.divisi,
            jumlahKaryawan: totalUsers,
            tingkatKehadiran: avgKehadiran.toFixed(1),
            rataRataKeterlambatan: avgKeterlambatan.toFixed(1),
            status,
          };
        })
        .filter(Boolean);

      setDivisionData(analytics);

      // Top 3 terbaik & terlambat
      const sortedByAttendance = [...analytics].sort(
        (a, b) =>
          parseFloat(b.tingkatKehadiran) - parseFloat(a.tingkatKehadiran)
      );
      const sortedByLate = [...analytics].sort(
        (a, b) =>
          parseFloat(b.rataRataKeterlambatan) -
          parseFloat(a.rataRataKeterlambatan)
      );

      setBestDivisions(
        sortedByAttendance.slice(0, 3).map((d) => ({
          divisi: d.divisi,
          jumlahKaryawan: d.jumlahKaryawan,
          metricValue: `${d.tingkatKehadiran}%`,
          metricLabel: "kehadiran",
        }))
      );

      setLateDivisions(
        sortedByLate.slice(0, 3).map((d) => ({
          divisi: d.divisi,
          jumlahKaryawan: d.jumlahKaryawan,
          metricValue: `${d.rataRataKeterlambatan} menit`,
          metricLabel: "rata-rata terlambat",
        }))
      );
    } catch (err) {
      console.error(
        "Gagal memuat analitik divisi:",
        err.response?.data || err.message
      );
    }
  };

  return (
    <div className="division-analytics-page">
      <DivisionComparisonTable data={divisionData} />
      <div className="ranking-section">
        <RankingCard
          title="Top 3 Divisi Terbaik"
          data={bestDivisions}
          type="best"
        />
        <RankingCard
          title="Divisi dengan Keterlambatan Tertinggi"
          data={lateDivisions}
          type="late"
        />
      </div>
    </div>
  );
};

export default DivisionAnalyticsPage;
