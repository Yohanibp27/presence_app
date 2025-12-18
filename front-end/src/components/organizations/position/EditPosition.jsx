import { useState, useEffect } from "react";
import axios from "axios";
import '../../../style/EditPosition.css';

const EditPosition = ({ id, onClose, onSuccess }) => {
  const token = localStorage.getItem("token");
  const [position, setPosition] = useState({
    name: "",
    // headOfPosition: "",
    divisionId: "",
  });
  const [divisions, setDivisions] = useState([]);

  useEffect(() => {
    getPositionById();
    fetchDivisions();
  }, []);

  const getPositionById = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/positions/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPosition(res.data.data);
    } catch (e) {
      console.error("Gagal mengambil data posisi:", e);
    }
  };

  const fetchDivisions = async () => {
    try {
      const res = await axios.get("http://localhost:3000/divisions", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDivisions(res.data.data);
    } catch (err) {
      console.error("Gagal mengambil data divisi:", err);
    }
  };

  const handleChange = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(
        `http://localhost:3000/positions/${id}`,
        {
          name: position.name,
          divisionId: position.divisionId,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log("Berhasil update posisi", res.data);
      if (onSuccess) onSuccess();
      alert("Posisi berhasil diperbarui!");
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className="edit-position-container">
      <button className="modal-close" onClick={onClose}>
        ✖
      </button>
      <h2 className="edit-position-header">Edit Posisi</h2>

      <form onSubmit={handleChange}>
        <div className="form-group">
          <label>Nama Posisi</label>
          <input
            type="text"
            className="input-field"
            placeholder="Masukkan nama posisi"
            value={position.name}
            onChange={(e) => setPosition({ ...position, name: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label>Pilih Divisi</label>
          <select
            className="input-field"
            value={position.divisionId}
            onChange={(e) =>
              setPosition({ ...position, divisionId: e.target.value })
            }
            required
          >
            <option value="">-- Pilih Divisi --</option>
            {divisions.map((div) => (
              <option key={div.id} value={div.id}>
                {div.name}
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

export default EditPosition;

// <div className="columns mt-5 is-centered">
//   <div className="column is-half">
//     <h3>Form Edit Posisi</h3>
//   </div>
//   <form onSubmit={handleChange}>
//     <div className="field">
//       <label htmlFor="" className="label">
//         Nama Posisi
//       </label>
//       <div className="control">
//         <input
//           type="text"
//           name=""
//           id=""
//           placeholder="Masukkan Nama Posisi Baru"
//           value={position.name}
//           onChange={(e) =>
//             setPosition({ ...position, name: e.target.value })
//           }
//         />
//       </div>
//     </div>
//     <div className="field">
//       <label className="label">Pilih Divisi</label>
//       <div className="control">
//         <select
//           className="input"
//           value={position.divisionId}
//           onChange={(e) =>
//             setPosition({ ...position, divisionId: e.target.value })
//           }
//           required
//         >
//           <option value="">-- Pilih Divisi --</option>
//           {divisions.map((div) => (
//             <option key={div.id} value={div.id}>
//               {div.name}
//             </option>
//           ))}
//         </select>
//       </div>
//     </div>
//     {/* <div className="field">
//       <label htmlFor="" className="label">
//         Nama Kepala Posisi
//       </label>
//       <div className="control">
//         <input
//           type="text"
//           name=""
//           id=""
//           placeholder="Nama Koordinator Unit Baru"
//           value={position.headOfDepartment}
//           onChange={(e) =>
//             setPosition({
//               ...position,
//               headOfPosition: e.target.value,
//             })
//           }
//         />
//       </div>
//     </div> */}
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
