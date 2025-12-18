import axios from "axios";
import { useEffect, useState } from "react";
import '../../../style/AddProfession.css';

const EditProfession = ({ id, onClose, onSuccess }) => {
  const token = localStorage.getItem("token");
  const [profession, setProfession] = useState({
    name: "",
  });

  useEffect(() => {
    getProfessionById();
  }, []);

  const getProfessionById = async () => {
    try {
      const response = await axios.get(
        `http://localhost:3000/professions/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setProfession(response.data.data);
    } catch (e) {
      console.log(e);
    }
  };

  const handleChange = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(
        `http://localhost:3000/professions/${id}`,
        {
          name: profession.name,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log("Berhasil update profesi", res.data);
      if (onSuccess) onSuccess();
      alert("Profesi berhasil diperbarui!");
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className="add-profession-container">
      <button className="modal-close" onClick={onClose}>
        ✖
      </button>
      <h3 className="add-profession-header">Form Edit Profesi</h3>

      <form onSubmit={handleChange}>
        <div className="form-group">
          <label>Nama Profesi</label>
          <div className="control">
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

export default EditProfession;
