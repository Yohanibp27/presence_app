import axios from "axios";
import { useState, useEffect } from "react";
import "../../style/AddUser.css";

const AddUser = ({ onClose, onSuccess }) => {
  const token = localStorage.getItem("token");
  const today = new Date().toISOString().split("T")[0];
  const [departments, setDepartments] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [positions, setPositions] = useState([]);
  const [professions, setProfessions] = useState([]);
  const [workShifts, setWorkShifts] = useState([]);
  const [roles, setRoles] = useState([]);
  const [showPassword, setShowPassword] = useState(false);

  const [user, setUser] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    nip: "",
    departmentId: "",
    divisionId: "",
    positionId: "",
    professionId: "",
    email: "",
    phone: "",
    joinDate: today,
    workShiftId: "",
    employmentType: "Non-Shift",
    status: "Aktif",
    roleId: "",
    password: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dept, rl, ws, pf] = await Promise.all([
          axios.get("http://localhost:3000/departments", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:3000/roles", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:3000/workshifts", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:3000/professions", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        setDepartments(dept.data?.data ?? []);
        setRoles(rl.data?.data ?? []);
        setWorkShifts(ws.data?.data ?? []); // Tidak perlu set divisions di awal, karena akan di-fetch berdasarkan departmentId
        setProfessions(pf.data?.data ?? []);
      } catch (e) {
        console.error("Fetch dropdown error:", e);
      }
    };
    fetchData();
  }, [token]);

  // Tambahkan di useEffect untuk employmentType
  useEffect(() => {
    if (user.employmentType === "Non-Shift") {
      // Cari workShift pagi sebagai default
      const defaultShift = workShifts.find((ws) =>
        ws.name.toLowerCase().includes("pagi")
      );
      setUser((prev) => ({
        ...prev,
        workShiftId: defaultShift ? defaultShift.id : "",
      }));
    } else if (user.employmentType === "Shift") {
      // Reset workShift agar bisa dipilih manual
      setUser((prev) => ({ ...prev, workShiftId: "" }));
    }
  }, [user.employmentType, workShifts]);

  // ambil divisi sesuai departmentId
  useEffect(() => {
    if (!user.departmentId) {
      setDivisions([]);
      setUser((prev) => ({ ...prev, divisionId: "", positionId: "" }));
      return;
    }

    const fetchDivisions = async () => {
      try {
        const res = await axios.get(
          `http://localhost:3000/divisions?departmentId=${user.departmentId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setDivisions(res.data?.data ?? []);
        setUser((prev) => ({ ...prev, divisionId: "", positionId: "" }));
      } catch (err) {
        console.error("Fetch divisions error:", err);
        setDivisions([]);
      }
    };

    fetchDivisions();
  }, [user.departmentId, token]);

  // ambil posisi sesuai divisi
  useEffect(() => {
    if (!user.divisionId) {
      setPositions([]);
      setUser((prev) => ({ ...prev, positionId: "" }));
      return;
    }

    const fetchPositions = async () => {
      try {
        const ds = await axios.get(
          `http://localhost:3000/positions?divisionId=${user.divisionId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setPositions(ds.data?.data ?? []);
        setUser((prev) => ({ ...prev, positionId: "" }));
      } catch (e) {
        console.error("Fetch positions error:", e);
        setPositions([]);
      }
    };

    fetchPositions();
  }, [user.divisionId, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(user.password)) {
      alert("Password harus mengandung huruf besar, huruf kecil, dan angka");
      return;
    }

    // 🔽 DI SINI TEMPATNYA
    const payload = { ...user };

    // buang field yang hanya dipakai UI
    delete payload.departmentId;
    delete payload.divisionId;

    try {
      await axios.post("http://localhost:3000/users", user, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("User berhasil ditambahkan!");
      onSuccess();
    } catch (e) {
      console.error(e);
      alert("Gagal membuat user");
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3 className="modal-title">Tambah User</h3>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-row">
            <div className="form-column">
              <label className="label">Gelar Depan</label>
              <div className="control">
                <input
                  type="text"
                  name="firstName"
                  placeholder="Gelar Depan"
                  value={user.firstName}
                  onChange={(e) =>
                    setUser({ ...user, firstName: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-column">
              <label className="label">Nama Lengkap</label>
              <div className="control">
                <input
                  type="text"
                  name="middleName"
                  placeholder="Nama Lengkap"
                  value={user.middleName}
                  onChange={(e) =>
                    setUser({ ...user, middleName: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-column">
              <label className="label">Gelar Belakang</label>

              <div className="control">
                <input
                  type="text"
                  name="lastName"
                  placeholder="Gelar Belakang"
                  value={user.lastName}
                  onChange={(e) =>
                    setUser({ ...user, lastName: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-column">
              <label className="label">NIP</label>
              <div className="control">
                <input
                  type="text"
                  name="nip"
                  placeholder="Contoh: 123456"
                  value={user.nip}
                  onChange={(e) => setUser({ ...user, nip: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-column">
              <label className="label">Departemen *</label>
              <div className="control">
                <select
                  name="department"
                  id="department"
                  value={user.departmentId || ""}
                  onChange={(e) =>
                    setUser({
                      ...user,
                      departmentId: parseInt(e.target.value) || "",
                      divisionId: "",
                      positionId: "",
                    })
                  }
                >
                  <option value="" disabled>
                    Pilih Departemen
                  </option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-column">
              <label className="label">Divisi *</label>
              <div className="control">
                <select
                  name="division"
                  id="division"
                  value={user.divisionId || ""}
                  onChange={(e) =>
                    setUser({
                      ...user,
                      divisionId: parseInt(e.target.value) || "",
                      positionId: "",
                    })
                  }
                  disabled={!divisions.length}
                >
                  <option value="" disabled>
                    Pilih Divisi
                  </option>

                  {divisions.map((div) => (
                    <option key={div.id} value={div.id}>
                      {div.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-column">
              <label className="label">Posisi *</label>

              <div className="control">
                <select
                  name="position"
                  id="position"
                  value={user.positionId || ""}
                  onChange={(e) =>
                    setUser({
                      ...user,
                      positionId: parseInt(e.target.value) || "",
                    })
                  }
                  disabled={!positions.length}
                >
                  <option value="" disabled>
                    Pilih Posisi
                  </option>

                  {positions.map((pos) => (
                    <option key={pos.id} value={pos.id}>
                      {pos.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-column">
              <label className="label">Profesi *</label>
              <div className="control">
                <select
                  name="profession"
                  id="profession"
                  value={user.professionId || ""}
                  onChange={(e) =>
                    setUser({
                      ...user,
                      professionId: parseInt(e.target.value) || "",
                    })
                  }
                >
                  <option value="" disabled>
                    Pilih Profesi
                  </option>
                  {professions.map((prof) => (
                    <option key={prof.id} value={prof.id}>
                      {prof.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-column">
              <label className="label">Email *</label>

              <div className="control">
                <input
                  type="email"
                  name="email"
                  id="email"
                  placeholder="Masukkan Email"
                  value={user.email}
                  onChange={(e) => setUser({ ...user, email: e.target.value })}
                />
              </div>
            </div>

            <div className="form-column">
              <label className="label">Telepon *</label>
              <div className="control">
                <input
                  type="tel"
                  name="phone"
                  id="phone"
                  placeholder="Masukkan Nomor Telepon"
                  value={user.phone}
                  onChange={(e) => setUser({ ...user, phone: e.target.value })}
                  min="0"
                />
              </div>
            </div>
          </div>
          <div className="form-row">
            <div className="form-column">
              <label className="label">Tanggal Bergabung *</label>
              <div className="control">
                <input
                  type="date"
                  name="joinDate"
                  id="joinDate"
                  onChange={(e) =>
                    setUser({ ...user, joinDate: e.target.value })
                  }
                  value={user.joinDate}
                />
              </div>
            </div>

            <div className="form-column">
              <label className="label">Tipe Karyawan *</label>
              <div className="control">
                <select
                  name="employmentType"
                  id="employmentType"
                  value={user.employmentType}
                  onChange={(e) =>
                    setUser({ ...user, employmentType: e.target.value })
                  }
                >
                  <option value="Non-Shift">Non-shift</option>
                  <option value="Shift">Shift</option>
                </select>
              </div>
            </div>

            {/* <div className="form-column">
              <label className="label">Jam Kerja *</label>
              <div className="control">
                <select
                  name="workShift"
                  id="workShift"
                  value={user.workShiftId || ""}
                  onChange={(e) =>
                    setUser({
                      ...user,
                      workShiftId: parseInt(e.target.value) || "",
                    })
                  }
                >
                  <option value="" disabled>
                    Pilih Jam Kerja
                  </option>
                  {Array.isArray(workShifts) &&
                    workShifts.map((ws) => (
                      <option key={ws.id} value={ws.id}>
                        {ws.name} ({ws.startTime?.slice(0, 5)} -
                        {ws.endTime?.slice(0, 5)})
                      </option>
                    ))}
                </select>
              </div>
            </div> */}
            <div className="form-column">
              <label className="label">Jam Kerja *</label>
              <div className="control">
                <select
                  name="workShift"
                  id="workShift"
                  value={user.workShiftId || ""}
                  onChange={(e) =>
                    setUser({
                      ...user,
                      workShiftId: parseInt(e.target.value) || "",
                    })
                  }
                  disabled={user.employmentType === "Non-Shift"}
                >
                  <option value="" disabled>
                    Pilih Jam Kerja
                  </option>

                  {Array.isArray(workShifts) &&
                    workShifts.map((ws) => (
                      <option key={ws.id} value={ws.id}>
                        {ws.name} ({ws.startTime?.slice(0, 5)} -{" "}
                        {ws.endTime?.slice(0, 5)})
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-column">
              <label className="label">Status *</label>
              <div className="control">
                <select
                  name="status"
                  id="status"
                  value={user.status}
                  onChange={(e) => setUser({ ...user, status: e.target.value })}
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Cuti">Cuti</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </div>
            </div>
            <div className="form-column">
              <label className="label">Role Akses *</label>
              <div className="control">
                <select
                  name="role"
                  id="role"
                  value={user.roleId || ""}
                  onChange={(e) =>
                    setUser({ ...user, roleId: parseInt(e.target.value) || "" })
                  }
                >
                  <option value="" disabled>
                    Pilih Role
                  </option>

                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="form-row">
            <div className="form-column">
              <label className="label">Password *</label>

              <div className="control">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  id="password"
                  placeholder="Masukkan Password"
                  value={user.password}
                  onChange={(e) =>
                    setUser({ ...user, password: e.target.value })
                  }
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="form-column button-group">
              <button
                type="button"
                className="button is-danger"
                onClick={onClose}
              >
                Batal
              </button>
              <button type="submit" className="button is-success">
                Simpan
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUser;

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (
//       !user.middleName ||
//       !user.nip ||
//       !user.departmentId ||
//       !user.divisionId ||
//       !user.positionId ||
//       !user.professionId ||
//       !user.email ||
//       !user.phone ||
//       !user.joinDate ||
//       !user.workShiftId ||
//       !user.status ||
//       !user.roleId ||
//       !user.password
//     ) {
//       alert("Semua field wajib diisi!");
//       return;
//     }

//     try {
//       await axios.post(
//         "http://localhost:3000/users",
//         {
//           firstName: user.firstName,
//           middleName: user.middleName,
//           lastName: user.lastName,
//           nip: user.nip,
//           departmentId: user.departmentId,
//           divisionId: user.divisionId,
//           positionId: user.positionId,
//           professionId: user.professionId,
//           email: user.email,
//           phone: user.phone,
//           joinDate: user.joinDate,
//           workShiftId: user.workShiftId,
//           status: user.status,
//           roleId: user.roleId,
//           password: user.password,
//         },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       alert("User berhasil dibuat");
//       navigate("/users");
//     } catch (e) {
//       console.error(e.response?.data || e.message);
//       alert("Gagal membuat user");
//     }
//   };

// <div className="modal-overlay">
//   <div className="modal">
//     <h3 className="modal-title">Tambah User</h3>
//     <form onSubmit={handleSubmit} className="modal-form">
//       <div className="form-row">
//         <div className="form-column">
//           <label className="label">Nama Gelar Depan</label>
//           <div className="control">
//             <input
//               type="text"
//               name="firstName"
//               id="firstName"
//               placeholder="Masukkan Nama Gelar Depan"
//               value={user.firstName}
//               onChange={(e) =>
//                 setUser({ ...user, firstName: e.target.value })
//               }
//             />
//           </div>
//         </div>
//         <div className="form-column">
//           <label className="label">Nama Lengkap</label>
//           <div className="control">
//             <input
//               type="text"
//               name="middleName"
//               id="middleName"
//               placeholder="Masukkan Nama Lengkap"
//               value={user.middleName}
//               onChange={(e) =>
//                 setUser({ ...user, middleName: e.target.value })
//               }
//             />
//           </div>
//         </div>
//         <div className="form-column">
//           <label className="label">Nama Gelar</label>
//           <div className="control">
//             <input
//               type="text"
//               name="lastName"
//               id="lastName"
//               placeholder="Masukkan Nama Gelar"
//               value={user.lastName}
//               onChange={(e) =>
//                 setUser({ ...user, lastName: e.target.value })
//               }
//             />
//           </div>
//         </div>
//         <div className="form-column">
//           <label className="label">NIP</label>
//           <div className="control">
//             <input
//               type="text"
//               name="nip"
//               id="nip"
//               placeholder="Contoh: 123456"
//               value={user.nip}
//               onChange={(e) => setUser({ ...user, nip: e.target.value })}
//             />
//           </div>
//         </div>
//       </div>

//       <div className="form-row">
//         <div className="form-column">
//           <label className="label">Departemen</label>
//           <div className="control">
//             <select
//               name="department"
//               id="department"
//               value={user.departmentId || ""}
//               //   onChange={(e) =>
//               //     setUser({
//               //       ...user,
//               //       departmentId: e.target.value
//               //         ? parseInt(e.target.value)
//               //         : "",
//               //       divisionId: "",
//               //     })
//               //   }
//               onChange={(e) =>
//                 setUser({
//                   ...user,
//                   departmentId: parseInt(e.target.value) || "",
//                   divisionId: "",
//                   positionId: "",
//                 })
//               }
//             >
//               <option value="" disabled>
//                 Pilih Departemen
//               </option>
//               {departments.map((d) => (
//                 <option key={d.id} value={d.id}>
//                   {d.name}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//         <div className="form-column">
//           <label className="label">Divisi</label>
//           <div className="control">
//             <select
//               name="division"
//               id="division"
//               value={user.divisionId || ""}
//               onChange={(e) =>
//                 setUser({
//                   ...user,
//                   divisionId: parseInt(e.target.value) || "",
//                   positionId: "",
//                 })
//               }
//               disabled={!divisions.length}
//             >
//               <option value="" disabled>
//                 Pilih Divisi
//               </option>
//               {divisions.map((div) => (
//                 <option key={div.id} value={div.id}>
//                   {div.name}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//         <div className="form-column">
//           <label className="label">Posisi</label>
//           <div className="control">
//             <select
//               name="position"
//               id="position"
//               value={user.positionId || ""}
//               onChange={(e) =>
//                 setUser({ ...user, positionId: parseInt(e.target.value) })
//               }
//             >
//               <option value="" disabled>
//                 Pilih Posisi
//               </option>
//               {positions.map((pos) => (
//                 <option key={pos.id} value={pos.id}>
//                   {pos.name}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//         <div className="form-column">
//           <label className="label">Profesi</label>
//           <div className="control">
//             <select
//               name="profession"
//               id="profession"
//               value={user.professionId || ""}
//               onChange={(e) =>
//                 setUser({ ...user, professionId: parseInt(e.target.value) })
//               }
//             >
//               <option value="" disabled>
//                 Pilih Profesi
//               </option>
//               {professions.map((pos) => (
//                 <option key={pos.id} value={pos.id}>
//                   {pos.name}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>

//       <div className="form-row">
//         <div className="form-column">
//           <label className="label">Email</label>
//           <div className="control">
//             <input
//               type="email"
//               name=""
//               id="email"
//               placeholder="Masukkan Email"
//               value={user.email}
//               onChange={(e) => setUser({ ...user, email: e.target.value })}
//             />
//           </div>
//         </div>
//         <div className="form-column">
//           <label className="label">Telepon</label>
//           <div className="control">
//             <input
//               type="tel"
//               name="phone"
//               id="phone"
//               placeholder="Masukkan Nomor Telepon"
//               value={user.phone}
//               onChange={(e) => setUser({ ...user, phone: e.target.value })}
//               min="0"
//             />
//           </div>
//         </div>
//       </div>

//       <div className="form-row">
//         <div className="form-column">
//           <label className="label">Tanggal Bergabung</label>
//           <div className="control">
//             <input
//               type="date"
//               name="joinDate"
//               id="joinDate"
//               onChange={(e) =>
//                 setUser({ ...user, joinDate: e.target.value })
//               }
//               value={user.joinDate}
//             />
//           </div>
//         </div>
//         <div className="form-column">
//           <label className="label">Jam Kerja</label>
//           <div className="control">
//             <select
//               name="workShift"
//               id="workShift"
//               //   value={user.workShift}
//               //   onChange={(e) =>
//               //     setUser({ ...user, workShift: e.target.value })
//               //   }
//               //   value={user.workShiftId || ""}
//               //   onChange={(e) =>
//               //     setUser({ ...user, workShiftId: parseInt(e.target.value) })
//               //   }
//               value={user.workShiftId || ""}
//               onChange={(e) =>
//                 setUser({
//                   ...user,
//                   workShiftId: parseInt(e.target.value),
//                 })
//               }
//             >
//               <option value="" disabled>
//                 Pilih Jam Kerja
//               </option>
//               {Array.isArray(workShifts) &&
//                 workShifts.map((ws) => (
//                   <option key={ws.id} value={ws.id}>
//                     {ws.name} ({ws.startTime?.slice(0, 5)} -{" "}
//                     {ws.endTime?.slice(0, 5)})
//                   </option>
//                 ))}
//             </select>
//           </div>
//         </div>
//       </div>
//       <div className="form-row">
//         <div className="form-column">
//           <label className="label">Status</label>
//           <div className="control">
//             <select
//               name="status"
//               id="status"
//               value={user.status}
//               onChange={(e) => setUser({ ...user, status: e.target.value })}
//             >
//               <option value="Aktif">Aktif</option>
//               <option value="Cuti">Cuti</option>
//               <option value="Nonaktif">Nonaktif</option>
//             </select>
//           </div>
//         </div>
//         <div className="form-column">
//           <label className="label">Role</label>
//           <div className="control">
//             <select
//               name="role"
//               id="role"
//               //   value={user.role}
//               //   onChange={(e) => setUser({ ...user, role: e.target.value })}
//               value={user.roleId || ""}
//               onChange={(e) =>
//                 setUser({ ...user, roleId: parseInt(e.target.value) })
//               }
//             >
//               <option value="" disabled>
//                 Pilih Role
//               </option>
//               {roles.map((r) => (
//                 <option key={r.id} value={r.id}>
//                   {r.name}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>

//       <div className="form-row">
//         <div className="form-column">
//           <label className="label">Password</label>
//           <div className="control">
//             <input
//               type={showPassword ? "text" : "password"}
//               name="password"
//               id="password"
//               placeholder="Masukkan Password"
//               value={user.password}
//               onChange={(e) =>
//                 setUser({ ...user, password: e.target.value })
//               }
//             />
//             <button
//               type="button"
//               onClick={() => setShowPassword(!showPassword)}
//             >
//               {showPassword ? "Hide" : "Show"}
//             </button>
//           </div>
//         </div>
//         <div className="form-column">
//           <Link to={"/users"} className="button is-danger">
//             Kembali
//           </Link>
//           <button type="submit" className="button is-success">
//             Simpan
//           </button>
//         </div>
//       </div>
//     </form>
//   </div>
// </div>

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const dept = await axios.get("http://localhost:3000/departments");
//         const rl = await axios.get("http://localhost:3000/roles");
//         const ws = await axios.get("http://localhost:3000/workshifts");
//         const ds = await axios.get("http://localhost:3000/divisions");
//         const pf = await axios.get("http://localhost:3000/professions");

//         setDepartments(dept.data?.data ?? []);
//         setRoles(rl.data?.data ?? []);
//         setWorkShifts(ws.data?.data ?? []);
//         setDivisions(ds.data?.data ?? []);
//         setProfessions(pf.data?.data ?? []);
//       } catch (e) {
//         console.error("Fetch dropdown error:", e);
//       }
//     };
//     fetchData();
//   }, []);
//   useEffect(() => {
//     const fetchPositions = async () => {
//       try {
//         const res = await axios.get("http://localhost:3000/positions");
//         setPositions(res.data.data); // sesuaikan dengan format response API
//       } catch (err) {
//         console.error(err);
//       }
//     };
//     const fetchRoles = async () => {
//       try {
//         const res = await axios.get("http://localhost:3000/roles");
//         setRoles(res.data.data); // sesuaikan dengan format response API
//       } catch (err) {
//         console.error(err);
//       }
//     };
//     fetchPositions();
//     fetchRoles();
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (
//       !user.name ||
//       !user.empId ||
//       !user.department ||
//       !user.position ||
//       !user.email ||
//       !user.phone ||
//       !user.workShift ||
//       !user.role ||
//       !user.password
//     ) {
//       alert("Semua field wajib diisi!");
//       return;
//     }

//     try {
//       //   const response =
//       await axios.post("http://localhost:3000/users", {
//         name: user.name,
//         empId: user.empId,
//         // department: user.department,
//         // position: user.position,
//         positionId: user.positionId,
//         email: user.email,
//         phone: user.phone,
//         joinDate: user.joinDate,
//         // workShift: user.workShift,
//         workShiftId: user.workShiftId,
//         status: user.status,
//         // role: user.role,
//         roleId: user.roleId,
//         password: user.password,
//         // jangan lupa dihapus karna pake plain password = random password generator
//       });
//       //   alert(
//       //     `User berhasil dibuat. Password sementara: ${response.data.plainPassword}`
//       //   );
//       navigate("/users");
//     } catch (e) {
//       console.log(e);
//       alert("Gagal membuat user");
//     }
//   };
{
  /* <div className="form-column">
                <label className="label">Nama Lengkap</label>
                <div className="control">
                  <input
                    type="text"
                    name="name"
                    id="name"
                    placeholder="Masukkan Nama Lengkap"
                    value={user.name}
                    onChange={(e) => setUser({ ...user, name: e.target.value })}
                  />
                </div>
              </div> */
}

// yang plain password
// const handleSubmit = async (e) => {
//   e.preventDefault();
//   try {
//     const response = await axios.post(
//       "http://localhost:3000/users",
//       userData
//     );
//     alert(
//       `User berhasil dibuat. Password sementara: ${response.data.plainPassword}`
//     );
//   } catch (err) {
//     console.error(err);
//     alert("Gagal membuat user");
//   }
// };
