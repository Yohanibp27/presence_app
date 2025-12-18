import { useEffect, useState } from "react";
import axios from "axios";
import '../../../style/AddPosition.css';

const AddPosition = ({ onClose, onSuccess }) => {
  const token = localStorage.getItem("token");
  const [position, setPosition] = useState({
    name: "",
    // headOfPosition: "",
    divisionId: "",
  });
  const [divisions, setDivisions] = useState([]);

  useEffect(() => {
    const fetchDivisions = async () => {
      try {
        const res = await axios.get("http://localhost:3000/divisions", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setDivisions(res.data.data);
      } catch (err) {
        console.error("Gagal mengambil data departemen:", err);
      }
    };

    fetchDivisions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:3000/positions",
        {
          name: position.name,
          divisionId: position.divisionId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("Berhasil menambahkan posisi", response.data);
      if (onSuccess) onSuccess();
      alert("Posisi berhasil ditambahkan!");
    } catch (e) {
      console.log("Gagal menambahkan posisi", e);
    }
  };
  return (
    <div className="add-position-container">
      <button className="modal-close" onClick={onClose}>
        ✖
      </button>
      <h2 className="add-position-header">Tambah Posisi</h2>

      <form onSubmit={handleSubmit}>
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
            <option value="">Pilih Divisi</option>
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

export default AddPosition;

// <div className="columns is-centered mt-6">
//   <div className="column is-half">
//     <div className="box">
//       <h3 className="title is-4 has-text-centered mb-4">Tambah Posisi</h3>
//       <form onSubmit={handleSubmit}>
//         <div className="field">
//           <label className="label">Nama Posisi</label>
//           <div className="control">
//             <input
//               className="input"
//               type="text"
//               placeholder="Masukkan Nama Posisi Baru"
//               value={position.name}
//               onChange={(e) =>
//                 setPosition({ ...position, name: e.target.value })
//               }
//               required
//             />
//           </div>
//         </div>

//         <div className="field">
//           <label className="label">Pilih Divisi</label>
//           <div className="control">
//             <select
//               className="input"
//               value={position.divisionId}
//               onChange={(e) =>
//                 setPosition({ ...position, divisionId: e.target.value })
//               }
//               required
//             >
//               <option value="">Pilih Divisi</option>
//               {divisions.map((div) => (
//                 <option key={div.id} value={div.id}>
//                   {div.name}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>

//         <div className="field">
//           <label className="label">Nama Kepala Posisi</label>
//           <div className="control">
//             <input
//               className="input"
//               type="text"
//               placeholder="Masukkan Nama Kepala Posisi"
//               // value={position.headOfPosition}
//               // onChange={(e) =>
//               //   setPosition({ ...position, headOfPosition: e.target.value })
//               // }
//             />
//           </div>
//         </div>

//         <div className="field is-grouped is-grouped-right mt-5">
//           <div className="control">
//             <button
//               type="button"
//               className="button is-danger"
//               onClick={onClose}
//             >
//               Batal
//             </button>
//             <button type="submit" className="button is-success">
//               Simpan
//             </button>
//           </div>
//         </div>
//       </form>
//     </div>
//   </div>
// </div>
