import axios from "axios";
import React, { useEffect, useState } from "react";
import AddLeaveType from "./AddLeaveType";
import EditLeaveType from "./EditLeaveType";
import "../../../style/LeaveType.css";

const LeaveTypeList = () => {
  const token = localStorage.getItem("token");
  const [leaves, setLeaves] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editModal, setEditModal] = useState({ show: false, id: null });
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const leavePerPage = 5;

  useEffect(() => {
    getLeaveTypes(token);
  }, []);

  const getLeaveTypes = async () => {
    try {
      const res = await axios.get("http://localhost:3000/leavetypes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setLeaves(res.data.data);
    } catch (e) {
      console.log(e);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await axios.patch(
        `http://localhost:3000/leavetypes/${id}`,
        { active: !currentStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      getLeaveTypes();
    } catch (error) {
      alert("Gagal mengubah status");
      console.log(error);
    }
  };

  const handleDelete = async (leaveId) => {
    try {
      await axios.delete(`http://localhost:3000/leavetypes/${leaveId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      getLeaveTypes();
      alert("Jenis Pengajuan berhasil dihapus!");
    } catch (e) {
      if (e.response && e.response.status === 400) {
        alert(e.response.data.message);
      } else {
        alert("Terjadi kesalahan pada sever");
      }
      console.log(e);
    }
  };

  const indexOfLast = currentPage * leavePerPage;
  const indexOfFirst = indexOfLast - leavePerPage;
  const currents = leaves.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(leaves.length / leavePerPage);
  return (
    <div className="leaveType-container">
      <div className="card">
        <div className="leaveList-header">
          <h2>Tabel Jenis Pengajuan</h2>
          <div className="right-actions">
            <input
              type="text"
              placeholder="Cari jenis pengajuan..."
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
              Tambah Jenis Pengajuan
            </button>
          </div>
        </div>

        <div className="table-container">
          <table className="table is-striped is-fullwidth is-hoverable leaveslist-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Nama</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currents.length > 0 ? (
                currents.map((leave, id) => {
                  return (
                    <tr key={leave.id}>
                      <td>{indexOfFirst + id + 1}</td>
                      <td>{leave.name}</td>
                      <td>
                        <div className="switch">
                          <label>
                            <input
                              type="checkbox"
                              checked={leave.active}
                              onChange={() =>
                                handleToggleStatus(leave.id, leave.active)
                              }
                            />
                            <span className="slider"></span>
                          </label>
                        </div>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="button is-info"
                            onClick={() =>
                              setEditModal({ show: true, id: leave.id })
                            }
                          >
                            Edit
                          </button>
                          <button
                            className="button is-danger"
                            onClick={async () => {
                              if (
                                window.confirm(
                                  `Apakah yakin ingin menghapus jenis pengajuan ${leave.name}?`
                                )
                              ) {
                                handleDelete(leave.id);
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
                    Tidak ada data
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
            <AddLeaveType
              onClose={() => setShowModal(false)}
              onSuccess={() => {
                getLeaveTypes();
                setShowModal(false);
              }}
            />
          </div>
        </div>
      )}
      {editModal.show && (
        <div className="modal-overlay">
          <div className="modal-content-wrapper">
            <EditLeaveType
              id={editModal.id}
              onClose={() => setEditModal({ show: false, id: null })}
              onSuccess={() => {
                getLeaveTypes();
                setEditModal({ show: false, id: null });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaveTypeList;
