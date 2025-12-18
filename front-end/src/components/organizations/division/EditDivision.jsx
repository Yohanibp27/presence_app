import axios from "axios";
import { useState, useEffect } from "react";

const EditDivision = ({ id, onClose, onSuccess }) => {
  const token = localStorage.getItem("token");
  const [division, setDivision] = useState({
    name: "",
    departmentId: "",
  });
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    getDivisionById();
    getDepartments();
  }, []);

  const getDivisionById = async () => {
    try {
      const response = await axios.get(
        `http://localhost:3000/divisions/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data) {
        setDivision(response.data.data);
      }
    } catch (err) {
      console.error("Gagal ambil data division:", err);
    }
  };

  const getDepartments = async () => {
    try {
      const res = await axios.get("http://localhost:3000/departments", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (Array.isArray(res.data)) {
        setDepartments(res.data);
      } else if (res.data && Array.isArray(res.data.data)) {
        setDepartments(res.data.data);
      } else {
        setDepartments([]);
      }
    } catch (err) {
      console.error("Gagal ambil data departemen:", err);
      setDepartments([]);
    }
  };

  const handleChange = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `http://localhost:3000/divisions/${id}`,
        {
          name: division.name,
          departmentId: division.departmentId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      alert("Divisi berhasil diperbarui!");
      if (onSuccess) onSuccess();
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className="add-division-container">
      <button className="modal-close" onClick={onClose}>
        ✖
      </button>
      <h2 className="add-division-header">Edit Divisi</h2>
      <form onSubmit={handleChange}>
        <div className="form-group">
          <label>Nama Divisi</label>
          <input
            type="text"
            className="input-field"
            placeholder="Masukkan nama divisi"
            value={division.name}
            onChange={(e) => setDivision({ ...division, name: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label>Pilih Departemen</label>
          <select
            className="input-field"
            value={division.departmentId}
            onChange={(e) =>
              setDivision({ ...division, departmentId: e.target.value })
            }
            required
          >
            <option value="">Pilih Departemen</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </select>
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

export default EditDivision;

// <div className="columns mt-5 is-centered">
//   <div className="column is-half">
//     <h3 className="title is-4 has-text-centered mb-4">Form Edit Divisi</h3>
//   </div>
//   <form onSubmit={handleChange}>
//     <div className="field">
//       <label htmlFor="" className="label">
//         Nama Divisi
//       </label>
//       <div className="control">
//         <input
//           type="text"
//           className="input"
//           placeholder="Masukkan Nama Divisi Baru"
//           value={division.name}
//           onChange={(e) =>
//             setDivision({ ...division, name: e.target.value })
//           }
//           required
//         />
//       </div>
//     </div>
//     <div className="field">
//       <label className="label">Pilih Departemen</label>
//       <div className="control">
//         <select
//           value={division.departmentId}
//           onChange={(e) =>
//             setDivision({ ...division, departmentId: e.target.value })
//           }
//           required
//         >
//           <option value="">-- Pilih Departemen --</option>
//           {departments.map((dept) => (
//             <option key={dept.id} value={dept.id}>
//               {dept.name}
//             </option>
//           ))}
//         </select>
//       </div>
//     </div>
//     <div className="field">
//       <div className="control">
//         <button
//           type="button"
//           className="button is-danger"
//           onClick={onClose}
//         >
//           Batal
//         </button>
//         <button type="submit" className="button is-success">
//           Simpan
//         </button>
//       </div>
//     </div>
//   </form>
// </div>
