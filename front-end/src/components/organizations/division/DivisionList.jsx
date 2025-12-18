import { useState, useEffect } from "react";
import axios from "axios";
import AddDivison from "./AddDivision";
import EditDivision from "./EditDivision";
import "../../../style/Division.css";

const DivisionList = () => {
  const token = localStorage.getItem("token");
  const [divisions, setDivisions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [addModal, setAddModal] = useState(false);
  const [editModal, setEditModal] = useState({ show: false, id: null });
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  useEffect(() => {
    getDivisions();
    getDepartments();
  }, []);

  const getDivisions = async () => {
    try {
      const response = await axios.get("http://localhost:3000/divisions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setDivisions(response.data.data);
    } catch (e) {
      console.log(e);
    }
  };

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

  const handleDelete = async (divisionId) => {
    try {
      await axios.delete(`http://localhost:3000/divisions/${divisionId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      getDivisions();
      alert("Divisi berhasil dihapus");
    } catch (e) {
      if (e.response && e.response.status === 400) {
        alert(e.response.data.message);
      } else {
        alert("Terjadi kesalahan pada server.");
      }
      console.log(e);
    }
  };

  const filteredDivisions = divisions.filter((divs) =>
    divs.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastDivision = currentPage * usersPerPage;
  const indexOfFirstDivision = indexOfLastDivision - usersPerPage;
  const currentDivisions = filteredDivisions.slice(
    indexOfFirstDivision,
    indexOfLastDivision
  );
  const totalPages = Math.ceil(filteredDivisions.length / usersPerPage);

  return (
    <div className="division-container">
      <div className="card">
        <div className="list-header">
          <h2>Tabel Divisi</h2>
          <div className="right-actions">
            <input
              type="text"
              placeholder="Cari divisi..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
            <button
              type="button"
              className="button is-success"
              onClick={() => setAddModal(true)}
            >
              Tambah Divisi
            </button>
          </div>
        </div>
        <div className="table-container">
          {" "}
          <table className="table is-striped is-fullwidth">
            <thead>
              <tr>
                <th>No</th>
                <th>Nama Divisi</th>
                <th>Nama Departemen</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentDivisions.length > 0 ? (
                currentDivisions.map((division, id) => {
                  const dept = departments.find(
                    (d) => d.id === division.departmentId
                  );
                  return (
                    <tr key={division.id}>
                      <td>{indexOfFirstDivision + id + 1}</td>
                      <td>{division.name}</td>
                      <td>{dept ? dept.name : "-"}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="button is-info"
                            onClick={() =>
                              setEditModal({ show: true, id: division.id })
                            }
                          >
                            Edit
                          </button>
                          <button
                            className="button is-danger"
                            onClick={async () => {
                              if (
                                window.confirm(
                                  `Apakah yakin ingin menghapus departemen ${division.name}?`
                                )
                              ) {
                                handleDelete(division.id);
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
                  <td colSpan="4" style={{ textAlign: "center" }}>
                    Tidak ada data divisi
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
      {addModal && (
        <div className="modal-overlay">
          <div className="modal-content-wrapper">
            <AddDivison
              onClose={() => setAddModal(false)}
              onSuccess={() => {
                getDivisions();
                setAddModal(false);
              }}
            />
          </div>
        </div>
      )}
      {editModal.show && (
        <div className="modal-overlay">
          <div className="modal-content-wrapper">
            <EditDivision
              id={editModal.id}
              onClose={() => setEditModal({ show: false, id: null })}
              onSuccess={() => {
                getDivisions();
                setEditModal({ show: false, id: null });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default DivisionList;
