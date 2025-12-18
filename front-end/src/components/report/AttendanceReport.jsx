import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../style/AttendanceReport.css";

const AttendanceReport = () => {
  const token = localStorage.getItem("token");
  const [attendances, setAttendances] = useState([]);
  const [users, setUsers] = useState([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 10;

  useEffect(() => {
    fetchData();
  }, [month, year]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const usersRes = await axios.get("http://localhost:3000/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const allUsers = usersRes.data.data || usersRes.data || [];
      setUsers(allUsers);

      const attRes = await axios.get(
        `http://localhost:3000/attendances?month=${month}&year=${year}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const allAttendances = attRes.data.data || [];
      setAttendances(allAttendances);
    } catch (e) {
      console.error("Gagal menampilkan data presensi", e);
      setAttendances([]);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // filter presensi user di bulan & tahun terpilih
  const summaryPerUser = users.reduce((acc, user) => {
    const userId = user.id;

    const presensiUser = attendances.filter((a) => {
      const attDate = new Date(a.date);
      return (
        a.user?.id === userId &&
        attDate.getMonth() + 1 === month &&
        attDate.getFullYear() === year
      );
    });

    acc[userId] = {
      name: [user.firstName, user.middleName].filter(Boolean).join(" "),
      hadir: presensiUser.filter((p) => p.attendanceStatus === "Hadir").length,
      terlambat: presensiUser.filter((p) => p.attendanceStatus === "Terlambat")
        .length,
      cuti: presensiUser.filter((p) => p.attendanceStatus === "Cuti").length,
      izin: presensiUser.filter((p) => p.attendanceStatus === "Izin").length,
      dinasLuar: presensiUser.filter((p) => p.attendanceStatus === "Dinas Luar")
        .length,
      tidakHadir: presensiUser.filter(
        (p) => p.attendanceStatus === "Tidak Hadir"
      ).length,
    };
    return acc;
  }, {});

  const userEntries = Object.entries(summaryPerUser);

  const filteredUsers = userEntries.filter(([_, data]) =>
    data.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  return (
    <div className="attendance-report-container">
      <div className="card">
        <h2>Laporan Data Presensi</h2>
        <div className="filter">
          <label>
            Cari Nama Karyawan:
            <input
              type="text"
              placeholder="Cari nama karyawan..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </label>
          <label>
            Bulan:
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tahun:
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            />
          </label>
        </div>

        {loading ? (
          <div className="loading-wrapper">
            <div className="spinner"></div>
            <p>Memuat data...</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table className="table is-striped is-fullwidth is-hoverable  userlist-table">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Nama</th>
                    <th>Hadir</th>
                    <th>Terlambat</th>
                    <th>Cuti</th>
                    <th>Izin</th>
                    <th>Dinas Luar</th>
                    <th>Tidak Hadir</th>
                  </tr>
                </thead>
                <tbody>
                  {currentUsers.map(([userId, data], index) => (
                    <tr key={userId}>
                      <td>{indexOfFirstUser + index + 1}</td>
                      <td>{data.name}</td>
                      <td>{data.hadir}</td>
                      <td>{data.terlambat}</td>
                      <td>{data.cuti}</td>
                      <td>{data.izin}</td>
                      <td>{data.dinasLuar}</td>
                      <td>{data.tidakHadir}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AttendanceReport;
