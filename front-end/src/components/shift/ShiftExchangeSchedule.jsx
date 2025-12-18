import React, { useEffect, useState } from "react";
import axios from "axios";
import '../../style/ShiftSchedule.css';

const ShiftCell = ({ shift }) => (
  <div className={`shift-cell ${shift ? "filled" : "empty"}`}>
    {shift && shift.length > 0
      ? shift.map((s, i) => (
          <div
            key={i}
            className="shift-item"
            style={{ backgroundColor: s.color }}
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

const ScheduleRow = ({ staff, days }) => (
  <div className="schedule-row">
    <div className="staff-info">
      <div>
        <div className="staff-name">{staff.name}</div>
        <div className="staff-title">{staff.title}</div>
      </div>
    </div>
    {days.map((day) => (
      <ShiftCell key={day.key} shift={staff.shifts[day.key]} />
    ))}
  </div>
);

function CombinedShiftSchedule() {
  const token = localStorage.getItem("token");
  const [scheduleData, setScheduleData] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState("Semua");
  const [startDate, setStartDate] = useState(getMonday(new Date()));

  function getMonday(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  }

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

  //   const fetchData = async () => {
  //     try {
  //       const [shiftRes, exchangeRes] = await Promise.all([
  //         axios.get("http://localhost:3000/shifts", {
  //           headers: { Authorization: `Bearer ${token}` },
  //         }),
  //         axios.get("http://localhost:3000/all-shift-exchanges", {
  //           headers: { Authorization: `Bearer ${token}` },
  //         }),
  //       ]);

  //       const rawShifts = shiftRes.data.data || [];
  //       const rawExchanges = exchangeRes.data.data || [];
  //       const staffMap = {};

  //       // --- Mapping jadwal asli ---
  //       rawShifts.forEach((shift) => {
  //         const user = shift.user || {};
  //         const workShift = shift.workShift || {};
  //         const department = user.position?.division?.department?.name || "-";
  //         const profession = user.profession?.name || "-";

  //         if (!staffMap[user.id]) {
  //           staffMap[user.id] = {
  //             id: user.id,
  //             name: `${user.firstName} ${user.middleName || ""}`,
  //             title: profession,
  //             department,
  //             shifts: {},
  //           };
  //         }

  //         const date = new Date(shift.date);
  //         const key = `${date.toLocaleDateString("id-ID", {
  //           weekday: "long",
  //         })}_${date.getDate()}/${date.getMonth() + 1}`;

  //         if (!staffMap[user.id].shifts[key]) {
  //           staffMap[user.id].shifts[key] = [];
  //         }

  //         staffMap[user.id].shifts[key].push({
  //           type: workShift.name || "Shift",
  //           time: `${workShift.startTime} - ${workShift.endTime}`,
  //           color:
  //             workShift.name === "Pagi"
  //               ? "#FFF9C4"
  //               : workShift.name === "Siang"
  //               ? "#BBDEFB"
  //               : "#E1BEE7",
  //           swapped: false,
  //         });
  //       });

  //       // --- Gabungkan dengan data pertukaran ---
  //       rawExchanges.forEach((ex) => {
  //         const requester = ex.requester || {};
  //         const partner = ex.partner || {};
  //         const requesterShift = ex.requesterShift?.shiftDetail || {};
  //         const partnerShift = ex.partnerShift?.shiftDetail || {};

  //         const date = new Date(ex.requesterShift?.date);
  //         const key = `${date.toLocaleDateString("id-ID", {
  //           weekday: "long",
  //         })}_${date.getDate()}/${date.getMonth() + 1}`;

  //         // Untuk requester (yang menukar shift)
  //         if (staffMap[requester.id] && staffMap[requester.id].shifts[key]) {
  //           staffMap[requester.id].shifts[key] = [
  //             {
  //               originalType: requesterShift.name,
  //               originalTime: `${requesterShift.startTime} - ${requesterShift.endTime}`,
  //               type: partnerShift.name,
  //               time: `${partnerShift.startTime} - ${partnerShift.endTime}`,
  //               swapped: true,
  //               color: "#C8E6C9", // hijau muda menandakan pertukaran
  //             },
  //           ];
  //         }

  //         // Untuk partner (yang menerima shift)
  //         if (staffMap[partner.id] && staffMap[partner.id].shifts[key]) {
  //           staffMap[partner.id].shifts[key] = [
  //             {
  //               originalType: partnerShift.name,
  //               originalTime: `${partnerShift.startTime} - ${partnerShift.endTime}`,
  //               type: requesterShift.name,
  //               time: `${requesterShift.startTime} - ${requesterShift.endTime}`,
  //               swapped: true,
  //               color: "#FFECB3", // kuning muda untuk penerima shift
  //             },
  //           ];
  //         }
  //       });

  //       setScheduleData(Object.values(staffMap));
  //     } catch (err) {
  //       console.error("Gagal memuat data:", err);
  //     }
  //   };

  const fetchData = async () => {
    try {
      const [shiftRes, exchangeRes] = await Promise.all([
        axios.get("http://localhost:3000/shifts", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("http://localhost:3000/all-shift-exchanges", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const rawShifts = shiftRes.data.data || [];
      const rawExchanges = exchangeRes.data.data || [];
      const staffMap = {};

      // --- 1️⃣ Masukkan semua jadwal asli terlebih dahulu ---
      rawShifts.forEach((shift) => {
        const user = shift.user || {};
        const workShift = shift.workShift || {};
        const department = user.position?.division?.department?.name || "-";
        const profession = user.profession?.name || "-";

        if (!staffMap[user.id]) {
          staffMap[user.id] = {
            id: user.id,
            name: `${user.firstName} ${user.middleName || ""}`,
            title: profession,
            department,
            shifts: {},
          };
        }

        const date = new Date(shift.date);
        const key = `${date.toLocaleDateString("id-ID", {
          weekday: "long",
        })}_${date.getDate()}/${date.getMonth() + 1}`;

        if (!staffMap[user.id].shifts[key]) {
          staffMap[user.id].shifts[key] = [];
        }

        staffMap[user.id].shifts[key].push({
          type: workShift.name || "Shift",
          time: `${workShift.startTime.slice(0, 5)} - ${workShift.endTime.slice(
            0,
            5
          )}`,
          swapped: false,
          color:
            workShift.name === "Pagi"
              ? "#FFF9C4"
              : workShift.name === "Siang"
              ? "#BBDEFB"
              : "#E1BEE7",
        });
      });

      // --- 2️⃣ Tandai hasil pertukaran tanpa menghapus jadwal asli ---
      //   rawExchanges.forEach((ex) => {
      //     const requester = ex.requester || {};
      //     const partner = ex.partner || {};
      //     const requesterShift = ex.requesterShift?.shiftDetail || {};
      //     const partnerShift = ex.partnerShift?.shiftDetail || {};

      //     const reqDate = new Date(ex.requesterShift?.date);
      //     const partnerDate = new Date(ex.partnerShift?.date);

      //     const reqKey = `${reqDate.toLocaleDateString("id-ID", {
      //       weekday: "long",
      //     })}_${reqDate.getDate()}/${reqDate.getMonth() + 1}`;
      //     const partnerKey = `${partnerDate.toLocaleDateString("id-ID", {
      //       weekday: "long",
      //     })}_${partnerDate.getDate()}/${partnerDate.getMonth() + 1}`;

      //     // 🟥 Tandai shift requester (aslinya dicoret)
      //     if (staffMap[requester.id]?.shifts[reqKey]) {
      //       staffMap[requester.id].shifts[reqKey].push({
      //         originalType: requesterShift.name,
      //         originalTime: `${requesterShift.startTime} - ${requesterShift.endTime}`,
      //         swapped: "moved", // menandakan dipindah
      //         moveTo: partnerKey,
      //         color: "#FFCDD2",
      //       });
      //     }

      //     // 🟩 Tambahkan shift baru requester di tanggal pengganti
      //     if (!staffMap[requester.id].shifts[partnerKey]) {
      //       staffMap[requester.id].shifts[partnerKey] = [];
      //     }
      //     staffMap[requester.id].shifts[partnerKey].push({
      //       type: requesterShift.name,
      //       time: `${requesterShift.startTime} - ${requesterShift.endTime}`,
      //       swapped: "new",
      //       from: reqKey,
      //       color: "#C8E6C9",
      //     });

      //     // 🟧 Tandai shift partner (aslinya dicoret)
      //     if (staffMap[partner.id]?.shifts[partnerKey]) {
      //       staffMap[partner.id].shifts[partnerKey].push({
      //         originalType: partnerShift.name,
      //         originalTime: `${partnerShift.startTime} - ${partnerShift.endTime}`,
      //         swapped: "moved",
      //         moveTo: reqKey,
      //         color: "#FFE0B2",
      //       });
      //     }

      //     // 🟦 Tambahkan shift baru partner di tanggal requester
      //     if (!staffMap[partner.id].shifts[reqKey]) {
      //       staffMap[partner.id].shifts[reqKey] = [];
      //     }
      //     staffMap[partner.id].shifts[reqKey].push({
      //       type: partnerShift.name,
      //       time: `${partnerShift.startTime} - ${partnerShift.endTime}`,
      //       swapped: "new",
      //       from: partnerKey,
      //       color: "#FFF9C4",
      //     });
      //   });

      // --- 2️⃣ Tandai hasil pertukaran tanpa menghapus jadwal asli ---
      rawExchanges.forEach((ex) => {
        const requester = ex.requester || {};
        const partner = ex.partner || {};
        const requesterShift = ex.requesterShift?.shiftDetail || {};
        const partnerShift = ex.partnerShift?.shiftDetail || {};

        const reqDate = new Date(ex.requesterShift?.date);
        const partnerDate = new Date(ex.partnerShift?.date);

        const reqKey = `${reqDate.toLocaleDateString("id-ID", {
          weekday: "long",
        })}_${reqDate.getDate()}/${reqDate.getMonth() + 1}`;

        const partnerKey = `${partnerDate.toLocaleDateString("id-ID", {
          weekday: "long",
        })}_${partnerDate.getDate()}/${partnerDate.getMonth() + 1}`;

        // ✅ Pastikan requester dan partner sudah ada di staffMap
        if (!staffMap[requester.id]) {
          staffMap[requester.id] = {
            id: requester.id,
            name: `${requester.firstName || ""} ${requester.middleName || ""}`,
            title: requester.profession?.name || "-",
            department: requester.position?.division?.department?.name || "-",
            shifts: {},
          };
        }

        if (!staffMap[partner.id]) {
          staffMap[partner.id] = {
            id: partner.id,
            name: `${partner.firstName || ""} ${partner.middleName || ""}`,
            title: partner.profession?.name || "-",
            department: partner.position?.division?.department?.name || "-",
            shifts: {},
          };
        }

        // 🟥 Tandai shift requester (aslinya dicoret)
        if (!staffMap[requester.id].shifts[reqKey]) {
          staffMap[requester.id].shifts[reqKey] = [];
        }
        staffMap[requester.id].shifts[reqKey].push({
          originalType: requesterShift.name,
          originalTime: `${requesterShift.startTime.slice(
            0,
            5
          )} - ${requesterShift.endTime.slice(0, 5)}`,
          swapped: "moved",
          moveTo: partnerKey,
          color: "#FFCDD2",
        });

        // 🟩 Tambahkan shift baru requester di tanggal pengganti
        if (!staffMap[requester.id].shifts[partnerKey]) {
          staffMap[requester.id].shifts[partnerKey] = [];
        }
        staffMap[requester.id].shifts[partnerKey].push({
          type: requesterShift.name,
          time: `${requesterShift.startTime.slice(
            0,
            5
          )} - ${requesterShift.endTime.slice(0, 5)}`,
          swapped: "new",
          from: reqKey,
          color: "#C8E6C9",
        });

        // 🟧 Tandai shift partner (aslinya dicoret)
        if (!staffMap[partner.id].shifts[partnerKey]) {
          staffMap[partner.id].shifts[partnerKey] = [];
        }
        staffMap[partner.id].shifts[partnerKey].push({
          originalType: partnerShift.name,
          originalTime: `${partnerShift.startTime.slice(
            0,
            5
          )} - ${partnerShift.endTime.slice(0, 5)}`,
          swapped: "moved",
          moveTo: reqKey,
          color: "#FFE0B2",
        });

        // 🟦 Tambahkan shift baru partner di tanggal requester
        if (!staffMap[partner.id].shifts[reqKey]) {
          staffMap[partner.id].shifts[reqKey] = [];
        }
        staffMap[partner.id].shifts[reqKey].push({
          type: partnerShift.name,
          time: `${partnerShift.startTime.slice(
            0,
            5
          )} - ${partnerShift.endTime.slice(0, 5)}`,
          swapped: "new",
          from: partnerKey,
          color: "#FFF9C4",
        });
      });
      setScheduleData(Object.values(staffMap));
    } catch (err) {
      console.error("Gagal memuat data:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [startDate]);

  const filteredData =
    selectedDepartment === "Semua"
      ? scheduleData
      : scheduleData.filter((s) => s.department === selectedDepartment);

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
            <select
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

      <div className="schedule-table">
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
          filteredData.map((staff) => (
            <ScheduleRow key={staff.id} staff={staff} days={daysOfWeek} />
          ))
        ) : (
          <div className="no-data">Tidak ada data untuk filter ini</div>
        )}
      </div>
    </div>
  );
}

export default CombinedShiftSchedule;

// jangan dihapus dulu
// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import "../../style/ShiftSchedule.css";
// import AddShift from "../shift/AddShift";
// import EditShift from "../shift/EditShift";

// const ShiftCell = ({ shift }) => (
//   <div
//     className={`shift-cell ${shift ? "filled" : "empty"}`}
//     style={shift ? { backgroundColor: shift.color } : {}}
//   >
//     {shift && shift.length > 0
//       ? shift.map((s, i) => (
//           <div
//             key={i}
//             className="shift-item"
//             style={{ backgroundColor: s.color }}
//           >
//             {s.swapped ? (
//               <>
//                 <div className="shift-original">
//                   <s className="text-gray-500">{s.originalType}</s> →{" "}
//                   <span className="text-green-700 font-semibold">{s.type}</span>
//                 </div>
//                 <div className="shift-time">
//                   <s>{s.originalTime}</s> → {s.time}
//                 </div>
//               </>
//             ) : (
//               <>
//                 <div className="shift-type">{s.type}</div>
//                 <div className="shift-time">{s.time}</div>
//               </>
//             )}
//           </div>
//         ))
//       : "-"}
//   </div>
// );

// const ScheduleRow = ({ staff, days }) => (
//   <div className="schedule-row">
//     <div className="staff-info">
//       <div>
//         <div className="staff-name">{staff.name}</div>
//         <div className="staff-title">{staff.title}</div>
//       </div>
//     </div>
//     {days.map((day) => (
//       <ShiftCell key={day.key} shift={staff.shifts[day.key]} />
//     ))}
//   </div>
// );

// function ShiftExchangeSchedule() {
//   const token = localStorage.getItem("token");

//   const [scheduleData, setScheduleData] = useState([]);
//   const [departments, setDepartments] = useState([]);
//   const [professions, setProfessions] = useState([]);
//   const [selectedDepartment, setSelectedDepartment] = useState("Semua");
//   const [startDate, setStartDate] = useState(getMonday(new Date()));

//   const [addModal, setAddModal] = useState(false);
//   const [editModal, setEditModal] = useState({ show: false, id: null });

//   function getMonday(date) {
//     const d = new Date(date);
//     const day = d.getDay();
//     const diff = d.getDate() - day + (day === 0 ? -6 : 1);
//     return new Date(d.setDate(diff));
//   }

//   const generateWeekDays = (start) => {
//     const days = [];
//     for (let i = 0; i < 7; i++) {
//       const d = new Date(start);
//       d.setDate(start.getDate() + i);
//       const key = `${d.toLocaleDateString("id-ID", {
//         weekday: "long",
//       })}_${d.getDate()}/${d.getMonth() + 1}`;
//       days.push({
//         key,
//         label: d.toLocaleDateString("id-ID", { weekday: "short" }),
//         date: `${d.getDate()}/${d.getMonth() + 1}`,
//         isoDate: d.toISOString().split("T")[0],
//       });
//     }
//     return days;
//   };

//   const daysOfWeek = generateWeekDays(startDate);

//   const fetchDepartments = async () => {
//     try {
//       const res = await axios.get("http://localhost:3000/departments", {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       setDepartments(res.data.data || []);
//     } catch (error) {
//       console.error("Gagal memuat departemen:", error);
//     }
//   };

//   const fetchProfessions = async () => {
//     try {
//       const res = await axios.get("http://localhost:3000/professions", {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       setProfessions(res.data.data || []);
//     } catch (error) {
//       console.error("Gagal memuat posisi:", error);
//     }
//   };

//   const fetchSchedule = async () => {
//     try {
//       const res = await axios.get("http://localhost:3000/all-shift-exchanges", {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       const rawExchanges = res.data.data || [];
//       const staffMap = {};

//       rawExchanges.forEach((ex) => {
//         const requester = ex.requester || {};
//         const partner = ex.partner || {};
//         const requesterShift = ex.requesterShift?.shiftDetail || {};
//         const partnerShift = ex.partnerShift?.shiftDetail || {};

//         const requesterDept =
//           requester.position?.division?.department?.name || "-";
//         const requesterProfession = requester.profession?.name || "-";

//         if (!staffMap[requester.id]) {
//           staffMap[requester.id] = {
//             id: requester.id,
//             name: `${requester.firstName} ${requester.middleName || ""}`,
//             title: requesterProfession,
//             department: requesterDept,
//             avatarUrl:
//               requester.avatarUrl ||
//               "https://i.pravatar.cc/150?u=" + requester.id,
//             shifts: {},
//           };
//         }

//         const date = new Date(ex.requesterShift?.date);
//         const key = `${date.toLocaleDateString("id-ID", {
//           weekday: "long",
//         })}_${date.getDate()}/${date.getMonth() + 1}`;

//         if (!staffMap[requester.id].shifts[key]) {
//           staffMap[requester.id].shifts[key] = [];
//         }

//         staffMap[requester.id].shifts[key].push({
//           originalType: requesterShift.name || "Shift",
//           originalTime: `${requesterShift.startTime} - ${requesterShift.endTime}`,
//           type: partnerShift.name || requesterShift.name || "Shift",
//           time: `${partnerShift.startTime || requesterShift.startTime} - ${
//             partnerShift.endTime || requesterShift.endTime
//           }`,
//           swapped: !!partnerShift.name,
//           color:
//             requesterShift.name === "Pagi"
//               ? "#FFF9C4"
//               : requesterShift.name === "Siang"
//               ? "#BBDEFB"
//               : "#E1BEE7",
//         });
//       });

//       setScheduleData(Object.values(staffMap));
//       console.log("🔍 hasil mapping:", Object.values(staffMap));
//     } catch (error) {
//       console.error("Gagal memuat data shift:", error);
//     }
//   };

//   useEffect(() => {
//     fetchDepartments();
//     fetchProfessions();
//     fetchSchedule();
//   }, []);

//   useEffect(() => {
//     fetchSchedule();
//   }, [startDate]);

//   const filteredData =
//     selectedDepartment === "Semua"
//       ? scheduleData
//       : scheduleData.filter((staff) => staff.department === selectedDepartment);

//   return (
//     <div className="shift-schedule-container">
//       <div className="header-controls">
//         <div className="filter-group">
//           <div className="filter-item">
//             <label>Pilih Minggu</label>
//             <input
//               type="date"
//               value={startDate.toISOString().split("T")[0]}
//               onChange={(e) => setStartDate(new Date(e.target.value))}
//             />
//           </div>

//           <div className="filter-item">
//             <label>Departemen</label>
//             <select
//               value={selectedDepartment}
//               onChange={(e) => setSelectedDepartment(e.target.value)}
//             >
//               <option value="Semua">Semua Departemen</option>
//               {departments.map((dept) => (
//                 <option key={dept.id} value={dept.name}>
//                   {dept.name}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>

//         <button className="add-button" onClick={() => setAddModal(true)}>
//           Tambah Jadwal
//         </button>
//       </div>

//       <div className="schedule-table">
//         <div className="schedule-header">
//           <div className="staff-header">Tenaga Medis</div>
//           {daysOfWeek.map((day) => (
//             <div key={day.key} className="day-header">
//               <div className="day-label">{day.label}</div>
//               <div className="day-date">{day.date}</div>
//             </div>
//           ))}
//         </div>

//         {filteredData.length > 0 ? (
//           filteredData.map((staff) => (
//             <ScheduleRow key={staff.id} staff={staff} days={daysOfWeek} />
//           ))
//         ) : (
//           <div className="no-data">Tidak ada data untuk filter ini</div>
//         )}
//       </div>

//       <div className="legend-container">
//         <strong>Keterangan</strong>
//         <div className="legend-items">
//           <div className="legend-item">
//             <span className="legend-color pagi"></span>
//             Shift Pagi (07:00-15:00)
//           </div>
//           <div className="legend-item">
//             <span className="legend-color siang"></span>
//             Shift Siang (15:00-23:00)
//           </div>
//           <div className="legend-item">
//             <span className="legend-color malam"></span>
//             Shift Malam (23:00-07:00)
//           </div>
//           <div className="legend-item">
//             <span className="legend-icon">🔁</span>
//             Jadwal Hasil Pertukaran
//           </div>
//         </div>
//       </div>

//       {addModal && (
//         <div className="modal-overlay">
//           <div className="modal-content-wrapper">
//             <AddShift
//               onClose={() => setAddModal(false)}
//               onSuccess={() => {
//                 fetchSchedule();
//                 setAddModal(false);
//               }}
//             />
//           </div>
//         </div>
//       )}
//       {editModal.show && (
//         <div className="modal-overlay">
//           <div className="modal-content-wrapper">
//             <EditShift
//               id={editModal.id}
//               onClose={() => setEditModal({ show: false, id: null })}
//               onSuccess={() => {
//                 fetchSchedule();
//                 setEditModal({ show: false, id: null });
//               }}
//             />
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default ShiftExchangeSchedule;
