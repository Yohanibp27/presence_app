import axios from "axios";
import React, { useEffect, useState } from "react";
import '../../style/EditShift.css';

const EditShift = ({ onClose, onSuccess, shiftId }) => {
  const id = shiftId;
  const token = localStorage.getItem("token");
  const [form, setForm] = useState({ userId: "", workShiftId: "", date: "" });
  const [users, setUsers] = useState([]);
  const [workShifts, setWorkShifts] = useState([]);
  //   const [loading, setLoading] = useState(true);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const fetchData = async () => {
    try {
      //   setLoading(true);
      const [userRes, shiftRes, currentShiftRes] = await Promise.all([
        axios.get("http://localhost:3000/users", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("http://localhost:3000/workshifts", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`http://localhost:3000/shifts/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const userData = Array.isArray(userRes.data)
        ? userRes.data
        : userRes.data.users || userRes.data.data || [];

      const shiftData = Array.isArray(shiftRes.data)
        ? shiftRes.data
        : shiftRes.data.workShifts || shiftRes.data.data || [];

      const currentShift =
        currentShiftRes.data?.data?.[0] || currentShiftRes.data?.shift || null;

      //   console.log("GET /shifts/:id RESPONSE:", currentShiftRes.data);

      const filteredUsers = userData.filter(
        (u) =>
          u.employmentType?.toLowerCase() === "shift" &&
          u.status?.toLowerCase() === "aktif"
      );

      setUsers(filteredUsers);
      setWorkShifts(shiftData);

      if (currentShift) {
        setForm({
          userId: Number(currentShift.userId),
          workShiftId: Number(currentShift.workShiftId),
          date: currentShift.date ? currentShift.date.slice(0, 10) : "",
        });
      }
      console.log(shiftData);
    } catch (e) {
      console.error("Fetch data error:", e);
      alert("Gagal mengambil data shift");
    } finally {
      //   setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `http://localhost:3000/shifts/${id}`,
        {
          userId: form.userId,
          workShiftId: form.workShiftId,
          date: form.date,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Shift berhasil diperbarui!");
      onSuccess();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal memperbarui shift");
    }
  };

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Apakah Anda yakin ingin menghapus shift ini? Tindakan ini tidak dapat dibatalkan."
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:3000/shifts/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("Shift berhasil dihapus!");
      onSuccess();
      onClose();
    } catch (error) {
      alert(error.response?.data?.message || "Gagal menghapus shift");
    }
  };

  useEffect(() => {
    fetchData();
  }, [id, token]);

  //   if (loading) return <p className="text-center mt-6">Loading...</p>;

  return (
    <div className="edit-shift-container">
      <button className="modal-close" onClick={onClose}>
        ✖
      </button>
      <h1 className="edit-shift-header">Edit Shift Karyawan</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nama Karyawan</label>
          <select name="userId" value={form.userId} onChange={handleChange}>
            <option value="">Pilih karyawan...</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.firstName} {u.middleName || ""} ({u.nip})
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
          >
            <option value="">Pilih shift kerja...</option>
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
          />
        </div>
        <div className="button-group">
          <button
            type="button"
            className="button is-danger"
            onClick={handleDelete}
          >
            Hapus
          </button>
          <button type="button" className="button is-info" onClick={onClose}>
            Batal
          </button>
          <button type="submit" className="button is-success">
            Ubah
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditShift;
