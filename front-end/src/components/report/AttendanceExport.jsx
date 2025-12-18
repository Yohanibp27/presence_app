import React, { useState, useEffect } from "react";
import { Table, Button, Input } from "reactstrap";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import axios from "axios";
import "../../style/AttendanceExport.css";

const AttendanceExport = () => {
  const token = localStorage.getItem("token");
  const [attendances, setAttendances] = useState([]);
  const [filteredAttendances, setFilteredAttendances] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 10;

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAttendances();
  }, [token]);

  const getAttendances = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        "http://localhost:3000/attendances",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
        {
          withCredentials: true,
        }
      );
      const data = response.data.data || [];
      setAttendances(data);
      setFilteredAttendances(data);
    } catch (e) {
      console.error("Gagal ambil data attendances:", e);
    } finally {
      setLoading(false);
    }
  };

  const filterByDate = () => {
    if (!startDate && !endDate) {
      setFilteredAttendances(attendances);
      setCurrentPage(1);
      return;
    }

    const filtered = attendances.filter((att) => {
      const attDate = new Date(att.date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && end) return attDate >= start && attDate <= end;
      if (start) return attDate >= start;
      if (end) return attDate <= end;
      return true;
    });

    setFilteredAttendances(filtered);
    setCurrentPage(1);
  };

  const exportToExcel = () => {
    const data = attendances.map((attend) => ({
      Tanggal: attend.date,
      NIP: attend.user?.nip,
      Nama: [attend.user?.firstName, attend.user?.middleName]
        .filter(Boolean)
        .join(" "),
      Departemen: attend.user?.position?.division?.department?.name,
      Divsi: attend.user?.position?.division?.name,
      Jabatan: attend.user?.position?.name,
      Profesi: attend.user?.profession?.name,
      Masuk: attend.checkIn || "-",
      Keluar: attend.checkOut || "-",
      Jam_Kerja: "",
      Keterlambatan: "",
      Status: attend.attendanceStatus,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Presensi");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const fileData = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });
    saveAs(fileData, `presensi_${new Date().toISOString().split("T")[0]}.xlsx`);
  };

  const exportToCSV = () => {
    const data = attendances.map((attend) => ({
      Tanggal: attend.date,
      NIP: attend.user?.nip,
      Nama: [attend.user?.firstName, attend.user?.middleName]
        .filter(Boolean)
        .join(" "),
      Departemen: attend.user?.position?.division?.department?.name,
      Divisi: attend.user?.position?.divisi?.name,
      Jabatan: attend.user?.position?.name,
      Profesi: attend.user?.profession?.name,
      Masuk: attend.checkIn || "-",
      Keluar: attend.checkOut || "-",
      Jam_Kerja: "",
      Keterlambatan: "",
      Status: attend.attendanceStatus,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const csv = XLSX.utils.sheet_to_csv(worksheet);

    const fileData = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(fileData, `presensi_${new Date().toISOString().split("T")[0]}.csv`);
  };

  const calculateWorkDuration = (jamMasuk, jamPulang) => {
    if (!jamMasuk || !jamPulang) return "-";

    const masuk = new Date(`1970-01-01T${jamMasuk}`);
    const pulang = new Date(`1970-01-01T${jamPulang}`);

    if (pulang < masuk) pulang.setDate(pulang.getDate() + 1);

    const diffMs = pulang - masuk;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return `${diffHours} jam ${diffMinutes} menit`;
  };

  const calculateLate = (jamMasuk, jamKerjaMulai = "08:00") => {
    if (!jamMasuk) return "-";

    const masuk = new Date(`1970-01-01T${jamMasuk}`);
    const start = new Date(`1970-01-01T${jamKerjaMulai}`);

    if (masuk <= start) return "-";

    const diffMs = masuk - start;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return `${diffHours} jam ${diffMinutes} menit`;
  };

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentAttendances = filteredAttendances.slice(
    indexOfFirstUser,
    indexOfLastUser
  );
  const totalPages = Math.ceil(filteredAttendances.length / usersPerPage);

  return (
    <div className="attendance-report-container">
      <div className="card">
        <h2>Data Presensi</h2>
        <div className="filter-container">
          <label>Tanggal Mulai</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <span className="filter-separator">s/d</span>
          <label>Tanggal Akhir</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <button
            className="button is-info"
            color="info"
            onClick={filterByDate}
          >
            Filter
          </button>
          <button
            className="button reset"
            onClick={() => {
              setStartDate("");
              setEndDate("");
              setFilteredAttendances(attendances);
              setCurrentPage(1);
            }}
          >
            Reset
          </button>
        </div>

        <div className="export-buttons">
          <button
            className="button is-danger"
            color="success"
            onClick={exportToExcel}
          >
            Export Excel
          </button>
          <button color="primary" onClick={exportToCSV}>
            Export CSV
          </button>
        </div>
        {/* <div className="table-container"> */}
        <table
          bordered
          hover
          responsive
          // className="table is-striped is-fullwidth is-hoverable  userlist-table"
        >
          {/* <thead>
            <tr>
              <th>No</th>
              <th>Tanggal</th>
              <th>NIP</th>
              <th>Nama</th>
              <th>Jabatan</th>
              <th>Masuk</th>
              <th>Keluar</th>
              <th>Jam Kerja</th>
              <th>Keterlambatan</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {currentAttendances.length === 0 ? (
              <tr>
                <td colSpan="10" className="text-center">
                  Belum ada data
                </td>
              </tr>
            ) : (
              currentAttendances.map((attend, id) => (
                <tr key={attend.id}>
                  <td>{indexOfFirstUser + id + 1}</td>
                  <td>{attend.date}</td>
                  <td>{attend.user?.nip}</td>
                  <td>
                    {[attend.user?.firstName, attend.user?.middleName]
                      .filter(Boolean)
                      .join(" ")}
                  </td>
                  <td>{attend.user?.position?.name}</td>
                  <td>{attend.checkIn || "-"}</td>
                  <td>{attend.checkOut || "-"}</td>
                  <td>
                    {calculateWorkDuration(attend.checkIn, attend.checkOut)}
                  </td>
                  <td>{calculateLate(attend.checkIn)}</td>
                  <td>{attend.attendanceStatus}</td>
                </tr>
              ))
            )}
          </tbody> */}
        </table>
        {/* </div> */}

        {/* <div className="pagination d-flex justify-content-end align-items-center gap-2 mt-2">
          <Button
            size="sm"
            onClick={handlePrevPage}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span>
            Halaman {currentPage} dari {totalPages}
          </span>
          <Button
            size="sm"
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div> */}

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
                    <th>Tanggal</th>
                    <th>NIP</th>
                    <th>Nama</th>
                    <th>Jabatan</th>
                    <th>Masuk</th>
                    <th>Keluar</th>
                    <th>Jam Kerja</th>
                    <th>Keterlambatan</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {currentAttendances.map((attend, id) => (
                    <tr key={attend.id}>
                      <td>{indexOfFirstUser + id + 1}</td>
                      <td>{attend.date}</td>
                      <td>{attend.user?.nip}</td>
                      <td>
                        {[attend.user?.firstName, attend.user?.middleName]
                          .filter(Boolean)
                          .join(" ")}
                      </td>
                      <td>{attend.user?.position?.name}</td>
                      <td>{attend.checkIn || "-"}</td>
                      <td>{attend.checkOut || "-"}</td>
                      <td>
                        {calculateWorkDuration(attend.checkIn, attend.checkOut)}
                      </td>
                      <td>{calculateLate(attend.checkIn)}</td>
                      <td>{attend.attendanceStatus}</td>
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
  );
};

export default AttendanceExport;
