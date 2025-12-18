import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Alert } from "reactstrap";
import "../style/ProfileDropdown.css";
import avatar from "../assets/avatar-user.jpg";

const LogoutAlert = ({ message, color }) => {
  return (
    <Alert color={color} className="mt-2 text-center">
      {message}
    </Alert>
  );
};

const ProfileDropdown = () => {
  const [open, setOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const dropdownRef = useRef();
  const navigate = useNavigate();
  const [alertMessage, setAlertMessage] = useState("");
  const [alertColor, setAlertColor] = useState("");

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      const response = await fetch("http://localhost:3000/logout", {
        method: "DELETE",
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        alert(data.message);
        navigate("/");
      } else {
        const data = await response.json().catch(() => ({}));
        alert(data.message || "Gagal logout");
      }
    } catch (e) {
      console.error(e);
      alert("Terjadi kesalahan saat logout");
    }
  };
  return (
    <div className="profile-dropdown" ref={dropdownRef}>
      {/* {alertMessage && <Alert color={alertColor}>{alertMessage}</Alert>} */}
      <button onClick={() => setOpen(!open)}>
        <img src={avatar} alt="Profile" />
        <span>▼</span>
      </button>

      {open && (
        <div className="dropdown-menu">
          <button
            onClick={() => {
              if (user) {
                navigate(`/user/profile`);
              } else {
                alert("User belum terdeteksi");
              }
            }}
          >
            Akun
          </button>
          {/* <button>Settings</button> */}
          <hr />
          <button className="logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;
