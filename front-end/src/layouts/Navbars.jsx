import React from "react";
import { FiBell } from "react-icons/fi";

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="nav-left">
        <h3>Dashboard</h3>
      </div>

      <div className="nav-right">
        <FiBell size={20} className="notif-icon" />

        <div className="profile">
          <img
            src="https://i.pravatar.cc/100"
            alt="profile"
            className="avatar"
          />
          <div>
            <p className="name">Dr. Sari Wijaya</p>
            <p className="role">Admin</p>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
