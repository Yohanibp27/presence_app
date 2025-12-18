import axios from "axios";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AddAttendance from "./AddAttendance";
import AttendanceDetailModal from "./AttendanceDetailModal";
import "../../style/AttendanceList.css";

const getTodayDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const AttendanceList = () => {
  const [attendance, setAttendance] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedData, setSelectedData] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    getAttendances();
  }, []);

  const getAttendances = async () => {
    try {
      const response = await axios.get("http://localhost:3000/attendances", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      // tampil semua
      //   setAttendance(response.data.data || []);

      const sorted = (response.data.data || []).sort((a, b) => {
        const dateA = new Date(`${a.date} ${a.checkIn || "00:00:00"}`);
        const dateB = new Date(`${b.date} ${b.checkIn || "00:00:00"}`);
        return dateB - dateA;
      });

      setAttendance(sorted.slice(0, 10));
    } catch (e) {
      console.error(e);
    }
  };

  //   const handleDelete = async (id) => {
  //     try {
  //       await axios.delete(`http://localhost:3000/attendances/${id}`, {
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //         },
  //       });
  //       getAttendances();
  //     } catch (e) {
  //       console.error(e);
  //     }
  //   };

  const handleShow = (data) => {
    setSelectedData(data);
  };

  const handleCloseModal = () => {
    setSelectedData(null);
  };

  const todayDate = getTodayDate();
  const filteredAttendance = attendance.filter((att) => {
    const matchDate = att.date === todayDate;

    if (!matchDate) return false;

    const fullName = [
      att.user?.firstName,
      att.user?.middleName,
      att.user?.lastName,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    const nip = att.user?.nip?.toLowerCase() || "";
    const searchQuery = search.toLowerCase();
    const matchSearch =
      fullName.includes(searchQuery) || nip.includes(searchQuery);

    const matchStatus =
      statusFilter === "all" || att.attendanceStatus === statusFilter;

    return matchSearch && matchStatus;
  });

  return (
    <div className="attendance-container">
      <section className="status-section">
        <div className="status-card total">
          <div>
            <h3>{filteredAttendance.length}</h3>
            <p>Total Presensi</p>
          </div>
          {/* <div className="icon">👤</div> */}
        </div>
        <div className="status-card hadir">
          <div>
            <h3>
              {
                filteredAttendance.filter((a) => a.attendanceStatus === "Hadir")
                  .length
              }
            </h3>
            <p>Hadir</p>
          </div>
        </div>
        <div className="status-card terlambat">
          <div>
            <h3>
              {
                filteredAttendance.filter(
                  (a) => a.attendanceStatus === "Terlambat"
                ).length
              }
            </h3>
            <p>Terlambat</p>
          </div>
        </div>
        <div className="status-card sakit-izin">
          <div>
            <h3>
              {
                filteredAttendance.filter((a) =>
                  ["Sakit", "Izin"].includes(a.attendanceStatus)
                ).length
              }
            </h3>
            <p>Sakit/Izin</p>
          </div>
        </div>
        <div className="status-card tidak-hadir">
          <div>
            <h3>
              {
                filteredAttendance.filter(
                  (a) => a.attendanceStatus === "Tidak Hadir"
                ).length
              }
            </h3>
            <p>Tidak Hadir</p>
          </div>
        </div>
      </section>

      <div className="attend-container">
        <div className="form-attend">
          <AddAttendance />
        </div>
        <div className="list-attend">
          <div className="list-header">
            <h2 className="title">
              Daftar Presensi Hari Ini ({filteredAttendance.length})
            </h2>
            <Link to="/attendances/history" className="view-all">
              Lihat Semua
            </Link>
          </div>

          <div className="filter-bar">
            <input
              type="text"
              placeholder="Cari nama atau NIP karyawan..."
              className="input"
              value={search || ""}
              onChange={(e) => setSearch(e.target.value)}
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
          </div>
          {filteredAttendance.length === 0 ? (
            <div className="empty-state">
              {/* <div className="icon">📅</div> */}
              <p className="empty-title">Belum ada data presensi</p>
              <p className="empty-desc">
                Data presensi karyawan akan muncul di sini
              </p>
            </div>
          ) : (
            <div className="show-attendance">
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Karyawan</th>
                    <th>Masuk</th>
                    <th>Keluar</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAttendance.map((attend) => (
                    <tr key={attend.id}>
                      <td>{attend.date}</td>
                      <td>
                        {[attend.user?.firstName, attend.user?.middleName]
                          .filter(Boolean)
                          .join(" ")}
                      </td>
                      <td>{attend.checkIn || "-"}</td>
                      <td>{attend.checkOut || "-"}</td>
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
                        <div className="action-buttons">
                          {/* <Link
                            to={`/attendance/edit/${attend.id}`}
                            className="btn-edit"
                          >
                            Edit
                          </Link> */}
                          {/* <button
                            className="btn-delete"
                            onClick={() => handleDelete(attend.id)}
                          >
                            Delete
                          </button> */}
                          <button
                            className="btn view"
                            onClick={() => handleShow(attend)}
                          >
                            👁
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      {selectedData && (
        <AttendanceDetailModal data={selectedData} onClose={handleCloseModal} />
      )}
    </div>
  );
};

export default AttendanceList;
