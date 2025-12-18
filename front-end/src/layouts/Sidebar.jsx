import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Logout, reset } from "../features/authSlice.js";
import "../style/Sidebar.css";

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const roleName = user?.role?.name || "";
  const [isOpen, setIsOpen] = useState(false);
  const [openMenus, setOpenMenus] = useState({});
  const toggleSidebar = () => setIsOpen(!isOpen);

  const toggleMenu = (menu) => {
    setOpenMenus((prev) => ({
      ...prev,
      [menu]: !prev[menu],
    }));
  };

  const menuByRole = {
    // TIM IT
    Admin: [
      { label: "Dashboard", to: "/dashboard" },
      //   {
      //     label: "Analitik",
      //     children: [
      //       { label: "Dashboard", to: "/analytic" },
      //       { label: "Tren Kehadiran", to: "/presence-dashboard" },
      //       { label: "Analitik Divisi", to: "/division-analytic" },
      //       { label: "Analitik Shift", to: "/shift-analytic" },
      //       { label: "Laporan", to: "/report-generator" },
      //     ],
      //   },
      {
        label: "Karyawan",
        children: [
          { label: "Kelola Karyawan", to: "/users" },
          //   { label: "Shift Karyawan", to: "/shifts" },
          { label: "Jadwal Shift", to: "/shift-schedule" },
          { label: "Pertukaran Shift", to: "/shift-exchanges" },
          // { label: "Jadwal Pertukaran Shift", to: "/shift-exchange-schedule" },
          { label: "Laporan Karyawan", to: "/user/report" },
        ],
      },
      {
        label: "Presensi",
        children: [
          { label: "Kelola Presensi", to: "/attendances" },
          { label: "Riwayat Presensi", to: "/attendances/history" },
          //   { label: "Kelola QR Code", to: "/daily-qrcode-settings" },
          { label: "QR Code", to: "/qr-page" },
          { label: "Laporan Presensi", to: "/attendance/report" },
          { label: "Export Presensi", to: "/attendance/export" },
        ],
      },
      // LANJUT TA
      //   {
      //     label: "Perizinan",
      //     children: [
      //       { label: "Kelola Izin & Cuti", to: "/requests" },
      //       { label: "Persetujuan", to: "/dashboard" },
      //       { label: "Laporan Izin & Cuti", to: "/report/requests" },
      //     ],
      //   },
      //   {
      //     label: "Laporan",
      //     children: [
      //       { label: "Laporan Kehadiran", to: "/reports" },
      //       { label: "Laporan Kinerja", to: "/report/requests" },
      //       { label: "Cuti", to: "/report/requests" },
      //     ],
      //   },
      {
        label: "Organisasi",
        children: [
          { label: "Departemen", to: "/departments" },
          { label: "Divisi", to: "/divisions" },
          { label: "Posisi", to: "/positions" },
          { label: "Profesi", to: "/professions" },
        ],
      },
      {
        label: "Notifikasi",
        children: [
          { label: "Daftar Pengajuan", to: "/leave-requests" },
          { label: "Riwayat Pengajuan", to: "/leave-request-history" },
          { label: "Form Pengajuan", to: "/form-request" },
        ],
      },
      { label: "Laporan", to: "/report-generator" },
      {
        label: "Pengaturan",
        children: [
          { label: "Pengaturan Akun", to: "/user/profile" },
          //   { label: "Hari Libur", to: "/dashboard" },
          // { label: "Notifikasi", to: "/dashboard" },
          { label: "Jam Kerja", to: "/workshifts" },
          { label: "Jenis Pengajuan", to: "/leaves" },
          { label: "Jenis Sub Pengajuan", to: "/sub-leaves" },
        ],
      },
    ],

    // TIM WASINTERN
    Supervisor: [
      { label: "Dashboard", to: "/dashboard" },
      {
        label: "Karyawan",
        children: [
          { label: "Kelola Karyawan", to: "/users" },
          { label: "Jadwal Shift", to: "/shiftschedule" },
          { label: "Pertukaran Shift", to: "/shift-exchange" },
          { label: "Laporan Karyawan", to: "/user/report" },
        ],
      },
      {
        label: "Presensi",
        children: [
          { label: "Kelola Presensi", to: "/attendances" },
          { label: "Laporan Presensi", to: "/attendances/report" },
        ],
      },
      //   { label: "Pengajuan Izin/Cuti/DL", to: "/requests" },
      //   { label: "Rekap Departemen", to: "/reports/department" },
      //   {
      //     label: "Laporan",
      //     children: [
      //       { label: "Laporan Kehadiran", to: "/reports" },
      //       { label: "Cuti", to: "/report/requests" },
      //     ],
      //   },
      {
        label: "Organisasi",
        children: [
          { label: "Fungsi", to: "/departments" },
          { label: "Unit", to: "/divisions" },
          { label: "Jabatan", to: "/positions" },
          { label: "Profesi", to: "/professions" },
        ],
      },
      {
        label: "Pengaturan",
        children: [
          { label: "Pengaturan Akun", to: "/user/profile" },
          { label: "Jam Kerja", to: "/workshifts" },
        ],
      },
    ],

    // KEPALA UNIT
    Manager: [
      { label: "Dashboard", to: "/dashboard" },
      {
        label: "Presensi",
        children: [{ label: "Laporan Presensi", to: "/attendances/report" }],
      },
      //   { label: "Monitoring Presensi Divisi", to: "/division-monitoring" },
      //   { label: "Approval Izin/Cuti/DL", to: "/requests/approval" },
      {
        label: "Pengaturan",
        children: [{ label: "Pengaturan Akun", to: "/user/profile" }],
      },
    ],

    // KEPALA & WAKIL KEPALA RUMAH SAKIT
    "Super Admin": [
      { label: "Dashboard", to: "/dashboard" },
      {
        label: "Karyawan",
        children: [{ label: "Laporan Karyawan", to: "/user/report" }],
      },
      {
        label: "Presensi",
        children: [
          { label: "Analitik Presensi", to: "/analytics/attendance" },
          { label: "Laporan Presensi", to: "/attendances/report" },
        ],
      },
      {
        label: "Pengaturan",
        children: [{ label: "Pengaturan Akun", to: "/user/profile" }],
      },
    ],
  };

  const handleLogout = async () => {
    try {
      await dispatch(Logout()).unwrap();
      dispatch(reset());
      alert("berhasil");
      navigate("/");
    } catch (e) {
      console.log(e);
      console.error("Logout gagal:", e);
    }
  };
  const menu = menuByRole[roleName] || [];

  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      {/* <div className="sidebar-header-user">
        <div className="user-avatar">{userInitial}</div>
        <div className="user-info">
          <p className="user-name">{userName}</p>
          <p className="user-role-detail">{userRoleDetail}</p>
        </div>
        <button className="user-menu-toggle" onClick={toggleSidebar}>
          ☰
        </button>
      </div> */}

      {menu.length > 0 && (
        <>
          <h4 className="sidebar-title">General</h4>
          {/* <h4 className="sidebar-title">Role: {roleName}</h4> */}
          <ul>
            {menu.map((item, idx) => (
              <li key={idx}>
                {item.children ? (
                  <>
                    <button
                      className="sidebar-link"
                      onClick={() => toggleMenu(item.label)}
                    >
                      {item.label} {openMenus[item.label] ? "▼" : "▶"}
                    </button>
                    {openMenus[item.label] && (
                      <ul className="submenu">
                        {item.children.map((sub, i) => (
                          <li key={i}>
                            <NavLink
                              to={sub.to}
                              className="sidebar-sublink"
                              //   onClick={toggleSidebar}
                            >
                              {sub.label}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <NavLink
                    to={item.to}
                    className="sidebar-link"
                    // onClick={toggleSidebar}
                  >
                    {item.label}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {/* <hr />
      <ul>
        <li>
          <button onClick={handleLogout} className="sidebar-logout">
            Logout
          </button>
        </li>
      </ul> */}
    </aside>
  );
};

export default Sidebar;
