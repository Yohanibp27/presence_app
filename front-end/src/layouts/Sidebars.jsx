import React from "react";
import {
  FiHome,
  FiUsers,
  FiCalendar,
  FiRepeat,
  FiFileText,
  FiMenu,
  FiGrid,
  FiSettings,
  FiCheckSquare,
} from "react-icons/fi";
import { NavLink } from "react-router-dom";

const Sidebar = ({ isCollapsed, onToggleCollapse }) => {
  return (
    <div className={`sidebar ${isCollapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        <span className="logo">RSBI</span>
        <button className="collapse-btn" onClick={onToggleCollapse}>
          <FiMenu size={20} />
        </button>
      </div>

      <nav className="sidebar-menu">
        <NavLink to="/dashboard" className="sidebar-item">
          <FiHome size={20} /> {!isCollapsed && <span>Dashboard</span>}
        </NavLink>

        <NavLink to="/users" className="sidebar-item">
          <FiUsers size={20} /> {!isCollapsed && <span>Kelola Karyawan</span>}
        </NavLink>

        <NavLink to="/shiftschedule" className="sidebar-item">
          <FiCalendar size={20} /> {!isCollapsed && <span>Jadwal Shift</span>}
        </NavLink>

        <NavLink to="/shift-exchange" className="sidebar-item">
          <FiRepeat size={20} /> {!isCollapsed && <span>Pertukaran Shift</span>}
        </NavLink>

        <NavLink to="/attendances" className="sidebar-item">
          <FiCheckSquare size={20} />{" "}
          {!isCollapsed && <span>Kelola Presensi</span>}
        </NavLink>

        <NavLink to="/organisasi" className="sidebar-item">
          <FiGrid size={20} /> {!isCollapsed && <span>Kelola Organisasi</span>}
        </NavLink>

        <NavLink to="/laporan" className="sidebar-item">
          <FiFileText size={20} /> {!isCollapsed && <span>Laporan</span>}
        </NavLink>

        <NavLink to="/pengaturan" className="sidebar-item">
          <FiSettings size={20} /> {!isCollapsed && <span>Pengaturan</span>}
        </NavLink>
      </nav>
    </div>
  );
};

export default Sidebar;

{
  /* <ul className="sidebar-menu">
        <li>
          <FiHome size={20} /> <span>Dashboard</span>
        </li>
        <li>
          <FiUsers size={20} /> <span>Kelola Karyawan</span>
        </li>
        <li>
          <FiCalendar size={20} /> <span>Jadwal Shift</span>
        </li>
        <li>
          <FiRepeat size={20} /> <span>Pertukaran Shift</span>
        </li>
        <li>
          <FiCheckSquare size={20} /> <span>Kelola Presensi</span>
        </li>
        <li>
          <FiGrid size={20} /> <span>Kelola Organisasi</span>
        </li>
        <li>
          <FiFileText size={20} /> <span>Laporan</span>
        </li>
        <li>
          <FiSettings size={20} /> <span>Pengaturan</span>
        </li>
      </ul> */
}
