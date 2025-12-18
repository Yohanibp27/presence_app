import axios from "axios";
import React, { useEffect, useState } from "react";

const EditLeaveSubType = ({ id, onClose, onSuccess }) => {
  const token = localStorage.getItem("token");
  const [leaveSubs, setLeaveSubs] = useState({
    name: "",
    leaveTypeId: "",
    requireEvidence: false,
    allowSameDay: true,
    cutoffHour: 10,
  });
  const [leaveTypes, setLeaveTypes] = useState([]);

  useEffect(() => {
    fetchLeaveSubTypeId();
    fetchLeaveSubType();
  }, [id]);

  const fetchLeaveSubType = async () => {
    try {
      const response = await axios.get(
        `http://localhost:3000/leavesubtypes/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setLeaveSubs(response.data.data);
    } catch (e) {
      console.error("Gagal ambil data sub pengajuan:", e);
    }
  };

  const fetchLeaveSubTypeId = async () => {
    try {
      const res = await axios.get("http://localhost:3000/leavetypes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setLeaveTypes(res.data.data || []);
    } catch (err) {
      console.error("Gagal ambil data jenis pengajuan:", err);
      setLeaveTypes([]);
    }
  };

  const handleChange = async (e) => {
    e.preventDefault();

    if (
      leaveSubs.allowSameDay &&
      (leaveSubs.cutoffHour < 0 || leaveSubs.cutoffHour > 23)
    ) {
      alert("Jam batas harus antara 0-23");
      return;
    }

    try {
      await axios.put(
        `http://localhost:3000/leavesubtypes/${id}`,
        {
          name: leaveSubs.name,
          leaveTypeId: Number(leaveSubs.leaveTypeId),
          requireEvidence: leaveSubs.requireEvidence,
          allowSameDay: leaveSubs.allowSameDay,
          cutoffHour: leaveSubs.allowSameDay
            ? Number(leaveSubs.cutoffHour)
            : null,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      alert("Jenis sub pengajuan berhasil diperbarui!");
      onSuccess();
    } catch (e) {
      console.log(e);
      alert("Gagal memperbarui jenis sub pengajuan");
    }
  };

  return (
    <div className="add-leaveSubType-container">
      <button className="modal-close" onClick={onClose}>
        ✖
      </button>
      <h2 className="add-leaveSubType-header">Edit Jenis Sub Pengajuan</h2>
      <form onSubmit={handleChange}>
        <div className="form-group">
          <label>Nama Sub Pengajuan</label>
          <input
            type="text"
            className="input-field"
            placeholder="Contoh: Izin Sakit"
            value={leaveSubs.name}
            onChange={(e) => {
              setLeaveSubs({ ...leaveSubs, name: e.target.value });
            }}
            required
          />

          <label>Jenis Pengajuan</label>
          <select
            className="input-field"
            value={leaveSubs.leaveTypeId}
            onChange={(e) => {
              setLeaveSubs({ ...leaveSubs, leaveTypeId: e.target.value });
            }}
            required
          >
            <option value="" disabled>
              Pilih jenis pengajuan
            </option>
            {leaveTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>

          <label>Wajib Melampirkan Bukti</label>
          <div className="switch">
            <label>
              <input
                type="checkbox"
                checked={leaveSubs.requireEvidence}
                onChange={(e) =>
                  setLeaveSubs({
                    ...leaveSubs,
                    requireEvidence: e.target.checked,
                  })
                }
              />
              <span className="slider"></span>
            </label>
          </div>

          <label>Boleh Pengajuan di Hari yang Sama</label>
          <div className="switch">
            <label>
              <input
                type="checkbox"
                checked={leaveSubs.allowSameDay}
                onChange={(e) =>
                  setLeaveSubs({
                    ...leaveSubs,
                    allowSameDay: e.target.checked,
                  })
                }
              />
              <span className="slider"></span>
            </label>
          </div>

          {leaveSubs.allowSameDay && (
            <>
              <label>Jam Batas Pengajuan (WIB)</label>
              <input
                type="number"
                className="input-field"
                min="0"
                max="23"
                placeholder="Contoh: 10"
                value={leaveSubs.cutoffHour}
                onChange={(e) =>
                  setLeaveSubs({
                    ...leaveSubs,
                    cutoffHour: e.target.value,
                  })
                }
              />
              <small className="helper-text">
                Pengajuan hanya dapat dilakukan hingga pukul{" "}
                {leaveSubs.cutoffHour}.00 WIB
              </small>
            </>
          )}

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

export default EditLeaveSubType;
