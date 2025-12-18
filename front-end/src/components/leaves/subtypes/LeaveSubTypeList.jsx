import axios from "axios";
import React, { useEffect, useState } from "react";
import AddLeaveSubType from "./AddLeaveSubType";
import EditLeaveSubType from "./EditLeaveSubType";
import "../../../style/LeaveSubType.css";

const LeaveSubTypeList = () => {
  const token = localStorage.getItem("token");
  const [leaveSubs, setLeaveSubs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editModal, setEditModal] = useState({ show: false, id: null });
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const leaveSubPerPage = 5;

  useEffect(() => {
    getLeaveSubTypes(token);
  }, []);

  const getLeaveSubTypes = async () => {
    try {
      const res = await axios.get("http://localhost:3000/leavesubtypes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setLeaveSubs(res.data.data);
    } catch (e) {
      console.log(e);
    }
  };

  const handleDelete = async (leaveSubId) => {
    try {
      await axios.delete(`http://localhost:3000/leavesubtypes/${leaveSubId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      getLeaveSubTypes();
      alert("Jenis Sub Pengajuan berhasil dihapus!");
    } catch (e) {
      if (e.response && e.response.status === 400) {
        alert(e.response.data.message);
      } else {
        alert("Terjadi kesalahan pada sever");
      }
      console.log(e);
    }
  };

  const indexOfLast = currentPage * leaveSubPerPage;
  const indexOfFirst = indexOfLast - leaveSubPerPage;
  const currents = leaveSubs.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(leaveSubs.length / leaveSubPerPage);
  return (
    <div className="leaveSubType-container">
      <div className="card">
        <div className="levaeSubList-header">
          <h2>Tabel Jenis Sub Pengajuan</h2>
          <div className="right-actions">
            <input
              type="text"
              placeholder="Cari jenis sub pengajuan..."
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
              Tambah Jenis Sub Pengajuan
            </button>
          </div>
        </div>

        <div className="table-container">
          <table className="table is-striped is-fullwidth is-hoverable leaveslist-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Nama Sub Pengajuan</th>
                <th>Jenis Pengajuan</th>
                <th>Wajib Bukti</th>
                <th>Izin Hari yang Sama</th>
                <th>Jam Batas Pengajuan (Jika Izin di Hari yang Sama)</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currents.length > 0 ? (
                currents.map((leaveSub, id) => (
                  <tr key={leaveSub.id}>
                    <td>{indexOfFirst + id + 1}</td>
                    <td>{leaveSub.name}</td>
                    <td>{leaveSub.leavetype?.name ?? "-"}</td>
                    <td>{leaveSub.requireEvidence ? "Ya" : "Tidak"} </td>
                    <td>{leaveSub.allowSameDay ? "Ya" : "Tidak"}</td>
                    <td>
                      {leaveSub.allowSameDay
                        ? `Maks. pukul ${leaveSub.cutoffHour}.00 WIB`
                        : "-"}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="button is-info"
                          onClick={() =>
                            setEditModal({ show: true, id: leaveSub.id })
                          }
                        >
                          Edit
                        </button>
                        <button
                          className="button is-danger"
                          onClick={async () => {
                            if (
                              window.confirm(
                                `Apakah yakin ingin menghapus jenis pengajuan ${leaveSubs.name}?`
                              )
                            ) {
                              handleDelete(leaveSubs.id);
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
            <AddLeaveSubType
              onClose={() => setShowModal(false)}
              onSuccess={() => {
                getLeaveSubTypes();
                setShowModal(false);
              }}
            />
          </div>
        </div>
      )}
      {editModal.show && (
        <div className="modal-overlay">
          <div className="modal-content-wrapper">
            <EditLeaveSubType
              id={editModal.id}
              onClose={() => setEditModal({ show: false, id: null })}
              onSuccess={() => {
                getLeaveSubTypes();
                setEditModal({ show: false, id: null });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaveSubTypeList;
