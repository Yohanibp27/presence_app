import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../style/Dashboard.css";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [attendances, setAttendances] = useState([]);
  const [totalUsers, setTotalUsers] = useState([]);
  const [presentToday, setPresentToday] = useState(0);
  const [lateToday, setLateToday] = useState(0);
  const [absentToday, setAbsentToday] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const checkSession = async () => {
      //   console.log("Token di localStorage:", token);
      if (!token) {
        console.warn("Token tidak ditemukan, silakan login.");
        navigate("/");
        return null;
      }

      try {
        const decoded = jwtDecode(token);
        console.log("Decoded token dashboard:", decoded);
        const now = Date.now() / 1000;

        if (decoded.exp < now) {
          console.warn("Token expired, silakan login ulang.");
          localStorage.removeItem("token");
          navigate("/");
          return;
        }

        const res = await axios.get("http://localhost:3000/stay", {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log("Token yang dikirim:", token);
        setUser(res.data.data);
        getUsersData(token);
      } catch (error) {
        console.error(
          "Gagal validasi token:",
          error.response?.data || error.message
        );
        localStorage.removeItem("token");
        navigate("/");
      }
    };

    checkSession();
  }, [navigate]);

  const getUsersData = async (token) => {
    getAttendances(token);
    getTotalUsers(token);
  };

  const getAttendances = async (token) => {
    try {
      const response = await axios.get("http://localhost:3000/attendances", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      //   setAttendances(response.data.data || []);

      // urutkan berdasarkan waktu checkIn paling baru
      const sorted = (response.data.data || []).sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      setAttendances(sorted.slice(0, 5));
    } catch (e) {
      console.error("Gagal ambil attendances:", e.response?.data || e.message);
    }
  };

  const getTotalUsers = async (token) => {
    try {
      const response = await axios.get("http://localhost:3000/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setTotalUsers(response.data.data.length || 0);
    } catch (e) {
      console.error("Gagal ambil total user:", e.response?.data || e.message);
    }
  };

  const calculateWorkDuration = (jamMasuk, jamPulang) => {
    if (!jamMasuk || !jamPulang) return "-";

    const masuk = new Date(`1970-01-01T${jamMasuk}`);
    const pulang = new Date(`1970-01-01T${jamPulang}`);

    // Kalau pulang lebih kecil dari masuk → berarti lewat tengah malam
    if (pulang < masuk) {
      pulang.setDate(pulang.getDate() + 1);
    }

    const diffMs = pulang - masuk;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return `${diffHours} jam ${diffMinutes} menit`;
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h2>Selamat Datang, {user ? user.middleName : "Admin"}</h2>
        <p>Kelola presensi karyawan dengan mudah dan efisien</p>
      </header>

      {/* Status Section */}
      <section className="status-section">
        <div className="status-card">
          <h3>{totalUsers}</h3>
          <p>Total Karyawan</p>
          <span className="badge plus">+{totalUsers}</span>
        </div>
        <div className="status-card">
          <h3>{presentToday}</h3>
          <p>Hadir Hari Ini</p>
          <span className="badge success">
            {totalUsers
              ? ((presentToday / totalUsers) * 100).toFixed(1) + "%"
              : "-"}
          </span>
        </div>
        <div className="status-card">
          <h3>{lateToday}</h3>
          <p>Terlambat</p>
          <span className="badge minus">
            {lateToday ? `-${lateToday}` : "0"}
          </span>
        </div>
        <div className="status-card">
          <h3>{absentToday}</h3>
          <p>Tidak Hadir</p>
          <span className="badge plus">+2</span>
        </div>
      </section>

      {/* Aksi Cepat */}
      {/* <section className="quick-actions">
        <h3 className="section-title">Aksi Cepat</h3>
        <div className="actions-grid">
          <Link className="action-card blue" to="/attendances">
            <h4>Presensi Manual</h4>
            <p>Catat presensi karyawan secara manual</p>
          </Link>
          <Link className="action-card green" to="/requests">
            <h4>Kelola Perizinan & Cuti</h4>
            <p>Lihat dan kelola riwayat perizinan & cuti</p>
          </Link>
          <Link className="action-card purple" to={"/users"}>
            <h4>Kelola Karyawan</h4>
            <p>Tambah, edit, dan kelola data karyawan</p>
          </Link>
          <Link className="action-card orange" to={"/reports"}>
            <h4>Laporan</h4>
            <p>Generate laporan presensi</p>
          </Link>
        </div>
      </section> */}

      <section className="latest-attendance">
        <header className="attendance-header">
          <h3>Presensi Terbaru</h3>
          <Link to="/attendances/history" className="view-all">
            Lihat Semua
          </Link>
        </header>

        {attendances.length === 0 ? (
          <div className="no-data">
            <span className="icon">📅</span>
            <h4>Belum ada data presensi</h4>
            <p>Data presensi karyawan akan muncul di sini</p>
          </div>
        ) : (
          <table className="attendance-table">
            <thead>
              <tr>
                <th>NIP</th>
                <th>Nama</th>
                <th>Departemen</th>
                <th>Masuk</th>
                <th>Keluar</th>
                <th>Jam Kerja</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendances.map((attend) => (
                <tr key={attend.id}>
                  <td>{attend.user?.nip}</td>
                  <td className="user-cell">
                    <span className="avatar">👤</span>
                    {[attend.user?.firstName, attend.user?.middleName]
                      .filter(Boolean)
                      .join(" ")}
                  </td>
                  <td>{attend.user?.position?.division?.department?.name}</td>
                  <td>{attend.checkIn || "-"}</td>
                  <td>{attend.checkOut || "-"}</td>
                  <td>
                    {calculateWorkDuration(attend.checkIn, attend.checkOut)}
                  </td>
                  <td>
                    <span
                      className={`status-badge ${attend.attendanceStatus.toLowerCase()}`}
                    >
                      {attend.attendanceStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
