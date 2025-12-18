import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../style/AddShift.css";

const AddShift = ({ onClose, onSuccess }) => {
  const [form, setForm] = useState({ userId: "", workShiftId: "", date: "" });
  const [users, setUsers] = useState([]);
  const [workShifts, setWorkShifts] = useState([]);
  const token = localStorage.getItem("token");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const fetchData = async () => {
    const [userRes, shiftRes] = await Promise.all([
      axios.get("http://localhost:3000/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
      axios.get("http://localhost:3000/workshifts", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
    ]);

    const userData = Array.isArray(userRes.data)
      ? userRes.data
      : userRes.data.users || userRes.data.data || [];

    const shiftData = Array.isArray(shiftRes.data)
      ? shiftRes.data
      : shiftRes.data.workShifts || shiftRes.data.data || [];

    const filteredUsers = userData.filter(
      (u) =>
        u.employmentType?.toLowerCase() === "shift" &&
        u.status?.toLowerCase() === "aktif"
    );

    setUsers(filteredUsers);
    setWorkShifts(shiftData);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:3000/shifts", form, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      alert("Shift berhasil ditambahkan!");
      onSuccess();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal menambahkan shift");
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  return (
    <div className="add-shift-container">
      <button className="modal-close" onClick={onClose}>
        ✖
      </button>
      <h2 className="add-shift-header">Tambah Shift Karyawan</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nama Karyawan</label>
          <select
            name="userId"
            value={form.userId}
            onChange={handleChange}
            required
          >
            <option value="">Pilih User</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.firstName} {u.middleName} ({u.nip}) - {u.employmentType} -{" "}
                {u.status} - {u.position?.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Shift</label>
          <select
            name="workShiftId"
            value={form.workShiftId}
            onChange={handleChange}
            required
          >
            <option value="">Pilih Shift</option>
            {workShifts.map((ws) => (
              <option key={ws.id} value={ws.id}>
                {ws.name}: {ws.startTime} - {ws.endTime}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Tanggal</label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="button-group">
          <button type="button" className="button is-danger" onClick={onClose}>
            Batal
          </button>
          <button type="submit" className="button is-success">
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddShift;
