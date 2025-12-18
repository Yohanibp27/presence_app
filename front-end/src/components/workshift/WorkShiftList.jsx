import axios from "axios";
import { useState, useEffect } from "react";
import AddWorkShift from "./AddWorkShift";
import EditWorkShift from "./EditWorkShift";
import "../../style/Workshift.css";

const WorkShiftList = () => {
  const token = localStorage.getItem("token");
  const [workShift, setWorkShift] = useState([]);
  const [form, setForm] = useState({
    id: null,
    name: "",
    startTime: "",
    endTime: "",
    tolerance: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [search, setSearch] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  useEffect(() => {
    getWorkShifts();
  }, []);

  const getWorkShifts = async () => {
    try {
      const response = await axios.get("http://localhost:3000/workshifts", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setWorkShift(response.data.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        // Update
        await axios.put(
          `http://localhost:3000/workshifts/${form.id}`,
          {
            name: form.name,
            startTime: form.startTime,
            endTime: form.endTime,
            tolerance: form.tolerance || 0,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert("Jam kerja berhasil diperbarui!");
      } else {
        // Add
        await axios.post(
          "http://localhost:3000/workshifts",
          {
            name: form.name,
            startTime: form.startTime,
            endTime: form.endTime,
            tolerance: form.tolerance || 0,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert("Jam kerja berhasil ditambahkan!");
      }
      setForm({
        id: null,
        name: "",
        startTime: "",
        endTime: "",
        tolerance: "",
      });
      setIsEditing(false);
      getWorkShifts();
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditClick = (shift) => {
    setForm({
      id: shift.id,
      name: shift.name,
      startTime: shift.startTime,
      endTime: shift.endTime,
      tolerance: shift.tolerance || "",
    });
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" }); // scroll ke form
  };

  const handleDelete = async (workShiftId) => {
    try {
      await axios.delete(`http://localhost:3000/workshifts/${workShiftId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      getWorkShifts();
      alert("Jam kerja berhasil dihapus!");
    } catch (e) {
      if (e.response && e.response.status === 400) {
        alert(e.response.data.message);
      } else {
        alert("Terjadi kesalahan pada server.");
      }
      console.log(e);
    }
  };

  const filteredShifts = workShift.filter((shift) =>
    shift.name.toLowerCase().includes(search.toLowerCase())
  );
  const indexOfLast = currentPage * usersPerPage;
  const indexOfFirst = indexOfLast - usersPerPage;
  const currentWorkShifts = filteredShifts.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredShifts.length / usersPerPage);

  return (
    <div className="workshift-container">
      <div className="card">
        <h2>Tabel Jam Kerja</h2>
        <div className="mb-5">
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="label">Nama Jam Kerja</label>
              <div className="control">
                <input
                  type="text"
                  placeholder="Nama Jam Kerja Baru"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label className="label">Jam Masuk</label>
              <div className="control">
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(e) =>
                    setForm({ ...form, startTime: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="field">
              <label className="label">Jam Keluar</label>
              <div className="control">
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) =>
                    setForm({ ...form, endTime: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="field">
              <label className="label">Toleransi Keterlambatan (menit)</label>
              <div className="control">
                <input
                  type="number"
                  placeholder="0"
                  value={form.tolerance}
                  onChange={(e) =>
                    setForm({ ...form, tolerance: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="form-group">
              <div className="control">
                {isEditing && (
                  <button
                    type="button"
                    className="button is-danger"
                    onClick={() => {
                      setForm({
                        id: null,
                        name: "",
                        startTime: "",
                        endTime: "",
                        tolerance: "",
                      });
                      setIsEditing(false);
                    }}
                  >
                    Batal
                  </button>
                )}
                <button
                  type="submit"
                  className={`button ${isEditing ? "is-info" : "is-success"}`}
                >
                  {isEditing ? "Simpan Perubahan" : "Tambah"}
                </button>
              </div>
            </div>
          </form>
        </div>

        <table className="table is-striped is-fullwidth is-hoverable">
          <thead>
            <tr>
              <th>No</th>
              <th>Jam Kerja</th>
              <th>Jam Masuk</th>
              <th>Jam Keluar</th>
              <th>Toleransi Keterlambatan</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {currentWorkShifts.length > 0 ? (
              currentWorkShifts.map((shift, id) => {
                return (
                  <tr key={shift.id}>
                    <td>{indexOfFirst + 1 + id}</td>
                    <td>{shift.name}</td>
                    <td>{shift.startTime}</td>
                    <td>{shift.endTime}</td>
                    <td>{shift.tolerance || "-"}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="button is-info"
                          onClick={() => handleEditClick(shift)}
                        >
                          Edit
                        </button>
                        <button
                          className="button is-danger"
                          onClick={async () => {
                            if (
                              window.confirm(
                                "Apakah Anda yakin ingin menghapus jam kerja ini?"
                              )
                            ) {
                              await handleDelete(shift.id);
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
                <td colSpan="3" className="has-text-centered">
                  Belum ada data jam kerja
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
    </div>
  );
};

export default WorkShiftList;
