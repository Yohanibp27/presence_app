import axios from "axios";
import { useState, useEffect } from "react";
import AddUser from "./AddUser";
import EditUser from "./EditUser";
import "../../style/UserList.css";

const UserList = () => {
  const token = localStorage.getItem("token");
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState("semua");
  const [searchText, setSearchText] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("semua");

  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  //   const [countDokter, setCountDokter] = useState(0);
  //   const [countPerawat, setCountPerawat] = useState(0);
  //   const [countBidan, setCountBidan] = useState(0);
  //   const [countNonMedis, setCountNonMedis] = useState(0);

  const [newDokter, setNewDokter] = useState(0);
  const [newPerawat, setNewPerawat] = useState(0);
  const [newBidan, setNewBidan] = useState(0);
  const [newNonMedis, setNewNonMedis] = useState(0);
  const newUsersThisMonth = newDokter + newPerawat + newBidan + newNonMedis;

  useEffect(() => {
    getUsers();
    fetchDepartments();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedDept, selectedStatus, searchText]);

  const fetchDepartments = async () => {
    try {
      const response = await axios.get("http://localhost:3000/departments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDepartments(response.data.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const getUsers = async () => {
    try {
      const response = await axios.get("http://localhost:3000/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const sortedUsers = (response.data.data || []).sort(
        (a, b) => b.id - a.id
      );
      setUsers(sortedUsers);

      //   const now = new Date();
      //   const currentMonth = now.getMonth();
      //   const currentYear = now.getFullYear();

      //   let dokter = 0,
      //     perawat = 0,
      //     bidan = 0,
      //     nonMedis = 0;

      let newDok = 0,
        newPer = 0,
        newBid = 0,
        newNon = 0;

      //   sortedUsers.forEach((user) => {
      //     const prof = user.profession?.name?.toLowerCase() || "";
      //     const joined = user.joinDate
      //       ? new Date(user.joinDate)
      //       : new Date(user.createdAt);
      //     const isThisMonth =
      //       joined.getMonth() === currentMonth &&
      //       joined.getFullYear() === currentYear;

      // if (prof.includes("dokter")) {
      //   dokter++;
      //   if (isThisMonth) newDok++;
      // } else if (prof.includes("bidan")) {
      //   bidan++;
      //   if (isThisMonth) newBid++;
      // } else if (
      //   prof.includes("perawat") ||
      //   prof.includes("anestesi") ||
      //   prof.includes("fisioterapis") ||
      //   prof.includes("radiografer") ||
      //   prof.includes("apoteker") ||
      //   prof.includes("asisten apoteker") ||
      //   prof.includes("dokpol") ||
      //   prof.includes("psikolog") ||
      //   prof.includes("perekam medis")
      // ) {
      //   perawat++;
      //   if (isThisMonth) newPer++;
      // } else {
      //   nonMedis++;
      //   if (isThisMonth) newNon++;
      // }
      //   });

      //   setCountDokter(dokter);
      //   setCountPerawat(perawat);
      //   setCountBidan(bidan);
      //   setCountNonMedis(nonMedis);

      setNewDokter(newDok);
      setNewPerawat(newPer);
      setNewBidan(newBid);
      setNewNonMedis(newNon);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (userId) => {
    try {
      await axios.delete(`http://localhost:3000/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      getUsers();
      alert("User berhasil dihapus!");
    } catch (e) {
      console.log(e);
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

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;

  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  const totalAktif = filteredUsers.filter(
    (u) => u.status.toLowerCase() === "aktif"
  ).length;
  const totalCuti = filteredUsers.filter(
    (u) => u.status.toLowerCase() === "cuti"
  ).length;
  const totalNonaktif = filteredUsers.filter(
    (u) => u.status.toLowerCase() === "nonaktif"
  ).length;

  const countByProfession = (type) => {
    return filteredUsers.filter((user) => {
      const prof = user.profession?.name?.toLowerCase() || "";

      if (type === "dokter") return prof.includes("dokter");
      if (type === "bidan") return prof.includes("bidan");
      if (type === "perawat")
        return (
          prof.includes("perawat") ||
          prof.includes("anestesi") ||
          prof.includes("fisioterapis") ||
          prof.includes("radiografer") ||
          prof.includes("apoteker") ||
          prof.includes("asisten apoteker") ||
          prof.includes("dokpol") ||
          prof.includes("psikolog") ||
          prof.includes("perekam medis")
        );

      if (type === "nonmedis")
        return !(
          prof.includes("dokter") ||
          prof.includes("bidan") ||
          prof.includes("perawat") ||
          prof.includes("anestesi") ||
          prof.includes("fisioterapis") ||
          prof.includes("radiografer") ||
          prof.includes("apoteker") ||
          prof.includes("asisten apoteker") ||
          prof.includes("dokpol") ||
          prof.includes("psikolog") ||
          prof.includes("perekam medis")
        );
    }).length;
  };

  return (
    <div className="users-container">
      <div className="filter-card">
        <h3 className="title">Filter Karyawan</h3>
        <div className="filter-grid">
          <div>
            <label className="label">Karyawan</label>
            <input
              className="input"
              type="text"
              name="name"
              id=""
              placeholder="Cari nama, NIP, atau email..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Departemen</label>
            <select
              className="input"
              name="departement"
              id="department"
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
              }}
            >
              <option value="semua">Semua Departemen</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.name}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Status Karyawan</label>
            <select
              className="input"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="semua">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="cuti">Cuti</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>
      </div>

      <section className="status-section">
        <div className="status-card">
          <h3>{filteredUsers.length}</h3>
          <p>Total Karyawan</p>
          <span className="badge plus">
            {newUsersThisMonth > 0 ? `+${newUsersThisMonth}` : "0"}
          </span>
        </div>
        <div className="status-card dokter">
          {/* <h3>{countDokter}</h3> */}
          <h3>{countByProfession("dokter")}</h3>
          <p>Dokter</p>
          <span className="badge plus">
            {newDokter > 0 ? `+${newDokter}` : "0"}
          </span>
        </div>
        <div className="status-card">
          {/* <h3>{countPerawat}</h3> */}
          <h3>{countByProfession("perawat")}</h3>
          <p>Perawat</p>
          <span className="badge plus">
            {newPerawat > 0 ? `+${newPerawat}` : "0"}
          </span>
        </div>
        <div className="status-card">
          {/* <h3>{countBidan}</h3> */}
          <h3>{countByProfession("bidan")}</h3>
          <p>Bidan</p>
          <span className="badge plus">
            {newBidan > 0 ? `+${newBidan}` : "0"}
          </span>
        </div>
        <div className="status-card">
          {/* <h3>{countNonMedis}</h3> */}
          <h3>{countByProfession("nonmedis")}</h3>
          <p>Non Tenaga Medis</p>
          <span className="badge plus">
            {newNonMedis > 0 ? `+${newNonMedis}` : "0"}
          </span>
        </div>
      </section>

      {/* <div className="columns mt-5 is-centered"> */}
      <div className="userlist-card">
        <div className="userlist-header">
          <h3>Daftar Karyawan</h3>
          <button
            type="button"
            className="button is-success"
            onClick={() => setShowAddModal(true)}
          >
            Tambah Karyawan
          </button>
        </div>

        <div className="column is-half">
          <div className="table-container">
            <table className="table is-striped is-fullwidth is-hoverable  userlist-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>NIP</th>
                  <th>Nama</th>
                  <th>Departemen</th>
                  <th>Posisi</th>
                  <th>Role</th>
                  <th>Tipe</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {currentUsers.length > 0 ? (
                  currentUsers.map((user, index) => (
                    <tr key={user.id}>
                      <td>{indexOfFirstUser + index + 1}</td>
                      <td>{user.nip}</td>
                      <td>
                        <div className="user-details">
                          <img
                            src={user.avatarUrl}
                            alt={user.middleName}
                            className="user-avatar"
                          />
                          <div className="user-info">
                            <strong>
                              {[user.firstName, user.middleName]
                                .filter(Boolean)
                                .join(" ")}
                            </strong>
                            <small>{user.email}</small>
                          </div>
                        </div>
                        {/* <div>
                          <strong>
                            {[user.firstName, user.middleName]
                              .filter(Boolean)
                              .join(" ")}
                          </strong>
                          <br />
                          <small>{user.email}</small>
                        </div> */}
                      </td>
                      <td>{user.position?.division?.department?.name}</td>
                      <td>{user.position?.name}</td>
                      <td>
                        <span
                          className={`tag ${
                            user.role?.name === "Manager"
                              ? "is-info"
                              : "is-light"
                          }`}
                        >
                          {user.role?.name}
                        </span>
                      </td>
                      <td>{user.employmentType}</td>
                      {/* <td>
                        <span className="tag is-warning">
                          {user.workShift?.name || "-"}
                        </span>
                      </td> */}
                      <td>
                        <span
                          className={`status-badge ${
                            user.status.toLowerCase() === "aktif"
                              ? "active"
                              : user.status.toLowerCase() === "cuti"
                              ? "cuti"
                              : "inactive"
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="button is-info"
                            onClick={() => {
                              setSelectedUser(user);
                              setShowEditModal(true);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="button is-danger"
                            onClick={async () => {
                              if (
                                window.confirm(
                                  `Apakah yakin ingin menghapus user ${user.firstName} ${user.middleName}?`
                                )
                              ) {
                                handleDelete(user.id);
                              }
                            }}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" style={{ textAlign: "center" }}>
                      Tidak ada data user
                    </td>
                  </tr>
                )}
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
        </div>
      </div>

      {showAddModal && (
        <AddUser
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            getUsers();
            setShowAddModal(false);
          }}
        />
      )}
      {showEditModal && selectedUser && (
        <EditUser
          userData={selectedUser}
          onClose={() => setShowEditModal(false)}
          onSuccess={() => {
            getUsers();
            setShowEditModal(false);
          }}
        />
      )}
    </div>
  );
};

export default UserList;
