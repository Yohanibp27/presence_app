import axios from "axios";
import React, { useEffect, useState } from "react";

const EditLeaveType = ({ id, onClose, onSuccess }) => {
  const token = localStorage.getItem("token");
  const [levaes, setLeaves] = useState({
    name: "",
    active: "",
  });

  useEffect(() => {
    getLeavesTypeId();
  }, []);

  const getLeavesTypeId = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/leavetypes/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setLeaves(res.data.data);
    } catch (e) {
      console.log("Gagal mengambil data jenis pengajuan", e);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(
        `http://localhost:3000/leavetypes/${id}`,
        {
          name: levaes.name,
          active: levaes.active,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("Berhasil mengupdate jenis pengajuan", res.data);
      onSuccess();
      alert("Jenis pengajuan berhasil diperbarui!");
    } catch (e) {
      console.log("Gagal mengambil data jenis pengajuan", e);
    }
  };
  return (
    <div className="add-leaveType-container">
      <button className="modal-close" onClick={onClose}>
        ✖
      </button>
      <h2 className="add-leaveType-header">Edit Jenis Pengajuan</h2>
      <form onSubmit={handleSubmit}>
        <div className="from-group">
          <label>Nama Jenis Pengajuan</label>
          <input
            type="text"
            className="input-field"
            placeholder="Masukkan nama jenis pengajuan"
            value={levaes.name}
            onChange={(e) => {
              setLeaves({ ...levaes, name: e.target.value });
            }}
            required
          />
          <label>Status</label>
          <div className="switch">
            <label>
              <input
                type="checkbox"
                checked={levaes.active}
                onChange={(e) =>
                  setLeaves({ ...levaes, active: e.target.checked })
                }
              />
              <span className="slider"></span>
            </label>
          </div>
          <div className="button-group">
            <button
              type="button"
              className="button is-danger"
              onClick={onClose}
            >
              Batal
            </button>
            <button type="submit" className="button is-success">
              Simpan
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditLeaveType;
