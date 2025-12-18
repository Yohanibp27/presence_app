import axios from "axios";
import { useState, useEffect } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "../../style/UserReport.css";
import { useNavigate } from "react-router-dom";

const UserReport = () => {
  const token = localStorage.getItem("token");

  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState("semua");
  const [searchText, setSearchText] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("semua");

  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 10;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
    fetchDepartments();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(response.data.data || []);
    } catch (e) {
      console.error("Gagal fetch user:", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await axios.get("http://localhost:3000/departments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDepartments(response.data.data || []);
    } catch (e) {
      console.error("Gagal fetch departments:", e);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesDept =
      selectedDept === "semua" ||
      (user.position?.division?.department?.name &&
        user.position.division.department.name.toLowerCase() ===
          selectedDept.toLowerCase());

    const matchesStatus =
      selectedStatus === "semua" ||
      (user.status &&
        user.status.toLowerCase() === selectedStatus.toLowerCase());

    const matchesSearch =
      searchText === "" ||
      (user.nip && user.nip.toLowerCase().includes(searchText.toLowerCase())) ||
      (user.firstName &&
        user.firstName.toLowerCase().includes(searchText.toLowerCase())) ||
      (user.middleName &&
        user.middleName.toLowerCase().includes(searchText.toLowerCase())) ||
      (user.email &&
        user.email.toLowerCase().includes(searchText.toLowerCase()));

    return matchesDept && matchesStatus && matchesSearch;
  });

  const exportPDF = () => {
    const doc = new jsPDF();

    const headers = [
      "No",
      "NIP",
      "Nama Lengkap",
      "Email",
      "Fungsi",
      "Unit",
      "Jabatan",
      "Profesi",
      "Jam Kerja",
      "Status",
      "Role",
    ];

    const rows = filteredUsers.map((u, index) => [
      index + 1,
      u.nip,
      [u.firstName, u.middleName, u.lastName].filter(Boolean).join(" "),
      u.email,
      u.position?.division?.department?.name || "-",
      u.position?.division?.name || "-",
      u.position?.name || "-",
      u.profession?.name || "-",
      u.workShift?.name || "-",
      u.status,
      u.role?.name || "-",
    ]);

    autoTable(doc, {
      head: [headers],
      body: rows,
      startY: 20,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [41, 128, 185] },
    });

    doc.text("Tabel User Aplikasi Presensi Karyawan", 14, 15);
    doc.save("user_report.pdf");
  };

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  return (
    <div className="user-report-container">
      <div className="card">
        <h2>Laporan Data Karyawan</h2>
        <div className="card-header">
          <h3>Filter</h3>
        </div>
        <div className="filter-section">
          <input
            type="text"
            placeholder="Cari nama, NIP, atau email..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
          >
            <option value="semua">Semua Departemen</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.name}>
                {dept.name}
              </option>
            ))}
          </select>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="semua">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="cuti">Cuti</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
          <button onClick={exportPDF}>Export PDF</button>
          <button type="button" onClick={() => navigate("/report/preview")}>
            Preview PDF
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: "20px" }}>
        <div className="card-header">
          <h3>Data Karyawan</h3>
        </div>

        {loading ? (
          <div className="loading-wrapper">
            <div className="spinner"></div>
            <p>Memuat data...</p>
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table className="user-report-table">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>NIP</th>
                    <th>Nama Lengkap</th>
                    <th>Email</th>
                    <th>Departemen</th>
                    <th>Divisi</th>
                    <th>Posisi</th>
                    <th>Profesi</th>
                    <th>Telepon</th>
                    <th>Jam Kerja</th>
                    <th>Status</th>
                    <th>Role</th>
                    <th>Tanggal Bergabung</th>
                  </tr>
                </thead>
                <tbody>
                  {currentUsers.map((u, index) => (
                    <tr key={u.id}>
                      <td>{indexOfFirstUser + index + 1}</td>
                      <td>{u.nip}</td>
                      <td>
                        {[u.firstName, u.middleName].filter(Boolean).join(" ")}
                      </td>
                      <td>{u.email}</td>
                      <td>{u.position?.division?.department?.name || "-"}</td>
                      <td>{u.position?.division?.name || "-"}</td>
                      <td>{u.position?.name || "-"}</td>
                      <td>{u.profession?.name || "-"}</td>
                      <td>{u.phone || "-"}</td>
                      <td>{u.workShift?.name || "-"}</td>
                      <td>{u.status}</td>
                      <td>{u.role?.name || "-"}</td>
                      <td>{u.joinDate || "-"}</td>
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

export default UserReport;

// <div className="user-report-container"> */
//   <div className="card">
//     <h2>Laporan Data Karyawan</h2>
//     <div className="card-header">
//       <h3>Filter</h3>
//     </div>
//     <div className="filter-section">
//       <input
//         type="text"
//         placeholder="Cari nama, NIP, atau email..."
//         value={searchText}
//         onChange={(e) => setSearchText(e.target.value)}
//       />
//       <select
//         value={selectedDept}
//         onChange={(e) => setSelectedDept(e.target.value)}
//       >
//         <option value="semua">Semua Departemen</option>
//         {departments.map((dept) => (
//           <option key={dept.id} value={dept.name}>
//             {dept.name}
//           </option>
//         ))}
//       </select>
//       <select
//         value={selectedStatus}
//         onChange={(e) => setSelectedStatus(e.target.value)}
//       >
//         <option value="semua">Semua Status</option>
//         <option value="aktif">Aktif</option>
//         <option value="cuti">Cuti</option>
//         <option value="nonaktif">Nonaktif</option>
//       </select>
//       <button onClick={exportPDF}>Export PDF</button>
//       <button type="button" onClick={() => navigate("/report/preview")}>
//         Preview PDF
//       </button>
//     </div>
//   </div>

//   <div className="card" style={{ marginTop: "20px" }}>
//     <div className="card-header">
//       <h3>Data Karyawan</h3>
//     </div>

//     <div className="table-wrapper">
//       <table className="user-report-table">
//         <thead>
//           <tr>
//             <th>No</th>
//             <th>NIP</th>
//             <th>Nama Lengkap</th>
//             <th>Email</th>
//             <th>Departemen</th>
//             <th>Divisi</th>
//             <th>Posisi</th>
//             <th>Profesi</th>
//             <th>Telepon</th>
//             <th>Jam Kerja</th>
//             <th>Status</th>
//             <th>Role</th>
//             <th>Tanggal Bergabung</th>
//           </tr>
//         </thead>
//         <tbody>
//           {filteredUsers.length > 0 ? (
//             filteredUsers.map((u, index) => (
//               //   {currentUsers.length > 0 ? (
//               //     currentUsers.map((u, index) => (
//               <tr key={u.id}>
//                 <td>{index + 1}</td>
//                 <td>{u.nip}</td>
//                 <td>
//                   {[u.firstName, u.middleName, u.lastName]
//                     .filter(Boolean)
//                     .join(" ")}
//                 </td>
//                 <td>{u.email}</td>
//                 <td>{u.position?.division?.department?.name || "-"}</td>
//                 <td>{u.position?.division?.name || "-"}</td>
//                 <td>{u.position?.name || "-"}</td>
//                 <td>{u.profession?.name || "-"}</td>
//                 <td>{u.phone || "-"}</td>
//                 <td>{u.workShift?.name || "-"}</td>
//                 <td>{u.status}</td>
//                 <td>{u.role?.name || "-"}</td>
//                 <td>{u.joinDate || "-"}</td>
//               </tr>
//             ))
//           ) : (
//             <tr>
//               <td colSpan="11" style={{ textAlign: "center" }}>
//                 Tidak ada data
//               </td>
//             </tr>
//           )}
//         </tbody>
//       </table>
//       {totalPages > 1 && (
//         <div className="pagination">
//           <button
//             disabled={currentPage === 1}
//             onClick={() => setCurrentPage((prev) => prev - 1)}
//           >
//             Prev
//           </button>
//           <span>
//             Halaman {currentPage} dari {totalPages}
//           </span>
//           <button
//             disabled={currentPage === totalPages}
//             onClick={() => setCurrentPage((prev) => prev + 1)}
//           >
//             Next
//           </button>
//         </div>
//       )}
//     </div>
//   </div>
// </div>

//   const handleNextPage = () => {
//     if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
//   };

//   const handlePrevPage = () => {
//     if (currentPage > 1) setCurrentPage((prev) => prev - 1);
//   };

//   const exportCSV = () => {
//     const headers = [
//       "NIP",
//       "Nama Lengkap",
//       "Email",
//       "Departemen",
//       "Divisi",
//       "Posisi",
//       "Profesi",
//       "Jam Kerja",
//       "Status",
//       "Role",
//     ];

//     const rows = filteredUsers.map((u) => [
//       u.nip,
//       [u.firstName, u.middleName, u.lastName].filter(Boolean).join(" "),
//       u.email,
//       u.position?.division?.department?.name || "-",
//       u.position?.division?.name || "-",
//       u.position?.name || "-",
//       u.profession?.name || "-",
//       u.workShift?.name || "-",
//       u.status,
//       u.role?.name || "-",
//     ]);

//     let csvContent =
//       "data:text/csv;charset=utf-8," +
//       [headers, ...rows].map((e) => e.join(",")).join("\n");

//     const encodedUri = encodeURI(csvContent);
//     const link = document.createElement("a");
//     link.setAttribute("href", encodedUri);
//     link.setAttribute("download", "user_report.csv");
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };
