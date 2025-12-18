// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import "../../style/ShiftExchangeModal.css";

// // Ambil userId dari token JWT
// const getUserIdFromToken = (token) => {
//   if (!token) return null;
//   try {
//     const payload = JSON.parse(atob(token.split(".")[1]));
//     return payload.userId;
//   } catch (err) {
//     console.error(err);
//     return null;
//   }
// };

// const AddShiftExchange = ({ onClose, onSubmit }) => {
//   const token = localStorage.getItem("token");
//   const userId = getUserIdFromToken(token);
//   const [divisions, setDivisions] = useState([]);
//   const [userShifts, setUserShifts] = useState([]);
//   const [coworkerShifts, setCoworkerShifts] = useState([]);
//   const [coworkers, setCoworkers] = useState([]);

//   const [form, setForm] = useState({
//     divisionId: "",
//     requesterShiftId: "",
//     partnerShiftId: "",
//     partnerId: "",
//     reason: "",
//   });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const fetchDivisions = async () => {
//       try {
//         const res = await axios.get("http://localhost:3000/divisions", {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         setDivisions(res.data.data || []);
//       } catch (err) {
//         console.error(err);
//         setError("Gagal memuat daftar divisi.");
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchDivisions();
//   }, [token]);

//   const handleDivisionChange = async (divisionId) => {
//     setForm({
//       divisionId,
//       requesterShiftId: "",
//       partnerId: "",
//       partnerShiftId: "",
//       reason: "",
//     });
//     setLoading(true);
//     setError("");

//     try {
//       // Shift requester
//       const userShiftsRes = await axios.get(
//         `http://localhost:3000/shifts?userId=${userId}&divisionId=${divisionId}`,
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setUserShifts(userShiftsRes.data.data || []);

//       // Coworker di divisi yang sama
//       const coworkersRes = await axios.get(
//         `http://localhost:3000/users?divisionId=${divisionId}`,
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       const coworkersList = (coworkersRes.data.data || []).filter(
//         (c) => c.id !== userId
//       );
//       setCoworkers(coworkersList);

//       // Ambil semua shift coworker
//       if (coworkersList.length > 0) {
//         const coworkerIds = coworkersList.map((c) => c.id).join(",");
//         const coworkerShiftsRes = await axios.get(
//           `http://localhost:3000/shifts?userIds=${coworkerIds}&divisionId=${divisionId}`,
//           { headers: { Authorization: `Bearer ${token}` } }
//         );
//         setCoworkerShifts(coworkerShiftsRes.data.data || []);
//       } else {
//         setCoworkerShifts([]);
//       }
//     } catch (err) {
//       console.error(err);
//       setError("Gagal memuat shift atau rekan kerja.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setForm({ ...form, [name]: value });

//     if (name === "divisionId") handleDivisionChange(value);
//     if (name === "partnerId")
//       setForm({ ...form, partnerId: value, partnerShiftId: "" });

//     setForm({ ...form, [name]: value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     try {
//       const payload = {
//         requesterShiftId: form.requesterShiftId,
//         partnerShiftId: form.partnerShiftId,
//         partnerId: form.partnerId,
//         reason: form.reason,
//       };
//       const res = await axios.post(
//         "http://localhost:3000/shift-exchanges",
//         payload,
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );
//       if (onSubmit) onSubmit(res.data);
//       onClose();
//     } catch (err) {
//       console.error(err);
//       setError("Gagal mengajukan pertukaran shift");
//     }
//   };
//   if (loading)
//     return <div className="modal-overlay">Loading data shift...</div>;

//   if (error)
//     return (
//       <div className="modal-overlay">
//         <div className="submit-exchange-container">
//           <p>{error}</p>
//           <button onClick={onClose}>Tutup</button>
//         </div>
//       </div>
//     );

//   return (
//     <div className="modal-overlay">
//       <div className="submit-exchange-container">
//         <button className="modal-close-button" onClick={onClose}>
//           ✖
//         </button>
//         <h2 className="modal-header">Tambah Pertukaran Shift</h2>

//         <form onSubmit={handleSubmit}>
//           <div className="form-group">
//             <label htmlFor="divisionId">Pilih Divisi</label>
//             <select
//               id="divisionId"
//               name="divisionId"
//               value={form.divisionId}
//               onChange={handleChange}
//               required
//             >
//               <option value="">Pilih divisi</option>
//               {divisions.map((d) => (
//                 <option key={d.id} value={d.id}>
//                   {d.name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div className="form-group">
//             <label htmlFor="requesterShiftId">Shift yang ingin ditukar</label>
//             <select
//               id="requesterShiftId"
//               name="requesterShiftId"
//               value={form.requesterShiftId}
//               onChange={handleChange}
//               required
//             >
//               <option value="">Pilih shift</option>
//               {userShifts.map((shift) => (
//                 <option key={shift.id} value={shift.id}>
//                   <p>{shift.user?.middleName} </p>
//                   {shift.date}: {shift.workShift?.name} (
//                   {shift.workShift?.startTime} - {shift.workShift?.endTime})
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div className="form-group">
//             <label htmlFor="partnerId">Rekan Kerja</label>
//             <select
//               id="partnerId"
//               name="partnerId"
//               value={form.partnerId}
//               onChange={handleChange}
//               required
//             >
//               <option value="">Pilih rekan kerja</option>
//               {coworkers.map((c) => (
//                 <option key={c.id} value={c.id}>
//                   {c.firstName} {c.middleName} - {c.profession?.name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div className="form-group">
//             <label htmlFor="partnerShiftId">Shift Rekan Kerja</label>
//             <select
//               id="partnerShiftId"
//               name="partnerShiftId"
//               value={form.partnerShiftId}
//               onChange={handleChange}
//               required
//             >
//               <option value="">Pilih shift rekan kerja</option>
//               {coworkerShifts
//                 .filter((s) => s.userId === parseInt(form.partnerId))
//                 .map((shift) => (
//                   <option key={shift.id} value={shift.id}>
//                     {shift.date}: {shift.workShift?.name} (
//                     {shift.workShift?.startTime} - {shift.workShift?.endTime})
//                   </option>
//                 ))}
//             </select>
//           </div>

//           <div className="form-group">
//             <label htmlFor="reason">Alasan pertukaran</label>
//             <textarea
//               id="reason"
//               name="reason"
//               value={form.reason}
//               onChange={handleChange}
//               placeholder="Tulis alasan pertukaran shift..."
//               rows="3"
//               required
//             />
//           </div>

//           <div className="note-box">
//             <span style={{ marginRight: "8px" }}>ⓘ</span> Catatan: Setelah
//             pertukaran disetujui, jadwal asli akan tetap tersimpan dan jadwal
//             baru akan dibuat untuk kedua karyawan.
//           </div>

//           <div className="button-group-modal">
//             <button
//               type="button"
//               className="button is-danger"
//               onClick={onClose}
//             >
//               Batal
//             </button>
//             <button type="submit" className="button is-success">
//               Ajukan
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default AddShiftExchange;
import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../style/ShiftExchangeModal.css";

// Ambil userId dari token JWT
const getUserIdFromToken = (token) => {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.userId;
  } catch (err) {
    console.error(err);
    return null;
  }
};

const AddShiftExchange = ({ onClose, onSubmit }) => {
  const token = localStorage.getItem("token");
  const userId = getUserIdFromToken(token);
  const [divisions, setDivisions] = useState([]);
  const [userShifts, setUserShifts] = useState([]);
  const [coworkers, setCoworkers] = useState([]);
  const [coworkerShifts, setCoworkerShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    divisionId: "",
    requesterShiftId: "",
    partnerId: "",
    partnerShiftId: "",
    reason: "",
  });

  useEffect(() => {
    const fetchDivisions = async () => {
      try {
        const res = await axios.get("http://localhost:3000/divisions", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDivisions(res.data.data || []);
      } catch (err) {
        console.error(err);
        setError("Gagal memuat daftar divisi.");
      } finally {
        setLoading(false);
      }
    };
    fetchDivisions();
  }, [token]);

  // Ambil shift requester & coworker saat divisi dipilih
  //   const handleDivisionChange = async (divisionId) => {
  //     setForm({
  //       divisionId,
  //       requesterShiftId: "",
  //       partnerId: "",
  //       partnerShiftId: "",
  //       reason: "",
  //     });
  //     setLoading(true);
  //     setError("");

  //     try {
  //       // Ambil semua shift user
  //       const userShiftsRes = await axios.get(
  //         `http://localhost:3000/shifts?userId=${userId}`,
  //         { headers: { Authorization: `Bearer ${token}` } }
  //       );
  //       // Filter shift user berdasarkan divisi yang dipilih
  //       const filteredUserShifts = (userShiftsRes.data.data || []).filter(
  //         (s) => s.divisionId === parseInt(divisionId)
  //       );
  //       setUserShifts(filteredUserShifts);

  //       // Rekan kerja divisi yang sama
  //       const coworkersRes = await axios.get(
  //         `http://localhost:3000/users?divisionId=${divisionId}`,
  //         { headers: { Authorization: `Bearer ${token}` } }
  //       );
  //       const coworkersList = (coworkersRes.data.data || []).filter(
  //         (c) => c.id !== userId
  //       );
  //       setCoworkers(coworkersList);

  //       // Reset shift partner
  //       setCoworkerShifts([]);
  //     } catch (err) {
  //       console.error(err);
  //       setError("Gagal memuat shift atau rekan kerja.");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };
  const handleDivisionChange = async (divisionId) => {
    setForm({
      divisionId,
      requesterShiftId: "",
      partnerId: "",
      partnerShiftId: "",
      reason: "",
    });
    setLoading(true);
    setError("");

    try {
      // Ambil semua shift user
      const userShiftsRes = await axios.get(
        `http://localhost:3000/shifts?userId=${userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Filter shift user sesuai divisi yang dipilih
      const filteredUserShifts = (userShiftsRes.data.data || []).filter(
        (s) => s.divisionId === parseInt(divisionId)
      );

      setUserShifts(filteredUserShifts);

      // Ambil rekan kerja divisi yang sama
      const coworkersRes = await axios.get(
        `http://localhost:3000/users?divisionId=${divisionId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const coworkersList = (coworkersRes.data.data || []).filter(
        (c) => c.id !== userId
      );
      setCoworkers(coworkersList);

      // Reset shift partner
      setCoworkerShifts([]);
    } catch (err) {
      console.error(err);
      setError("Gagal memuat shift atau rekan kerja.");
    } finally {
      setLoading(false);
    }
  };

  // Ambil shift partner saat partner dipilih
  const handlePartnerChange = async (partnerId) => {
    setForm({ ...form, partnerId, partnerShiftId: "" });
    if (!partnerId) {
      setCoworkerShifts([]);
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await axios.get(
        `http://localhost:3000/shifts?userId=${partnerId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Filter shift partner sesuai divisi yang dipilih
      const filteredShifts = (res.data.data || []).filter(
        (s) => s.divisionId === parseInt(form.divisionId)
      );
      setCoworkerShifts(filteredShifts);
    } catch (err) {
      console.error(err);
      setError("Gagal memuat shift rekan kerja.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "divisionId") {
      handleDivisionChange(value);
    } else if (name === "partnerId") {
      handlePartnerChange(value);
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = {
        requesterShiftId: form.requesterShiftId,
        partnerShiftId: form.partnerShiftId,
        partnerId: form.partnerId,
        reason: form.reason,
      };
      const res = await axios.post(
        "http://localhost:3000/shift-exchanges",
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (onSubmit) onSubmit(res.data);
      onClose();
    } catch (err) {
      console.error(err);
      setError("Gagal mengajukan pertukaran shift");
    }
  };

  if (loading)
    return <div className="modal-overlay">Loading data shift...</div>;

  if (error)
    return (
      <div className="modal-overlay">
        <div className="submit-exchange-container">
          <p>{error}</p>
          <button onClick={onClose}>Tutup</button>
        </div>
      </div>
    );

  return (
    <div className="modal-overlay">
      <div className="submit-exchange-container">
        <button className="modal-close-button" onClick={onClose}>
          ✖
        </button>
        <h2 className="modal-header">Tambah Pertukaran Shift</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="divisionId">Pilih Divisi</label>
            <select
              id="divisionId"
              name="divisionId"
              value={form.divisionId}
              onChange={handleChange}
              required
            >
              <option value="">Pilih divisi</option>
              {divisions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="requesterShiftId">Shift yang ingin ditukar</label>
            <select
              id="requesterShiftId"
              name="requesterShiftId"
              value={form.requesterShiftId}
              onChange={handleChange}
              required
            >
              <option value="">Pilih shift</option>
              {userShifts.map((shift) => (
                <option key={shift.id} value={shift.id}>
                  {shift.date}: {shift.workShift?.name} (
                  {shift.workShift?.startTime} - {shift.workShift?.endTime})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="partnerId">Rekan Kerja</label>
            <select
              id="partnerId"
              name="partnerId"
              value={form.partnerId}
              onChange={handleChange}
              required
            >
              <option value="">Pilih rekan kerja</option>
              {coworkers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.firstName} {c.middleName} - {c.profession?.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="partnerShiftId">Shift Rekan Kerja</label>
            <select
              id="partnerShiftId"
              name="partnerShiftId"
              value={form.partnerShiftId}
              onChange={handleChange}
              required
            >
              <option value="">Pilih shift rekan kerja</option>
              {coworkerShifts.map((shift) => (
                <option key={shift.id} value={shift.id}>
                  {shift.date}: {shift.workShift?.name} (
                  {shift.workShift?.startTime} - {shift.workShift?.endTime})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reason">Alasan pertukaran</label>
            <textarea
              id="reason"
              name="reason"
              value={form.reason}
              onChange={handleChange}
              placeholder="Tulis alasan pertukaran shift..."
              rows="3"
              required
            />
          </div>

          <div className="note-box">
            <span style={{ marginRight: "8px" }}>ⓘ</span> Catatan: Setelah
            pertukaran disetujui, jadwal asli akan tetap tersimpan dan jadwal
            baru akan dibuat untuk kedua karyawan.
          </div>

          <div className="button-group-modal">
            <button
              type="button"
              className="button is-danger"
              onClick={onClose}
            >
              Batal
            </button>
            <button type="submit" className="button is-success">
              Ajukan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddShiftExchange;

//   const handleDivisionChange = async (divisionId) => {
//     setForm({
//       divisionId,
//       requesterShiftId: "",
//       partnerId: "",
//       partnerShiftId: "",
//       reason: "",
//     });
//     setLoading(true);
//     setError("");
//     try {
//       // Ambil semua shift user admin di divisi ini
//       const userShiftsRes = await axios.get(
//         `http://localhost:3000/shifts?userId=2&divisionId=${divisionId}`, // ganti 2 dengan user id dari token
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setUserShifts(userShiftsRes.data.data || []);

//       // Ambil coworker di divisi
//       const coworkersRes = await axios.get(
//         `http://localhost:3000/users?divisionId=${divisionId}`,
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       const coworkersList = (coworkersRes.data.data || []).filter(
//         (c) => c.id !== 2
//       );
//       setCoworkers(coworkersList);

//       // Ambil semua shift coworker sekaligus
//       const coworkerIds = coworkersList.map((c) => c.id).join(",");
//       if (coworkerIds) {
//         const coworkerShiftsRes = await axios.get(
//           `http://localhost:3000/shifts?userIds=${coworkerIds}`,
//           { headers: { Authorization: `Bearer ${token}` } }
//         );
//         setCoworkerShifts(coworkerShiftsRes.data.data || []);
//       } else {
//         setCoworkerShifts([]);
//       }
//     } catch (err) {
//       console.error(err);
//       setError("Gagal memuat shift");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         setLoading(true);

//         // 1. Ambil shift user yang bisa ditukar
//         const shiftsRes = await axios.get(
//           "http://localhost:3000/shift-exchanges",
//           {
//             headers: { Authorization: `Bearer ${token}` },
//           }
//         );

//         // 2. Ambil daftar rekan kerja dari departemen/divisi yang sama
//         const coworkersRes = await axios.get(
//           "http://localhost:3000/departments",
//           { headers: { Authorization: `Bearer ${token}` } }
//         );

//         setUserShifts(shiftsRes.data.data || []);
//         setCoworkers(coworkersRes.data.data || []);
//         console.log(shiftsRes.data.data);
//       } catch (err) {
//         console.error(err);
//         setError("Gagal memuat data shift atau rekan kerja.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, [token]);
