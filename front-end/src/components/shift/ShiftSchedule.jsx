import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../style/ShiftSchedule.css";
import AddShift from "../shift/AddShift";
import EditShift from "../shift/EditShift";
import * as XLSX from "xlsx";

const ShiftCell = ({ shift, onClickShift }) => (
  <div
    className={`shift-cell ${shift ? "filled" : "empty"}`}
    style={shift ? { backgroundColor: shift.color } : {}}
  >
    {shift && shift.length > 0
      ? shift.map((s, i) => (
          <div
            key={i}
            className="shift-item"
            style={{ backgroundColor: s.color }}
            onClick={() => onClickShift(s)}
          >
            {s.swapped ? (
              <>
                <div className="shift-original">
                  <s className="text-gray-500">{s.originalType}</s> →{" "}
                  <span className="text-green-700 font-semibold">{s.type}</span>
                </div>
                <div className="shift-time">
                  <s>{s.originalTime}</s> → {s.time}
                </div>
              </>
            ) : (
              <>
                <div className="shift-type">{s.type}</div>
                <div className="shift-time">{s.time}</div>
              </>
            )}
          </div>
        ))
      : "-"}
  </div>
);

const ScheduleRow = ({ staff, days, onClickShift }) => (
  <div className="schedule-row">
    <div className="staff-info">
      {/* <img src={staff.avatarUrl} alt={staff.name} className="staff-avatar" /> */}
      <div>
        <div className="staff-name">{staff.name}</div>
        <div className="staff-title">{staff.title}</div>
      </div>
    </div>
    {days.map((day) => (
      <ShiftCell
        key={day.key}
        shift={staff.shifts[day.key]}
        onClickShift={onClickShift}
      />
    ))}
  </div>
);

function ShiftSchedule() {
  const token = localStorage.getItem("token");
  const [scheduleData, setScheduleData] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [professions, setProfessions] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState("Semua");
  const [startDate, setStartDate] = useState(getMonday(new Date()));
  const [addModal, setAddModal] = useState(false);
  const [editModal, setEditModal] = useState({ show: false, id: null });
  const [visibleCount, setVisibleCount] = useState(20);
  const [isOpen, setIsOpen] = useState(false);

  // Fungsi cari hari Senin di minggu berjalan
  function getMonday(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  }

  // Buat daftar 7 hari (Senin - Minggu)
  const generateWeekDays = (start) => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = `${d.toLocaleDateString("id-ID", {
        weekday: "long",
      })}_${d.getDate()}/${d.getMonth() + 1}`;
      days.push({
        key,
        label: d.toLocaleDateString("id-ID", { weekday: "short" }),
        date: `${d.getDate()}/${d.getMonth() + 1}`,
        isoDate: d.toISOString().split("T")[0],
      });
    }
    return days;
  };

  const daysOfWeek = generateWeekDays(startDate);

  //   // Navigasi antar minggu
  //   const handlePrevWeek = () => {
  //     const newDate = new Date(startDate);
  //     newDate.setDate(startDate.getDate() - 7);
  //     setStartDate(newDate);
  //   };

  //   const handleNextWeek = () => {
  //     const newDate = new Date(startDate);
  //     newDate.setDate(startDate.getDate() + 7);
  //     setStartDate(newDate);
  //   };

  // Ambil daftar departemen dari backend
  const fetchDepartments = async () => {
    try {
      const res = await axios.get("http://localhost:3000/departments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDepartments(res.data.data || []);
    } catch (error) {
      console.error("Gagal memuat departemen:", error);
    }
  };

  const fetchDivisions = async () => {
    try {
      const res = await axios.get("http://localhost:3000/divisions", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDivisions(res.data.data || []);
    } catch (error) {
      console.error("Gagal memuat divisi:", error);
    }
  };

  const fetchProfessions = async () => {
    try {
      const res = await axios.get("http://localhost:3000/professions", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfessions(res.data.data || []);
    } catch (error) {
      console.error("Gagal memuat posisi:", error);
    }
  };

  const fetchSchedule = async () => {
    try {
      const res = await axios.get("http://localhost:3000/shifts", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const rawShifts = res.data.data || [];
      const staffMap = {};

      rawShifts.forEach((shift) => {
        const user = shift.user || {};
        const workShift = shift.workShift || {};
        const department = user.position?.division?.department?.name || "-";
        const division = user.position?.division?.name || "-";
        const position = user.position?.name || "-";

        if (!staffMap[user.id]) {
          staffMap[user.id] = {
            id: user.id,
            name: `${user.firstName} ${user.middleName || ""}`,
            title: position,
            division: division,
            department: department,
            avatarUrl:
              user.avatarUrl || "https://i.pravatar.cc/150?u=" + user.id,
            shifts: {},
          };
        }

        const date = new Date(shift.date);
        const key = `${date.toLocaleDateString("id-ID", {
          weekday: "long",
        })}_${date.getDate()}/${date.getMonth() + 1}`;

        // HANYA TAMPIL 1 CARD SHIFT
        // staffMap[user.id].shifts[key] = {
        //   type: workShift.name || "Shift",
        //   time: `${workShift.startTime} - ${workShift.endTime}`,
        //   color:
        //     workShift.name === "Pagi"
        //       ? "#FFF9C4"
        //       : workShift.name === "Siang"
        //       ? "#BBDEFB"
        //       : "#E1BEE7",
        // };

        if (!staffMap[user.id].shifts[key]) {
          staffMap[user.id].shifts[key] = [];
        }

        // staffMap[user.id].shifts[key].push({
        //   type: workShift.name || "Shift",
        //   time: `${workShift.startTime} - ${workShift.endTime}`,
        //   color:
        //     workShift.name === "Pagi"
        //       ? "#FFF9C4"
        //       : workShift.name === "Siang"
        //       ? "#BBDEFB"
        //       : "#E1BEE7",
        // });

        staffMap[user.id].shifts[key].push({
          id: shift.id,
          originalType: shift.originalShift?.name || workShift.name || "Shift",
          originalTime: shift.originalShift
            ? `${shift.originalShift.startTime} - ${shift.originalShift.endTime}`
            : `${workShift.startTime.slice(0, 5)} - ${workShift.endTime.slice(
                0,
                5
              )}`,
          type: shift.swappedShift?.name || workShift.name || "Shift",
          time: shift.swappedShift
            ? `${shift.swappedShift.startTime} - ${shift.swappedShift.endTime}`
            : `${workShift.startTime.slice(0, 5)} - ${workShift.endTime.slice(
                0,
                5
              )}`,
          swapped: !!shift.swappedShift, // untuk deteksi apakah ini hasil tukar
          color:
            workShift.name === "Pagi"
              ? "#FFF9C4"
              : workShift.name === "Siang"
              ? "#BBDEFB"
              : "#E1BEE7",
        });
      });

      setScheduleData(Object.values(staffMap));
    } catch (error) {
      console.error("Gagal memuat data shift:", error);
    }
  };

  const exportToExcel = () => {
    if (!scheduleData || scheduleData.length === 0) {
      alert("Tidak ada data untuk diexport");
      return;
    }

    const firstDate = new Date(startDate);
    const year = firstDate.getFullYear();
    const month = firstDate.getMonth();
    const monthName = firstDate.toLocaleDateString("id-ID", { month: "long" });
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Baris 1 → Judul besar
    const row1 = [`Jadwal Shift Karyawan`];
    // Baris 2 → Nama bulan
    const row2 = Array(6).fill(""); // kolom: no, nama, dept, div, posisi, profesi
    row2.push(monthName); // bulan di atas tanggal

    // Baris 3 → Header tabel
    const header = [
      "No",
      "Nama Lengkap",
      "Departemen",
      "Divisi",
      "Posisi",
      "Profesi",
      ...Array.from({ length: daysInMonth }, (_, i) => `${i + 1}`),
    ];

    const rows = scheduleData.map((staff, index) => {
      const dayShifts = Array.from({ length: daysInMonth }, (_, i) => {
        const dateKey = `${new Date(year, month, i + 1).toLocaleDateString(
          "id-ID",
          { weekday: "long" }
        )}_${i + 1}/${month + 1}`;

        const shiftList = staff.shifts?.[dateKey];
        if (!shiftList || shiftList.length === 0) return "-";

        return shiftList[shiftList.length - 1].type; // Pagi/Siang/Malam
      });

      return [
        index + 1,
        staff.name,
        staff.department,
        staff.position?.division || "-",
        staff.position || "-",
        staff.title,
        ...dayShifts,
      ];
    });

    const worksheetData = [row1, row2, header, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(worksheetData);

    // MERGE Row 1 → seluruh kolom
    ws["!merges"] = [
      {
        s: { r: 0, c: 0 }, // row 1 col A
        e: { r: 0, c: 5 + daysInMonth }, // col terakhir
      },
      {
        // Merge nama bulan di row 2, kolom G → kolom terakhir
        s: { r: 1, c: 6 },
        e: { r: 1, c: 5 + daysInMonth },
      },
    ];

    ws["A1"].s = {
      font: { bold: true, sz: 16 },
      alignment: { horizontal: "center" },
    };

    ws["G2"].s = {
      font: { bold: true, sz: 14 },
      alignment: { horizontal: "center" },
    };

    for (let col = 6; col <= 5 + daysInMonth; col++) {
      const cell = XLSX.utils.encode_cell({ r: 2, c: col });
      ws[cell].s = {
        font: { bold: true },
        alignment: { horizontal: "center" },
      };
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Jadwal");
    XLSX.writeFile(wb, `Jadwal_${month + 1}-${year}.xlsx`);
  };

  const handleImportExcel = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const binaryStr = event.target.result;
      const workbook = XLSX.read(binaryStr, { type: "binary" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });

      console.log("DATA EXCEL:", data);
      alert("Import berhasil diproses (cek console.log)");
    };

    reader.readAsBinaryString(file);
  };

  useEffect(() => {
    fetchDepartments();
    fetchDivisions();
    fetchProfessions();
    fetchSchedule();
  }, []);

  useEffect(() => {
    fetchSchedule();
  }, [startDate]);

  // Filter berdasarkan departemen
  const filteredData =
    selectedDepartment === "Semua"
      ? scheduleData
      : scheduleData.filter((staff) => staff.department === selectedDepartment);

  const handleScroll = (e) => {
    const bottom =
      e.target.scrollHeight - e.target.scrollTop === e.target.clientHeight;

    if (bottom) {
      setVisibleCount((prev) => prev + 20); // load 20 data lagi
    }
  };
  const displayedData = filteredData.slice(0, visibleCount);

  return (
    <div className="shift-schedule-container">
      <div className="header-controls">
        <div className="filter-group">
          <div className="filter-item">
            <label>Pilih Minggu</label>
            <input
              type="date"
              value={startDate.toISOString().split("T")[0]}
              onChange={(e) => setStartDate(new Date(e.target.value))}
            />
          </div>

          <div className="filter-item">
            <label>Departemen</label>
            <div className={`custom-select ${isOpen ? "open" : ""}`}>
              <select
                onClick={() => setIsOpen(!isOpen)}
                onBlur={() => setIsOpen(false)}
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
              >
                <option value="Semua">Semua Departemen</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.name}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="action-buttons">
          <button
            type="button"
            className="add-button"
            onClick={() => setAddModal(true)}
          >
            Tambah Jadwal
          </button>

          {/* <div className="week-nav">
          <button onClick={handlePrevWeek}>← Minggu Sebelumnya</button>
          <button onClick={handleNextWeek}>Minggu Berikutnya →</button>
        </div> */}

          {/* <label className="import-button">
            Import Jadwal
            <input
              type="file"
              accept=".xlsx, .xls"
              style={{ display: "none" }}
              onChange={(e) => handleImportExcel(e)}
            />
          </label> */}

          <button
            type="button"
            className="import-button"
            onClick={() => document.getElementById("importFile").click()}
          >
            Import Jadwal
          </button>
          <input
            id="importFile"
            type="file"
            hidden
            accept=".xlsx"
            onChange={handleImportExcel}
          />
        </div>
      </div>

      <div className="schedule-table scrollable-table" onScroll={handleScroll}>
        <div className="schedule-header">
          <div className="staff-header">Tenaga Medis</div>
          {daysOfWeek.map((day) => (
            <div key={day.key} className="day-header">
              <div className="day-label">{day.label}</div>
              <div className="day-date">{day.date}</div>
            </div>
          ))}
        </div>

        {filteredData.length > 0 ? (
          //   filteredData.map((staff) => (
          //     <ScheduleRow key={staff.id} staff={staff} days={daysOfWeek} />
          //   ))
          filteredData.map((staff) => (
            <ScheduleRow
              key={staff.id}
              staff={staff}
              days={daysOfWeek}
              onClickShift={(shiftItem) =>
                setEditModal({ show: true, id: shiftItem.id })
              }
            />
          ))
        ) : (
          <div className="no-data">Tidak ada data untuk filter ini</div>
        )}
      </div>

      <div className="legend-container">
        <strong>Keterangan</strong>
        <div className="legend-items">
          <div className="legend-item">
            <span className="legend-color pagi"></span>
            Shift Pagi (07:00-15:00)
          </div>
          <div className="legend-item">
            <span className="legend-color siang"></span>
            Shift Siang (15:00-23:00)
          </div>
          <div className="legend-item">
            <span className="legend-color malam"></span>
            Shift Malam (23:00-07:00)
          </div>
          <div className="legend-item">
            <span className="legend-icon">🔁</span>
            Jadwal Hasil Pertukaran
          </div>

          <button
            type="button"
            className="export-button"
            onClick={exportToExcel}
          >
            Export Jadwal
          </button>
        </div>
      </div>

      {addModal && (
        <div className="modal-overlay">
          <div className="modal-content-wrapper">
            <AddShift
              onClose={() => setAddModal(false)}
              onSuccess={() => {
                fetchSchedule();
                setAddModal(false);
              }}
            />
          </div>
        </div>
      )}
      {editModal.show && (
        <div className="modal-overlay">
          <div className="modal-content-wrapper">
            <EditShift
              shiftId={editModal.id}
              onClose={() => setEditModal({ show: false, id: null })}
              onSuccess={() => {
                fetchSchedule();
                setEditModal({ show: false, id: null });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default ShiftSchedule;

{
  /* {shift ? (
      <>
        <div className="shift-type">{shift.type}</div>
        <div className="shift-time">{shift.time}</div>
      </>
    ) : (
      "-"
    )} */
}
{
  /* {shift && shift.length > 0
      ? shift.map((s, i) => (
          <div
            key={i}
            className="shift-item"
            style={{ backgroundColor: s.color }}
          >
            <div className="shift-type">{s.type}</div>
            <div className="shift-time">{s.time}</div>
          </div>
        ))
      : "-"} */
}
