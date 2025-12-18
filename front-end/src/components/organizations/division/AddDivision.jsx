import axios from "axios";
import { useEffect, useState } from "react";
import '../../../style/AddDivision.css';

const AddDivision = ({ onClose, onSuccess }) => {
  const token = localStorage.getItem("token");
  const [division, setDivision] = useState({
    name: "",
    // headOfDivision: "",
    departmentId: "",
  });
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await axios.get("http://localhost:3000/departments", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setDepartments(res.data.data);
      } catch (err) {
        console.error("Gagal mengambil data departemen:", err);
      }
    };

    fetchDepartments();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:3000/divisions",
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
      console.log("Berhasil menambahkan divis:", response.data);
      alert("Divisi berhasil ditambahkan!");
      if (onSuccess) onSuccess();
    } catch (e) {
      console.log("Gagal menambahkan divisi", e);
      alert("Gagal membuat divisi");
    }
  };

  return (
    <div className="add-division-container">
      <button className="modal-close" onClick={onClose}>
        ✖
      </button>
      <h2 className="add-division-header">Tambah Divisi</h2>
      <form onSubmit={handleSubmit}>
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
            <option>Pilih Departemen</option>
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

export default AddDivision;

// <div className="columns mt-5 is-centered">
//   <div className="column is-half">
//     <h3 className="title is-4 has-text-centered mb-4">Tambah Divisi</h3>
//   </div>
//   <form onSubmit={handleSubmit}>
//     <div className="field">
//       <label htmlFor="" className="label">
//         Nama Divisi
//       </label>
//       <div className="control">
//         <input
//           type="text"
//           className="input"
//           placeholder="Masukkan Nama Posisi Baru"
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
//           className="input"
//           value={division.departmentId}
//           onChange={(e) =>
//             setDivision({ ...division, departmentId: e.target.value })
//           }
//           required
//         >
//           <option value="">Pilih Departemen</option>
//           {departments.map((dept) => (
//             <option key={dept.id} value={dept.id}>
//               {dept.name}
//             </option>
//           ))}
//         </select>
//       </div>
//     </div>
//     <div className="field">
//       <label htmlFor="" className="label">
//         Nama Kepala Divisi
//       </label>
//       <div className="control">
//         <input
//           type="text"
//           className="input"
//           placeholder="Nama Kepala Posisi Baru"
//           //   value={division.headOfDivision}
//           //   onChange={(e) =>
//           //     setDivision({
//           //       ...division,
//           //       headOfDivision: e.target.value,
//           //     })
//           //   }
//         />
//       </div>
//     </div>
//     <div className="field is-grouped is-grouped-right mt-5">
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
