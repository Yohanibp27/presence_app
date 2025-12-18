import { useState, useEffect } from "react";
import axios from "axios";
import AddProfession from "./AddProfession";
import EditProfession from "./EditProfession";
import '../../../style/Profession.css';

const ProfessionList = () => {
  const token = localStorage.getItem("token");
  const [professions, setProfessions] = useState([]);
  const [addModal, setAddModal] = useState(false);
  const [editModal, setEditModal] = useState({ show: false, id: null });
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  useEffect(() => {
    getProfessions();
  }, []);

  const getProfessions = async () => {
    try {
      const resonse = await axios.get("http://localhost:3000/professions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setProfessions(resonse.data.data);
    } catch (e) {
      console.log(e);
    }
  };

  const handleDelete = async (professionId) => {
    try {
      await axios.delete(`http://localhost:3000/professions/${professionId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      getProfessions();
      alert("Berhasil hapus profesi");
    } catch (e) {
      if (e.response && e.response.status === 400) {
        alert(e.response.data.message);
      } else {
        alert("Terjadi kesalahan pada server.");
      }
      console.log(e);
    }
  };

  const filteredProfessions = professions.filter((prof) =>
    prof.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const indexOfLast = currentPage * usersPerPage;
  const indexOfFirst = indexOfLast - usersPerPage;
  const currentProfessions = filteredProfessions.slice(
    indexOfFirst,
    indexOfLast
  );
  const totalPages = Math.ceil(filteredProfessions.length / usersPerPage);

  return (
    <div className="profession-container">
      <div className="card">
        <div className="list-header">
          <h2>Tabel Profesi</h2>
          <div className="right-actions">
            <input
              type="text"
              placeholder="Cari profesi..."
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
              Tambah Profesi
            </button>
          </div>
        </div>
        <table className="table is-striped is-fullwidth">
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Profesi</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {currentProfessions.length > 0 ? (
              currentProfessions.map((profession, id) => (
                <tr key={profession.id}>
                  <td>{indexOfFirst + id + 1}</td>
                  <td>{profession.name}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        type="button"
                        className="button is-info"
                        onClick={() =>
                          setEditModal({ show: true, id: profession.id })
                        }
                      >
                        Edit
                      </button>
                      <button
                        className="button is-danger"
                        onClick={() => handleDelete(profession.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" style={{ textAlign: "center" }}>
                  Tidak ada data profesi
                </td>
              </tr>
            )}
          </tbody>
        </table>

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
            <AddProfession
              onClose={() => setAddModal(false)}
              onSuccess={() => {
                getProfessions();
                setAddModal(false);
              }}
            />
          </div>
        </div>
      )}

      {editModal.show && (
        <div className="modal-overlay">
          <div className="modal-content-wrapper">
            <EditProfession
              id={editModal.id}
              onClose={() => setEditModal({ show: false, id: null })}
              onSuccess={() => {
                getProfessions();
                setEditModal({ show: false, id: null });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfessionList;
