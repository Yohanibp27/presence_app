import { useSelector } from "react-redux";
import avatar from "../../assets/avatar-user.jpg";
import "../../style/UserProfile.css";

const UserProfile = () => {
  const { user } = useSelector((state) => state.auth);

  const formatJoinDate = (dateString) => {
    if (!dateString) return "-";

    const date = new Date(dateString);

    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  if (!user) {
    return <div className="container mt-5">Gagal mengambil ada data user.</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-card header-card">
        <div className="header-info">
          <img src={avatar} alt="Profil" className="profile-avatar" />
          <div>
            <h2 className="full-name">
              {user?.firstName} {user?.middleName}
            </h2>
            <p className="profile-role-pos">
              {user?.position?.division?.department?.name || "-"},{" "}
              {user?.position?.division?.name || "-"}
            </p>
          </div>
        </div>
      </div>

      <div className="profile-card">
        {/* <div className="card-header-actions">
          <h3 className="card-title">Informasi Personal</h3>
          <Link className="btn-edit" to={"/user/:id"}>
            Edit <span className="icon-edit">✏️</span>
          </Link>
        </div> */}

        <div className="info-grid">
          <div className="info-group">
            <label>Gelar Depan</label>
            <p>{user?.firstName || "-"}</p>
          </div>
          <div className="info-group">
            <label>Nama Lengkap</label>
            <p>{user?.middleName || "-"}</p>
          </div>
          <div className="info-group">
            <label>NIP</label>
            <p>{user?.nip || "-"}</p>
          </div>
          <div className="info-group">
            <label>Alamat Email</label>
            <p>{user?.email || "-"}</p>
          </div>
          <div className="info-group">
            <label>Nomor Telepon</label>
            <p>{user?.phone || "-"}</p>
          </div>
          <div className="info-group">
            <label>Departemen</label>
            <p>{user?.position?.division?.department?.name || "-"}</p>
          </div>
          <div className="info-group">
            <label>Divisi</label>
            <p>{user?.position?.division?.name || "-"}</p>
          </div>
          <div className="info-group">
            <label>Posisi</label>
            <p>{user?.position?.name || "-"}</p>
          </div>
          <div className="info-group">
            <label>Jam Kerja</label>
            <p>
              {user?.workShift?.name
                ? `${user.workShift.name} (${user.workShift.startTime?.slice(
                    0,
                    5
                  )} - ${user.workShift.endTime?.slice(0, 5)} WIB)`
                : "-"}
            </p>
          </div>
          <div className="info-group">
            <label>Status User</label>
            <p>{user?.status || "-"}</p>
          </div>
          <div className="info-group">
            <label>User Role</label>
            <p className="role-badge">{user?.role?.name || "-"}</p>
          </div>
        </div>
      </div>

      <div className="profile-card">
        <div className="card-header-actions">
          <h3 className="card-title">Informasi Tambahan</h3>
        </div>
        <div className="info-grid">
          <div className="info-group">
            <label>Tanggal Bergabung</label>
            <p>{formatJoinDate(user?.joinDate)}</p>
            {/* <p>{user?.joinDate || "-"}</p> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;

// BISA EDIT PROFILE
// import { useSelector } from "react-redux";
// import { useState } from "react";
// import axios from "axios";
// import avatar from "../../assets/avatar-user.jpg";

// // css
// import "../../style/UserProfile.css";

// const UserProfile = () => {
//   const { user } = useSelector((state) => state.auth);
//   const token = localStorage.getItem("token");

//   const [isEditing, setIsEditing] = useState(false);
//   const [form, setForm] = useState({
//     firstName: user?.firstName || "",
//     lastName: user?.lastName || "",
//     email: user?.email || "",
//     phone: user?.phone || "",
//   });

//   const formatJoinDate = (dateString) => {
//     if (!dateString) return "-";
//     const date = new Date(dateString);
//     return date.toLocaleDateString("id-ID", {
//       weekday: "long",
//       day: "2-digit",
//       month: "long",
//       year: "numeric",
//     });
//   };

//   if (!user) return <div className="container mt-5">Gagal mengambil data user.</div>;

//   const handleSave = async () => {
//     try {
//       await axios.put(
//         `http://localhost:3000/users/${user.id}`,
//         form,
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       alert("Profil berhasil diperbarui!");
//       setIsEditing(false);
//       window.location.reload(); // reload untuk update data redux/state
//     } catch (err) {
//       console.error("Gagal update profil:", err);
//     }
//   };

//   return (
//     <div className="profile-container">
//       <div className="profile-card header-card">
//         <div className="header-info">
//           <img src={avatar} alt="Profil" className="profile-avatar" />
//           <div>
//             <h2 className="full-name">
//               {form.firstName} {form.lastName}
//             </h2>
//             <p className="profile-role-pos">
//               {user?.position?.division?.department?.name || "-"},{" "}
//               {user?.position?.division?.name || "-"}
//             </p>
//           </div>
//         </div>
//       </div>

//       <div className="profile-card">
//         <div className="card-header-actions">
//           <h3 className="card-title">Informasi Personal</h3>
//           {!isEditing && (
//             <button
//               className="btn-edit"
//               onClick={() => setIsEditing(true)}
//             >
//               Edit ✏️
//             </button>
//           )}
//         </div>

//         <div className="info-grid">
//           {/* Nama Depan */}
//           <div className="info-group">
//             <label>Nama Depan</label>
//             {isEditing ? (
//               <input
//                 type="text"
//                 value={form.firstName}
//                 onChange={(e) => setForm({ ...form, firstName: e.target.value })}
//               />
//             ) : (
//               <p>{user?.firstName || "-"}</p>
//             )}
//           </div>

//           {/* Nama Belakang */}
//           <div className="info-group">
//             <label>Nama Belakang</label>
//             {isEditing ? (
//               <input
//                 type="text"
//                 value={form.lastName}
//                 onChange={(e) => setForm({ ...form, lastName: e.target.value })}
//               />
//             ) : (
//               <p>{user?.lastName || "-"}</p>
//             )}
//           </div>

//           {/* Email */}
//           <div className="info-group">
//             <label>Email</label>
//             {isEditing ? (
//               <input
//                 type="email"
//                 value={form.email}
//                 onChange={(e) => setForm({ ...form, email: e.target.value })}
//               />
//             ) : (
//               <p>{user?.email || "-"}</p>
//             )}
//           </div>

//           {/* Telepon */}
//           <div className="info-group">
//             <label>Nomor Telepon</label>
//             {isEditing ? (
//               <input
//                 type="text"
//                 value={form.phone}
//                 onChange={(e) => setForm({ ...form, phone: e.target.value })}
//               />
//             ) : (
//               <p>{user?.phone || "-"}</p>
//             )}
//           </div>

//           {/* Lain-lain */}
//           <div className="info-group">
//             <label>Departemen</label>
//             <p>{user?.position?.division?.department?.name || "-"}</p>
//           </div>
//           <div className="info-group">
//             <label>Divisi</label>
//             <p>{user?.position?.division?.name || "-"}</p>
//           </div>
//           <div className="info-group">
//             <label>Jabatan</label>
//             <p>{user?.position?.name || "-"}</p>
//           </div>
//           <div className="info-group">
//             <label>Jam Kerja</label>
//             <p>
//               {user?.workShift?.name
//                 ? `${user.workShift.name} (${user.workShift.startTime?.slice(0,5)} - ${user.workShift.endTime?.slice(0,5)} WIB)`
//                 : "-"}
//             </p>
//           </div>
//           <div className="info-group">
//             <label>Status User</label>
//             <p>{user?.status || "-"}</p>
//           </div>
//         </div>

//         {isEditing && (
//           <div className="field mt-3">
//             <button
//               className="button is-success mr-2"
//               onClick={handleSave}
//             >
//               Simpan
//             </button>
//             <button
//               className="button is-warning"
//               onClick={() => setIsEditing(false)}
//             >
//               Batal
//             </button>
//           </div>
//         )}
//       </div>

//       <div className="profile-card">
//         <h3 className="card-title">Informasi Tambahan</h3>
//         <div className="info-grid">
//           <div className="info-group">
//             <label>Tanggal Bergabung</label>
//             <p>{formatJoinDate(user?.joinDate)}</p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default UserProfile;
