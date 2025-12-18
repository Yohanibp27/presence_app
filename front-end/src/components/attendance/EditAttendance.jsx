import { useState, useEffect } from "react";
import axios from "axios";
import "../../style/EditAttendance.css";

const EditAttendance = ({ data, onClose, onSuccess }) => {
  const token = localStorage.getItem("token");

  const [attendance, setAttendance] = useState({
    id: "",
    user: {},
    firstName: "",
    middleName: "",
    lastName: "",
    nip: "",
    date: "",
    checkIn: "",
    checkOut: "",
    checkInLocation: "",
    checkOutLocation: "",
    tolerance: "",
    attendanceStatus: "",
    notes: "",
  });

  useEffect(() => {
    if (data) getAttendanceById();
  }, [data]);

  const getAttendanceById = async () => {
    try {
      const response = await axios.get(
        `http://localhost:3000/attendances/${data}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const attend = response.data.data;
      setAttendance({
        checkIn: attend.checkIn,
        checkOut: attend.checkOut,
        checkInLocation: attend.checkInLocation,
        checkOutLocation: attend.checkOutLocation,
        attendanceStatus: attend.attendanceStatus,
        notes: attend.notes,
        date: attend.date,
        user: attend.user ?? {},
        id: attend.id,
      });
    } catch (e) {
      console.log(e);
    }
  };

  const handleChange = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `http://localhost:3000/attendances/${data}`,
        {
          date: attendance.date,
          checkIn: attendance.checkIn,
          checkOut: attendance.checkOut,
          checkInLocation: attendance.checkInLocation,
          checkOutLocation: attendance.checkOutLocation,
          attendanceStatus: attendance.attendanceStatus,
          notes: attendance.notes,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Presensi berhasil diperbarui!");
      if (onSuccess) onSuccess();
      onClose();
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content-container">
        <button className="modal-close" onClick={onClose}>
          ✖
        </button>
        <div className="modal-header">Edit Presensi Manual</div>
        <form className="modal-content" onSubmit={handleChange}>
          <div className="info-grid-3">
            <div className="field">
              <label>Nama Karyawan</label>
              <input
                type="text"
                value={`${attendance.user?.firstName || ""} ${
                  attendance.user?.middleName || ""
                } ${attendance.user?.lastName || ""}`.trim()}
                disabled
              />
            </div>
            <div className="field">
              <label>NIP</label>
              <input type="text" value={attendance.user?.nip || "-"} disabled />
            </div>
            <div className="field">
              <label>Jam Kerja</label>
              <input
                type="text"
                value={
                  attendance.user?.workShift
                    ? `${attendance.user.workShift.name}: ${attendance.user.workShift.startTime} - ${attendance.user.workShift.endTime}`
                    : "-"
                }
                disabled
              />
            </div>
          </div>

          <div className="info-grid-2">
            <div className="field">
              <label>Jam Masuk</label>
              <input
                type="time"
                value={attendance.checkIn || ""}
                onChange={(e) =>
                  setAttendance({ ...attendance, checkIn: e.target.value })
                }
              />
            </div>
            <div className="field">
              <label>Jam Keluar</label>
              <input
                type="time"
                value={attendance.checkOut || ""}
                onChange={(e) =>
                  setAttendance({ ...attendance, checkOut: e.target.value })
                }
              />
            </div>
          </div>

          <div className="info-grid-2">
            <div className="field">
              <label>Lokasi Masuk</label>
              <input
                type="text"
                value={attendance.checkInLocation}
                onChange={(e) =>
                  setAttendance({
                    ...attendance,
                    checkInLocation: e.target.value,
                  })
                }
                placeholder="-"
              />
            </div>
            <div className="field">
              <label>Lokasi Keluar</label>
              <input
                type="text"
                value={attendance.checkOutLocation}
                onChange={(e) =>
                  setAttendance({
                    ...attendance,
                    checkOutLocation: e.target.value,
                  })
                }
                placeholder="-"
              />
            </div>
          </div>

          <div className="field">
            <label>Status Kehadiran</label>
            <select
              value={attendance.attendanceStatus}
              onChange={(e) =>
                setAttendance({
                  ...attendance,
                  attendanceStatus: e.target.value,
                })
              }
            >
              <option disabled>Pilih Status</option>
              <option value="Hadir">Hadir</option>
              <option value="Izin">Izin</option>
              <option value="Sakit">Sakit</option>
              <option value="Terlambat">Terlambat</option>
              <option value="Tidak Hadir">Tidak Hadir</option>
            </select>
          </div>

          <div className="field">
            <label>Catatan</label>
            <textarea
              rows={3}
              value={attendance.notes}
              onChange={(e) =>
                setAttendance({ ...attendance, notes: e.target.value })
              }
            ></textarea>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-primary">
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditAttendance;

// import { useState, useEffect } from "react";
// import { Link, useNavigate, useParams } from "react-router-dom";
// import axios from "axios";
// import "../../style/EditAttendance.css";

// const EditAttendance = () => {
//   const token = localStorage.getItem("token");
//   const [attendance, setAttendance] = useState({
//     // userId: "",
//     firstName: "",
//     middleName: "",
//     lastName: "",
//     nip: "",
//     date: "",
//     checkIn: "",
//     checkOut: "",
//     checkInLocation: "",
//     checkOutLocation: "",
//     tolerance: "",
//     attendanceStatus: "",
//     notes: "",
//   });

//   useEffect(() => {
//     getAttendanceById();
//   }, []);

//   const navigate = useNavigate();
//   const { id } = useParams();

//   const getAttendanceById = async () => {
//     const response = await axios.get(
//       `http://localhost:3000/attendances/${id}`,
//       { headers: { Authorization: `Bearer ${token}` } }
//     );
//     // setAttendance(response.data.data);

//     const data = response.data.data;
//     setAttendance({
//       checkIn: data.checkIn ?? "",
//       checkOut: data.checkOut ?? "",
//       checkInLocation: data.checkInLocation ?? "",
//       checkOutLocation: data.checkOutLocation ?? "",
//       attendanceStatus: data.attendanceStatus ?? "",
//       notes: data.notes ?? "",
//       date: data.date ?? "",

//       user: data.user,
//       id: data.id,
//     });
//   };

//   const handleChange = async (e) => {
//     e.preventDefault();
//     try {
//       await axios.put(
//         `http://localhost:3000/attendances/${id}`,
//         {
//           date: attendance.date,
//           checkIn: attendance.checkIn,
//           checkOut: attendance.checkOut,
//           checkInLocation: attendance.checkInLocation,
//           checkOutLocation: attendance.checkOutLocation,
//           attendanceStatus: attendance.attendanceStatus,
//           notes: attendance.notes,
//         },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       alert("Presensi berhasil diperbarui!");
//       navigate("/attendances");
//     } catch (e) {
//       console.log(e);
//     }
//   };

//   return (
// <div className="edit-attendance-container">
//   <div className="edit-card">
//     <h2>Edit Presensi Manual</h2>
//     <form onSubmit={handleChange} className="edit-form">
//       <div className="form-grid">
//         <div className="form-group">
//           <label>Nama Karyawan</label>
//           <input
//             type="text"
//             value={`${attendance.user?.firstName || ""} ${
//               attendance.user?.middleName || ""
//             } ${attendance.user?.lastName || ""}`.trim()}
//             readOnly
//           />
//         </div>

//         <div className="form-group">
//           <label>NIP</label>
//           <input type="text" value={attendance.user?.nip || ""} readOnly />
//         </div>

//         <div className="form-group">
//           <label>Jam Kerja</label>
//           <input
//             type="text"
//             value={
//               attendance.user?.workShift
//                 ? `${attendance.user?.workShift?.name}: ${attendance.user?.workShift?.startTime} - ${attendance.user?.workShift?.endTime}`
//                 : "-"
//             }
//             readOnly
//           />
//         </div>

//         <div className="form-group">
//           <label>Jam Masuk</label>
//           <input
//             type="time"
//             value={attendance.checkIn || ""}
//             onChange={(e) =>
//               setAttendance({ ...attendance, checkIn: e.target.value })
//             }
//           />
//         </div>

//         <div className="form-group">
//           <label>Jam Keluar</label>
//           <input
//             type="time"
//             value={attendance.checkOut || ""}
//             onChange={(e) =>
//               setAttendance({ ...attendance, checkOut: e.target.value })
//             }
//           />
//         </div>

//         <div className="form-group">
//           <label>Lokasi Masuk</label>
//           <input
//             type="text"
//             value={attendance.checkInLocation}
//             onChange={(e) =>
//               setAttendance({
//                 ...attendance,
//                 checkInLocation: e.target.value,
//               })
//             }
//           />
//         </div>

//         <div className="form-group">
//           <label>Lokasi Keluar</label>
//           <input
//             type="text"
//             value={attendance.checkOutLocation}
//             onChange={(e) =>
//               setAttendance({
//                 ...attendance,
//                 checkOutLocation: e.target.value,
//               })
//             }
//           />
//         </div>

//         <div className="form-group">
//           <label>Status Kehadiran</label>
//           <select
//             value={attendance.attendanceStatus}
//             onChange={(e) =>
//               setAttendance({
//                 ...attendance,
//                 attendanceStatus: e.target.value,
//               })
//             }
//           >
//             <option value="">Pilih Status</option>
//             <option value="Hadir">Hadir</option>
//             <option value="Izin">Izin</option>
//             <option value="Sakit">Sakit</option>
//             <option value="Terlambat">Terlambat</option>
//             <option value="Tidak Hadir">Tidak Hadir</option>
//           </select>
//         </div>

//         <div className="form-group full-width">
//           <label>Catatan</label>
//           <textarea
//             rows={4}
//             value={attendance.notes || ""}
//             onChange={(e) =>
//               setAttendance({ ...attendance, notes: e.target.value })
//             }
//           ></textarea>
//         </div>
//       </div>

//       <div className="button-group">
//         <Link to="/attendances/history" className="btn-cancel">
//           Batal
//         </Link>
//         <button type="submit" className="btn-save">
//           Simpan
//         </button>
//       </div>
//     </form>
//   </div>
// </div>;
//     );
// };

// export default EditAttendance;
