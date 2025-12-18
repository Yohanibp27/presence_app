import axios from "axios";
import React, { useState } from "react";
import "../../../style/AddLeaveType.css";

const AddLeaveType = ({ onClose, onSuccess }) => {
  const token = localStorage.getItem("token");
  const [leaves, setLeaves] = useState({
    name: "",
    active: true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        "http://localhost:3000/leaveTypes",
        { name: leaves.name, active: leaves.active },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert("Jenis pengajuan berhasil ditambahkan!");
      onSuccess();
    } catch (e) {
      console.log(e);
      alert("Gagal menambahkan jenis pengajuan");
    }
  };

  return (
    <div className="add-leaveType-container">
      <button className="modal-close" onClick={onClose}>
        ✖
      </button>
      <h2 className="add-leaveType-header">Tambah Jenis Pengajuan</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nama Jenis Pengajuan</label>
          <input
            type="text"
            className="input-field"
            placeholder="Masukkan nama jenis pengajuan"
            onChange={(e) => {
              setLeaves({ ...leaves, name: e.target.value });
            }}
            required
          />
          <label>Status</label>
          <div className="switch">
            <label>
              <input type="checkbox" />
              <span className="slider"></span>
            </label>
          </div>

          <div className="button-group">
            <button className="button is-danger" onClick={onClose}>
              Batas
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

export default AddLeaveType;
