import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import AttendanceDetailModal from "./AttendanceDetailModal.jsx";
import EditAttendance from "./EditAttendance.jsx";
import "../../style/AttendHistory.css";

function AttendanceHistory() {
  const token = localStorage.getItem("token");
  const today = new Date().toISOString().split("T")[0];
  const endDate = new Date(new Date().setDate(new Date().getDate() + 7))
    .toISOString()
    .split("T")[0];

  const [attendance, setAttendance] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState("latest");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedAttendance, setSelectedAttendance] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const itemsPerPage = 5;

  const [filter, setFilter] = useState({
    karyawan: "semua",
    startDate: today,
    endDate: endDate,
  });

  const [status, setStatus] = useState({
    total: 0,
    hadir: 0,
    terlambat: 0,
    tidakHadir: 0,
  });
  const [departmentList, setdepartmentList] = useState([]);

  useEffect(() => {
    getAttendances();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get("http://localhost:3000/attendances", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = Array.isArray(res.data) ? res.data : res.data.data || [];

        setAttendance(data);

        // hitung statistik
        const total = data.length;
        const hadir = data.filter((d) => d.status === "Hadir").length;
        const terlambat = data.filter((d) => d.status === "Terlambat").length;
        const tidakHadir = data.filter(
          (d) => d.status === "Tidak Hadir"
        ).length;

        setStatus({ total, hadir, terlambat, tidakHadir });
      } catch (err) {
        console.error("Gagal ambil data presensi:", err.message);

        setAttendance([]);
      }
    };

    fetchData();
  }, [token]);

  useEffect(() => {
    const fetchDepartment = async () => {
      try {
        const res = await axios.get("http://localhost:3000/departments", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setdepartmentList(res.data.data || res.data);
      } catch (err) {
        console.error("Gagal memuat profesi:", err.message);
      }
    };

    fetchDepartment();
  }, [token]);

  const getAttendances = async () => {
    try {
      const response = await axios.get("http://localhost:3000/attendances", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setAttendance(response.data.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:3000/attendances/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      getAttendances();
      alert("Data presensi berhasil dihapus!");
    } catch (e) {
      console.error(e);
    }
  };

  // hitung jam kerja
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

  // Filter + sort data utama
  const filteredAttendance = attendance
    .filter((att) => {
      const fullName = [
        att.user?.firstName,
        att.user?.middleName,
        att.user?.lastName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const nip = att.user?.nip?.toLowerCase() || "";
      const dept =
        att.user?.position?.division?.department?.name?.toLowerCase() || "";

      const searchQuery = search.toLowerCase();

      const matchSearch =
        fullName.includes(searchQuery) ||
        nip.includes(searchQuery) ||
        dept.includes(searchQuery);

      const matchStatus =
        statusFilter === "all" || att.attendanceStatus === statusFilter;

      //   return matchSearch && matchStatus;
      //   const macthDepartment =
      //     filter.karyawan === "semua" || dept === filter.karyawan;

      const macthDepartment =
        filter.karyawan === "semua" ||
        dept.toLowerCase().trim() === filter.karyawan.toLowerCase().trim();

      // --- FILTER TANGGAL ---
      const attDate = new Date(att.date);
      const start = new Date(filter.startDate);
      const end = new Date(filter.endDate);
      const matchDate = attDate >= start && attDate <= end;

      return matchSearch && matchStatus && macthDepartment && matchDate;
    })
    .sort((a, b) => {
      if (sort === "latest") return new Date(b.date) - new Date(a.date);
      return new Date(a.date) - new Date(b.date);
    });

  const totalPages = Math.ceil(filteredAttendance.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredAttendance.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <div className="history-container">
      <div className="filter-card">
        <h3 className="title">Filter Riwayat</h3>
        <div className="filter-grid">
          <div>
            <label className="label">Departemen</label>
            <select
              className="input"
              value={filter.karyawan}
              onChange={(e) =>
                setFilter({ ...filter, karyawan: e.target.value })
              }
            >
              <option value="semua">Semua Departemen</option>
              {departmentList.map((department, index) => (
                <option key={index} value={department.name}>
                  {department.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Tanggal Mulai</label>
            <input
              type="date"
              className="input"
              value={filter.startDate}
              onChange={(e) =>
                setFilter({ ...filter, startDate: e.target.value })
              }
            />
          </div>
          <div>
            <label className="label">Tanggal Akhir</label>
            <input
              type="date"
              className="input"
              value={filter.endDate}
              onChange={(e) =>
                setFilter({ ...filter, endDate: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card total">
          {/* <h3>{status.total}</h3> */}
          <h3>{filteredAttendance.length}</h3>
          <p>Total Presensi</p>
          {/* <span className="icon">📅</span> */}
        </div>
        <div className="stat-card hadir">
          {/* <h3>
            {attendance.filter((a) => a.attendanceStatus === "Hadir").length}
          </h3> */}
          <h3>
            {
              filteredAttendance.filter((a) => a.attendanceStatus === "Hadir")
                .length
            }
          </h3>
          <p>Hadir</p>
          {/* <span className="icon">✔</span> */}
        </div>
        <div className="stat-card terlambat">
          {/* <h3>
            {
              attendance.filter((a) => a.attendanceStatus === "Terlambat")
                .length
            }
          </h3> */}
          <h3>
            {
              filteredAttendance.filter(
                (a) => a.attendanceStatus === "Terlambat"
              ).length
            }
          </h3>
          <p>Terlambat</p>
          {/* <span className="icon">⏰</span> */}
        </div>
        <div className="stat-card sakit-izin">
          <h3>
            {
              filteredAttendance.filter(
                (a) => a.attendanceStatus === "Sakit/Izin"
              ).length
            }
          </h3>
          <p>Sakit/Izin</p>
          {/* <span className="icon">⏰</span> */}
        </div>
        <div className="stat-card tidak-hadir">
          {/* <h3>
            {
              attendance.filter((a) => a.attendanceStatus === "Tidak Hadir")
                .length
            }
          </h3> */}
          <h3>
            {
              filteredAttendance.filter(
                (a) => a.attendanceStatus === "Tidak Hadir"
              ).length
            }
          </h3>
          <p>Tidak Hadir</p>
          {/* <span className="icon">❌</span> */}
        </div>
      </div>

      <div className="riwayat-card">
        <div className="table-header">
          <h3>Riwayat Presensi ({filteredAttendance.length})</h3>
          {/* <Link className="btn-excel" to={"/attendances/export"}>
            ⬇ Export Excel
          </Link> */}
        </div>
        <div className="table-filter">
          <input
            type="text"
            placeholder="Cari nama atau NIP karyawan..."
            value={search || ""}
            onChange={(e) => setSearch(e.target.value)}
            className="input"
          />
          <select
            className="input"
            value={statusFilter || "all"}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Semua Status</option>
            <option value="Hadir">Hadir</option>
            <option value="Terlambat">Terlambat</option>
            <option value="Tidak Hadir">Tidak Hadir</option>
            <option value="Sakit">Sakit</option>
            <option value="Izin">Izin</option>
          </select>
          <select
            className="input"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="latest">Tanggal Terbaru</option>
            <option value="oldest">Tanggal Terlama</option>
          </select>
        </div>

        <div className="table-container">
          {paginatedData.length === 0 ? (
            <table className="table is-striped is-fullwidth is-hoverable  userlist-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Karyawan</th>
                  <th>Masuk</th>
                  <th>Keluar</th>
                  <th>Jam Kerja</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan="7" style={{ textAlign: "center" }}>
                    <div className="no-data">
                      {/* <span className="icon">📅</span> */}
                      <h4>Belum ada data presensi</h4>
                      <p>Data presensi karyawan akan muncul di sini</p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          ) : (
            <>
              <table className="table is-striped is-fullwidth is-hoverable  userlist-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Karyawan</th>
                    <th>Masuk</th>
                    <th>Keluar</th>
                    <th>Jam Kerja</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map((attend, i) => (
                    <tr key={i}>
                      <td>{attend.date}</td>
                      <td>
                        <div className="user-info">
                          <div className="avatar">👤</div>
                          <div>
                            <p className="name">
                              {attend.user?.firstName} {attend.user?.middleName}
                            </p>
                            <span className="id">
                              {attend.user?.nip} -{" "}
                              {attend.user?.position?.division?.department.name}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>{attend.checkIn || "-"}</td>
                      <td>{attend.checkOut || "-"}</td>
                      <td>
                        {calculateWorkDuration(attend.checkIn, attend.checkOut)}
                      </td>
                      <td>
                        <span
                          className={`status-badge ${
                            attend.attendanceStatus === "Hadir"
                              ? "hadir"
                              : attend.attendanceStatus === "Terlambat"
                              ? "terlambat"
                              : attend.attendanceStatus === "Tidak Hadir"
                              ? "tidak-hadir"
                              : ["Sakit", "Izin"].includes(
                                  attend.attendanceStatus
                                )
                              ? "izin-sakit"
                              : ""
                          }`}
                        >
                          {attend.attendanceStatus}
                        </span>
                      </td>
                      <td>
                        <div className="action-btns">
                          <button
                            className="btn view"
                            onClick={() => setSelectedAttendance(attend)}
                          >
                            👁
                          </button>

                          <Link
                            className="btn edit"
                            onClick={() => setEditModal(attend.id)}
                          >
                            ✏
                          </Link>
                          <button
                            className="btn delete"
                            onClick={async () => {
                              if (
                                window.confirm(
                                  "Apakah Anda yakin ingin menghapus data presensi ini?"
                                )
                              ) {
                                await handleDelete(attend.id);
                              }
                            }}
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                  >
                    Prev
                  </button>
                  <span>
                    Halaman {currentPage} dari {totalPages}
                  </span>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      {selectedAttendance && (
        <AttendanceDetailModal
          data={selectedAttendance}
          onClose={() => setSelectedAttendance(null)}
        />
      )}
      {editModal && (
        <EditAttendance
          data={editModal}
          onClose={() => setEditModal(null)}
          onSuccess={() => {
            getAttendances();
            setEditModal(null);
          }}
        />
      )}
    </div>
  );
}

export default AttendanceHistory;
