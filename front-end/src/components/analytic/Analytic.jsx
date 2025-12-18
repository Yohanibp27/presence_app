import React, { useEffect, useState } from "react";
import axios from "axios";
import MetricCard from "../../utils/MetricAnalytic";
import BarChart from "../../utils/BarAnalytic";
import SummaryCard from "../../utils/SummaryAnalytic";
import "../../style/Analytic.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faClock,
  faCircleCheck,
  faBan,
} from "@fortawesome/free-solid-svg-icons";

const Analytic = () => {
  const [presenceData, setPresenceData] = useState({
    hadir: 0,
    terlambat: 0,
    izin: 0,
    tidakHadir: 0,
  });

  const [chartData, setChartData] = useState([]);
  const [totalKaryawan, setTotalKaryawan] = useState(0);
  const [newEmployeesThisMonth, setNewEmployeesThisMonth] = useState(0);

  const [attendanceRate, setAttendanceRate] = useState({
    hadirRate: 0,
    terlambatRate: 0,
    tidakHadirRate: 0,
  });

  const [lateCount, setLateCount] = useState(0);

  useEffect(() => {
    fetchEmployees();
    fetchData();
  }, []);

  const user = JSON.parse(localStorage.getItem("user")) || {
    middleName: "Admin",
  };

  const fetchEmployees = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:3000/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const employees = res.data.data;

      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      const newlyAdded = employees.filter((user) => {
        const createdDate = new Date(user.createdAt);
        return (
          createdDate.getMonth() === currentMonth &&
          createdDate.getFullYear() === currentYear
        );
      });

      setNewEmployeesThisMonth(newlyAdded.length);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchData = async () => {
    const token = localStorage.getItem("token");

    try {
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      const attendanceRes = await axios.get(
        "http://localhost:3000/attendances",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const raw = attendanceRes.data.data;

      const thisMonth = raw.filter((item) => {
        const date = new Date(item.date);
        return (
          date.getMonth() === currentMonth && date.getFullYear() === currentYear
        );
      });

      const summary = {
        hadir: thisMonth.filter((d) => d.attendanceStatus === "Hadir").length,
        terlambat: thisMonth.filter((d) => d.attendanceStatus === "Terlambat")
          .length,
        izin: thisMonth.filter((d) => d.attendanceStatus === "Izin").length,
        tidakHadir: thisMonth.filter(
          (d) => d.attendanceStatus === "Tidak Hadir"
        ).length,
      };

      setPresenceData(summary);

      const totalAbsensi = thisMonth.length;
      const tidakHadirTotal = summary.izin + summary.tidakHadir;

      const hadirRate =
        totalAbsensi > 0
          ? ((summary.hadir / totalAbsensi) * 100).toFixed(2)
          : 0;

      const terlambatRate =
        totalAbsensi > 0
          ? ((summary.terlambat / totalAbsensi) * 100).toFixed(2)
          : 0;

      const tidakHadirRate =
        totalAbsensi > 0
          ? ((tidakHadirTotal / totalAbsensi) * 100).toFixed(2)
          : 0;

      setAttendanceRate({
        hadirRate,
        terlambatRate,
        tidakHadirRate,
      });

      setLateCount(summary.terlambat);

      const monthly = {};
      thisMonth.forEach((item) => {
        const date = new Date(item.date);
        const month = date.toLocaleString("id-ID", { month: "short" });
        if (!monthly[month]) monthly[month] = { hadir: 0 };
        if (item.attendanceStatus === "Hadir") monthly[month].hadir++;
      });

      const chart = Object.keys(monthly).map((month) => ({
        label: month,
        value: monthly[month].hadir,
      }));

      setChartData(chart);

      const employeeRes = await axios.get("http://localhost:3000/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const employees = employeeRes.data.data;

      const employeesThisMonth = employees.filter((u) => {
        const created = new Date(u.createdAt);
        return (
          created.getMonth() === currentMonth &&
          created.getFullYear() === currentYear
        );
      });

      setTotalKaryawan(employees.filter((u) => u.status === "Aktif").length);

      setNewEmployeesThisMonth(employeesThisMonth.length);
    } catch (err) {
      console.error("Error fetching dashboard:", err);
    }
  };

  return (
    <div className="presence-dashboard-page">
      <header className="admin-header">
        <h2>Selamat Datang, {user ? user.middleName : "Admin"}</h2>
        <p>Kelola presensi karyawan dengan mudah dan efisien</p>
      </header>

      <section className="status-section">
        <div className="status-card">
          <h3>{totalKaryawan}</h3>
          <p>Total Karyawan Aktif</p>
          <span className="badge plus">+{newEmployeesThisMonth}</span>
        </div>

        <div className="status-card">
          <h3>{attendanceRate.hadirRate}%</h3>
          <p>Tingkat Kehadiran</p>
          <span className="badge success">{attendanceRate.hadirRate}%</span>
        </div>

        <div className="status-card">
          <h3>{lateCount}</h3>
          <p>Total Keterlambatan</p>
          <span className="badge minus">{lateCount}</span>
        </div>

        <div className="status-card">
          <h3>{presenceData.izin + presenceData.tidakHadir}</h3>
          <p>Izin/Sakit/Tidak Hadir</p>
          <span className="badge plus">
            +{presenceData.izin + presenceData.tidakHadir}
          </span>
        </div>
      </section>
      {/* <div className="presence-cards-grid">
        <MetricCard title="Hadir" value={presenceData.hadir} />
        <MetricCard title="Terlambat" value={presenceData.terlambat} />
        <MetricCard title="Izin" value={presenceData.izin} />
        <MetricCard title="Tidak Hadir" value={presenceData.tidakHadir} />
      </div> */}

      <div className="presence-chart-wrapper">
        <BarChart title="Rekap Presensi Bulanan" data={chartData} />
      </div>

      <div className="presence-summary-wrapper">
        <SummaryCard
          status="Hadir Tepat Waktu"
          value={presenceData.hadir}
          percentage={`${attendanceRate.hadirRate}%`}
          icon={<FontAwesomeIcon icon={faCircleCheck} />}
        />
        <SummaryCard
          status="Terlambat"
          value={presenceData.terlambat}
          percentage={`${attendanceRate.terlambatRate}%`}
          icon={<FontAwesomeIcon icon={faClock} />}
        />
        <SummaryCard
          status="Tidak Hadir"
          value={presenceData.izin + presenceData.tidakHadir}
          percentage={`${attendanceRate.tidakHadirRate}%`}
          icon={<FontAwesomeIcon icon={faBan} />}
        />
      </div>
    </div>
  );
};

export default Analytic;
