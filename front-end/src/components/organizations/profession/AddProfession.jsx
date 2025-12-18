import axios from "axios";
import { useState, useEffect } from "react";
import '../../../style/AddProfession.css';

const AddProfession = ({ onClose, onSuccess }) => {
  const token = localStorage.getItem("token");
  const [profession, setProfession] = useState({
    name: "",
  });

  useEffect(() => {
    const fetchProfessions = async () => {
      try {
        const res = await axios.get("http://localhost:3000/professions", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setProfession(res.data.data);
      } catch (e) {
        console.log(e);
      }
    };

    fetchProfessions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:3000/professions",
        {
          name: profession.name,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("Berhasil menambahkan profesi", response.data);
      onSuccess();
      alert("Profesi berhasil ditambahkan!");
    } catch {
      console.log(e);
    }
  };

  return (
    <div className="add-profession-container">
      <button className="modal-close" onClick={onClose}>
        ✖
      </button>
      <h3 className="add-profession-header">Tambah Profesi</h3>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nama Profesi</label>

          <input
            type="text"
            className="input-field"
            placeholder="Masukkan nama profesi"
            value={profession.name}
            onChange={(e) =>
              setProfession({ ...profession, name: e.target.value })
            }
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

export default AddProfession;
