import axios from "axios";
import { useState, useEffect } from "react";
import AddPosition from "./AddPosition";
import EditPosition from "./EditPosition";
import "../../../style/Position.css";

const PositionList = () => {
  const token = localStorage.getItem("token");
  const [positions, setPosition] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [addModal, setAddModal] = useState(false);
  const [editModal, setEditModal] = useState({ show: false, id: null });
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  useEffect(() => {
    getPositions();
    getDivisions();
  }, []);

  const getPositions = async () => {
    try {
      const response = await axios.get("http://localhost:3000/positions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setPosition(response.data.data);
    } catch (e) {
      console.error(e);
    }
  };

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

  const handleDelete = async (positionId) => {
    try {
      await axios.delete(`http://localhost:3000/positions/${positionId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      getPositions();
      alert("Posisi berhasil dihapus!");
    } catch (e) {
      if (e.response && e.response.status === 400) {
        alert(e.response.data.message);
      } else {
        alert("Terjadi kesalahan pada server.");
      }
      console.log(e);
    }
  };

  const filteredPositions = positions.filter((post) =>
    post.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const indexOfLast = currentPage * usersPerPage;
  const indexOfFirst = indexOfLast - usersPerPage;
  const currentPositions = filteredPositions.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredPositions.length / usersPerPage);

  return (
    <div className="position-container">
      <div className="card">
        <div className="list-header">
          <h2>Tabel Posisi</h2>
          <div className="right-actions">
            <input
              type="text"
              placeholder="Cari posisi..."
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
              Tambah Posisi
            </button>
          </div>
        </div>

        <div className="table-container">
          {" "}
          <table className="table is-striped is-fullwidth">
            <thead>
              <tr>
                <th>No</th>
                <th>Nama Posisi</th>
                <th>Nama Divisi</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentPositions.length > 0 ? (
                currentPositions.map((position, id) => {
                  const div = divisions.find(
                    (d) => d.id === position.divisionId
                  );
                  return (
                    <tr key={position.id}>
                      <td>{indexOfFirst + id + 1}</td>
                      <td>{position.name}</td>
                      <td>{div ? div.name : "-"}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="button is-info "
                            onClick={() =>
                              setEditModal({ show: true, id: position.id })
                            }
                          >
                            Edit
                          </button>
                          <button
                            className="button is-danger"
                            onClick={async () => {
                              if (
                                window.confirm(
                                  `Apakah yakin ingin menghapus posisi ${position.name}?`
                                )
                              ) {
                                handleDelete(position.id);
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
                    Tidak ada data posisi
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
            <AddPosition
              onClose={() => setAddModal(false)}
              onSuccess={() => {
                getPositions();
                setAddModal(false);
              }}
            />
          </div>
        </div>
      )}

      {editModal.show && (
        <div className="modal-overlay">
          <div className="modal-content-wrapper">
            <EditPosition
              id={editModal.id}
              onClose={() => setEditModal({ show: false, id: null })}
              onSuccess={() => {
                getPositions();
                setEditModal({ show: false, id: null });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
export default PositionList;
