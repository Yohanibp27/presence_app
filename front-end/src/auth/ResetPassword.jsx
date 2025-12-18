import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../style/Forgot.css";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Password dan konfirmasi password tidak cocok.");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        `http://localhost:3000/reset-password/${token}`,
        { password },
        { headers: { "Content-Type": "application/json" } }
      );
      console.log("Token:", token);
      setSuccess(res.data.message);
      setTimeout(() => {
        navigate("/");
      }, 2000);
      // setTimeout(()=>{}, 2000); // atau tanpa kembali ke login supaya ga banyak tab
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Terjadi kesalahan saat reset password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-container">
      <div className="forgot-card">
        <div className="forgot-header">
          {/* <div className="forgot-icon">🔑</div> */}
          <h2>Reset Password</h2>
          <p>Masukkan password baru Anda</p>
        </div>

        <form onSubmit={handleSubmit} className="forgot-form">
          {error && <p style={{ color: "red" }}>{error}</p>}
          {success && <p style={{ color: "green" }}>{success}</p>}

          <label>Password Baru</label>
          <input
            type="password"
            placeholder="Masukkan password baru"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <label>Konfirmasi Password Baru</label>
          <input
            type="password"
            placeholder="Konfirmasi password baru"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <button type="submit" className="btn-submit-link" disabled={loading}>
            {loading ? "Memproses..." : "Reset Password"}
          </button>

          <button
            type="button"
            className="btn-back"
            onClick={() => navigate("/")}
          >
            Kembali ke Login
          </button>
        </form>
      </div>
      {/* <footer className="forgot-footer">
        © 2025 Rumah Sakit Bhayangkara TK III Indramayu
      </footer> */}
    </div>
  );
}

export default ResetPassword;
