import axios from "axios";
import { useState, useEffect } from "react";
import AddDepartment from "./AddDepartment";
import EditDepartment from "./EditDepartment";
import "../../../style/Department.css";

const DepartmentList = () => {
  const token = localStorage.getItem("token");
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editModal, setEditModal] = useState({ show: false, id: null });
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  useEffect(() => {
    getDepartments(token);
  }, []);

  const getDepartments = async () => {
    try {
      const response = await axios.get("http://localhost:3000/departments", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setDepartments(response.data.data);
    } catch (e) {
      console.log(e);
    }
  };

  const handleDelete = async (departmentId) => {
    try {
      await axios.delete(`http://localhost:3000/departments/${departmentId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      getDepartments();
      alert("Departemen berhasil dihapus!");
    } catch (e) {
      if (e.response && e.response.status === 400) {
        alert(e.response.data.message);
      } else {
        alert("Terjadi kesalahan pada server.");
      }
      console.log(e);
    }
  };

  const filteredDepartments = departments.filter((dept) =>
    dept.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastDepartment = currentPage * usersPerPage;
  const indexOfFirstDepartment = indexOfLastDepartment - usersPerPage;
  const currentDepartments = filteredDepartments.slice(
    indexOfFirstDepartment,
    indexOfLastDepartment
  );
  const totalPages = Math.ceil(filteredDepartments.length / usersPerPage);

  return (
    <div className="department-container">
      <div className="card">
        <div className="list-header">
          <h2>Tabel Departemen</h2>
          <div className="right-actions">
            <input
              type="text"
              placeholder="Cari departemen..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
            <button
              type="button"
              className="button is-success"
              onClick={() => setShowModal(true)}
            >
              Tambah Departemen
            </button>
          </div>
        </div>
        <div className="table-cont">
          {/* <div className="container"> */}
          <table className="table is-striped is-fullwidth">
            <thead>
              <tr>
                <th>No</th>
                <th>Nama Departemen</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentDepartments.length > 0 ? (
                currentDepartments.map((department, id) => {
                  return (
                    <tr key={department.id}>
                      <td>{indexOfFirstDepartment + id + 1}</td>
                      <td>{department.name}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="button is-info"
                            onClick={() =>
                              setEditModal({ show: true, id: department.id })
                            }
                          >
                            Edit
                          </button>
                          <button
                            className="button is-danger"
                            onClick={async () => {
                              if (
                                window.confirm(
                                  `Apakah yakin ingin menghapus departemen ${department.name}?`
                                )
                              ) {
                                handleDelete(department.id);
                              }
                            }}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="3" style={{ textAlign: "center" }}>
                    Tidak ada data departemen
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
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content-wrapper">
            <AddDepartment
              onClose={() => setShowModal(false)}
              onSuccess={() => {
                getDepartments();
                setShowModal(false);
              }}
            />
          </div>
        </div>
      )}
      {editModal.show && (
        <div className="modal-overlay">
          <div className="modal-content-wrapper">
            <EditDepartment
              id={editModal.id}
              onClose={() => setEditModal({ show: false, id: null })}
              onSuccess={() => {
                getDepartments();
                setEditModal({ show: false, id: null });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentList;
