import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../style/Forgot.css";
import Logo from "../assets/images/bhayangkara.png";

function ForgotPass() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const res = await axios.post(
        "http://localhost:3000/forgot-password",
        {
          email,
        },
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      alert("Link reset password sudah dikirim ke email Anda!");
      setMessage(res.data.message);
    } catch (e) {
      console.error(e);
      setError(
        e.response?.data?.message || "Terjadi kesalahan saat mengirim email."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-container">
      <div className="forgot-card">
        <div className="forgot-header">
          <div className="forgot-icon">
            <span role="img" aria-label="rsbi">
              <img src={Logo} alt="Logo" className="logo-img" />
            </span>
            {/* <span role="img" aria-label="lock">🔒</span> */}
          </div>
          <h1 className="forgot-title">Lupa Password?</h1>
          <p className="forgot-subtitle">
            Kami akan mengirim link reset password ke email Anda
          </p>
        </div>

        <div className="forgot-info">
          <strong>Reset Password</strong>
          <p>
            Masukkan email yang terdaftar dalam sistem untuk menerima link reset
            password
          </p>
        </div>

        <form onSubmit={handleSubmit} className="forgot-form">
          {error && <p style={{ color: "red" }}>{error}</p>}
          {message && <p style={{ color: "green" }}>{message}</p>}
          <label>Email Terdaftar</label>
          <input
            type="email"
            placeholder="Masukkan email Anda"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <small>Contoh: admin@gmail.com atau email karyawan</small>
          <button type="submit" className="btn-submit-link">
            {loading ? "Mengirim..." : "Kirim Link Reset"}
          </button>
          <button
            type="button"
            className="btn-back"
            onClick={() => navigate("/")}
          >
            Kembali ke Login
          </button>
        </form>

        {/* <div className="forgot-demo">
          <p>Kredensial Demo:</p>
          <p>
            <strong>Admin: </strong>
            admin@gmail.com
          </p>
          <p>
            <strong>Karyawan: </strong>Email sesuai data karyawan
          </p>
        </div> */}
      </div>
      {/* <footer className="forgot-footer">
        © 2025 Rumah Sakit Bhayangkara TK III Indramayu
      </footer> */}
    </div>
  );
}
export default ForgotPass;
