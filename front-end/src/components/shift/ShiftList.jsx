import React, { useEffect, useState } from "react";
import axios from "axios";
import '../../style/ShiftList.css';
import AddShift from "../shift/AddShift";
import EditShift from "../shift/EditShift";

const ShiftList = () => {
  const token = localStorage.getItem("token");
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const shiftsPerPage = 5;

  const [addModal, setAddModal] = useState(false);
  const [editModal, setEditModal] = useState({ show: false, id: null });

  const getShifts = async () => {
    try {
      const res = await axios.get("http://localhost:3000/shifts", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      //   setShifts(res.data.data);
      const sortedShifts = (res.data.data || []).sort((a, b) => b.id - a.id);
      setShifts(sortedShifts);
      setLoading(false);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const deleteShift = async (id) => {
    if (!window.confirm("Yakin ingin menghapus shift ini?")) return;
    try {
      await axios.delete(`http://localhost:3000/shifts/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      getShifts();
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getShifts();
  }, [token]);

  const indexOfLastShift = currentPage * shiftsPerPage;
  const indexOfFirstShift = indexOfLastShift - shiftsPerPage;
  const currentShifts = shifts.slice(indexOfFirstShift, indexOfLastShift);
  const totalPages = Math.ceil(shifts.length / shiftsPerPage);

  if (loading) return <p className="p-4">Memuat data...</p>;

  return (
    <div className="shiftlist-container">
      <div className="shiftlist-header">
        <h2>Daftar Shift Tenaga Medis</h2>
        <button
          type="button"
          className="button is-success"
          onClick={() => setAddModal(true)}
        >
          Tambah Shift
        </button>
      </div>

      <table className="shiftlist-table">
        <thead>
          <tr>
            <th>No</th>
            <th>Nama</th>
            <th>NIP</th>
            <th>Shift</th>
            <th>Jam Kerja</th>
            <th>Tanggal</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {currentShifts.length > 0 ? (
            currentShifts.map((shift, index) => (
              <tr key={shift.id}>
                <td>{indexOfFirstShift + index + 1}</td>
                <td>
                  {shift.user
                    ? `${shift.user.firstName} ${shift.user.middleName || ""}`
                    : "-"}
                </td>
                <td>{shift.user?.nip || "-"}</td>
                <td>
                  <span className="badge shift">
                    {shift.workShift?.name || "-"}
                  </span>
                </td>
                <td>
                  {shift.workShift
                    ? `${shift.workShift.startTime} - ${shift.workShift.endTime}`
                    : "-"}
                </td>
                <td>{shift.date}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="btn btn-edit"
                      onClick={() => setEditModal({ show: true, id: shift.id })}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-delete"
                      onClick={() => deleteShift(shift.id)}
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" className="no-data">
                Tidak ada data shift
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn-page"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
          >
            Prev
          </button>
          <span>
            Halaman {currentPage} dari {totalPages}
          </span>
          <button
            className="btn-page"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
          >
            Next
          </button>
        </div>
      )}

      {addModal && (
        <div className="modal-overlay">
          <div className="modal-content-wrapper">
            <AddShift
              onClose={() => setAddModal(false)}
              onSuccess={() => {
                getShifts();
                setAddModal(false);
              }}
            />
          </div>
        </div>
      )}
      {editModal.show && (
        <div className="modal-overlay">
          <div className="modal">
            <EditShift
              id={editModal.id}
              onClose={() => setEditModal({ show: false, id: null })}
              onSuccess={() => {
                getShifts();
                setEditModal({ show: false, id: null });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ShiftList;
