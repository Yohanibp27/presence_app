import React, { useEffect, useState } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import "../../style/PresenceDashboard.css";
import MetricCard from "../../utils/MetricCard";
import BarChart from "../../utils/BarChart";

const SummaryCard = ({ status, value, percentage, iconColor, icon }) => {
  return (
    <div className="summary-card">
      <span className="summary-icon" style={{ color: iconColor }}>
        {icon}
      </span>
      <h4>{status}</h4>
      <div className="summary-body">
        <h2>{value}</h2>
        <p>{percentage}</p>
      </div>
    </div>
  );
};

const PresenceDashboard = () => {
  const [totalUsers, setTotalUsers] = useState(0);
  const [presentToday, setPresentToday] = useState(0);
  const [lateToday, setLateToday] = useState(0);
  const [absentToday, setAbsentToday] = useState(0);
  const [trendData, setTrendData] = useState([]);
  const [delayData, setDelayData] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const decoded = jwtDecode(token);
    if (decoded.exp < Date.now() / 1000) {
      localStorage.removeItem("token");
      return;
    }

    getDashboardData(token);
  }, []);

  const getDashboardData = async (token) => {
    try {
      const usersRes = await axios.get("http://localhost:3000/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Filter hanya user yang status-nya "Aktif"
      const activeUsers = usersRes.data.data.filter(
        (user) => user.status === "Aktif"
      );
      setTotalUsers(activeUsers.length);

      const attendRes = await axios.get("http://localhost:3000/attendances", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const attendances = attendRes.data.data || [];

      const today = new Date().toISOString().split("T")[0];
      const todayRecords = attendances.filter((a) => a.date === today);
      console.log("hari ini", today);
      console.log("log hari ini", todayRecords);

      const present = todayRecords.filter(
        (a) => a.attendanceStatus === "Hadir"
      ).length;
      const late = todayRecords.filter(
        (a) => a.attendanceStatus === "Terlambat"
      ).length;
      const absent = activeUsers.length - todayRecords.length;

      setPresentToday(present);
      setLateToday(late);
      setAbsentToday(absent);
      console.log("present", present);
      console.log("late", late);
      console.log("absent", absent);

      // --- tren harian ---
      const groupedByDate = {};
      attendances.forEach((a) => {
        if (!groupedByDate[a.date]) groupedByDate[a.date] = [];
        groupedByDate[a.date].push(a);
      });

      const sortedDates = Object.keys(groupedByDate).sort().slice(-5);
      const trend = sortedDates.map((date) => {
        const records = groupedByDate[date];
        const hadirCount = records.filter(
          (r) => r.attendanceStatus === "Hadir"
        ).length;
        const rate = (hadirCount / activeUsers.length) * 100;
        return { date, attendanceRate: rate.toFixed(1) };
      });
      setTrendData(trend);

      const delay = sortedDates.map((date) => {
        const records = groupedByDate[date];
        const lateCount = records.filter(
          (r) => r.attendanceStatus === "Terlambat"
        ).length;
        return { date, lateCount };
      });
      setDelayData(delay);
    } catch (error) {
      console.error(
        "Gagal ambil data dashboard:",
        error.response?.data || error.message
      );
    }
  };

  const todaySummary = [
    {
      status: "Hadir Tepat Waktu",
      value: presentToday,
      percentage: totalUsers
        ? `${((presentToday / totalUsers) * 100).toFixed(1)}%`
        : "0%",
      iconColor: "green",
      icon: "✅",
    },
    {
      status: "Terlambat",
      value: lateToday,
      percentage: totalUsers
        ? `${((lateToday / totalUsers) * 100).toFixed(1)}%`
        : "0%",
      iconColor: "orange",
      icon: "⏰",
    },
    {
      status: "Tidak Hadir",
      value: absentToday,
      percentage: totalUsers
        ? `${((absentToday / totalUsers) * 100).toFixed(1)}%`
        : "0%",
      iconColor: "red",
      icon: "❌",
    },
  ];

  const metricData = [
    {
      title: "Total Karyawan Aktif",
      value: totalUsers,
      change: "+0%",
      icon: "👤",
      color: "#8A2BE2",
    },
    {
      title: "Tingkat Kehadiran",
      value: totalUsers
        ? ((presentToday / totalUsers) * 100).toFixed(1) + "%"
        : "0%",
      change: "+0%",
      icon: "✅",
      color: "#32CD32",
    },
    {
      title: "Izin/Sakit/Tidak Hadir",
      value: absentToday,
      change: "-0%",
      icon: "📅",
      color: "#FF8C00",
    },
    {
      title: "Total Keterlambatan",
      value: lateToday,
      change: "-0%",
      icon: "⏰",
      color: "#DC143C",
    },
  ];

  return (
    <div className="dashboard-layout">
      <div className="metrics-grid">
        {metricData.map((data, index) => (
          <MetricCard
            key={index}
            title={data.title}
            value={data.value}
            percentageChange={data.change}
            icon={data.icon}
            color={data.color}
          />
        ))}
      </div>
      <hr />
      <div className="charts-grid">
        <BarChart
          title="Tren Kehadiran Harian"
          data={(trendData || []).map((d) => ({
            label: d.date || "-",
            value: d.attendanceRate || 0,
          }))}
          color="green"
        />
        <BarChart
          title="Pola Keterlambatan"
          data={(delayData || []).map((d) => ({
            label: d.date || "-",
            value: d.lateCount || 0,
          }))}
          color="red"
        />
      </div>
      <hr />
      <h2>Ringkasan Kehadiran Hari Ini</h2>
      <div className="summary-grid">
        {todaySummary.map((data, index) => (
          <SummaryCard
            key={index}
            status={data.status}
            value={data.value}
            percentage={data.percentage}
            iconColor={data.iconColor}
            icon={data.icon}
          />
        ))}
      </div>
    </div>
  );
};

export default PresenceDashboard;
