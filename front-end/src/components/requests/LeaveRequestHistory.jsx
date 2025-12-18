import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaEye, FaCheck, FaTimes } from "react-icons/fa";
import LeaveRequestDetailModal from "./LeaveRequestDetailModal";
import "../../style/LeaveRequestList.css";

const statusColors = {
  Menunggu: "is-pending",
  Disetujui: "is-approved",
  Ditolak: "is-rejected",
};
const statusMap = {
  pending_manager: "Menunggu",
  approved_manager: "Disetujui",
  approved_sdm: "Disetujui",
  rejected_manager: "Ditolak",
  rejected_sdm: "Ditolak",
};

// const getBadgeClass = (status) => {
//   switch (status) {
//     case "Menunggu":
//       return "badge bg-warning text-dark";
//     case "Disetujui":
//       return "badge bg-success";
//     case "Ditolak":
//       return "badge bg-danger";
//     default:
//       return "badge bg-secondary";
//   }
// };

function LeaveRequestHistory() {
  const token = localStorage.getItem("token");
  const [activities, setActivities] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [jenisFilter, setJenisFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("latest");

  const [showModal, setShowModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get("http://localhost:3000/leaverequests", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setActivities(res.data.data);
    } catch (error) {
      console.error("Gagal mengambil data", error);
    }
  };

  const openDetail = async (id) => {
    try {
      const res = await axios.get(`http://localhost:3000/leaverequests/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSelectedRequest(res.data.data);
      setShowModal(true);
    } catch (error) {
      console.log("Gagal mengambil detail", error);
    }
  };

  const filteredActivities = activities
    .filter((act) => {
      const statusLabel = statusMap[act.status] || act.status;
      const matchStatus =
        statusFilter === "all" || statusLabel === statusFilter;

      const matchJenis =
        jenisFilter === "all" ||
        act.leavesubtype?.name
          ?.toLowerCase()
          .includes(jenisFilter.toLowerCase());

      const fullName = `$ ${act.user?.firstName ?? ""} ${
        act.user?.middleName ?? ""
      } ${act.user?.lastName ?? ""}`.toLowerCase();

      const nip = act.user?.nip?.toLowerCase() || "";

      const matchSearch =
        fullName.includes(searchTerm.toLowerCase()) ||
        nip.includes(searchTerm.toLowerCase()) ||
        act.leavetype?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        act.leavesubtype?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        act.user?.position?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());

      return matchStatus && matchJenis && matchSearch;
    })
    .sort((a, b) => {
      if (sortOrder === "latest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      return new Date(a.createdAt) - new Date(b.createdAt);
    });

  return (
    <div className="leave-container">
      <div className="leave-card">
        <div className="table-leave-header">
          <h3 className="title">
            Riwayat Pengajuan ({filteredActivities.length})
          </h3>
        </div>
        <div className="table-leave-filter">
          <input
            className="input"
            type="text"
            placeholder="Cari nama karyawan atau NIP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="input"
            style={{ width: "200px" }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Semua Status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Disetujui">Disetujui</option>
            <option value="Ditolak">Ditolak</option>
          </select>
          <select
            className="input"
            value={jenisFilter}
            onChange={(e) => {
              setJenisFilter(e.target.value);
            }}
          >
            <option value="all">Semua Jenis </option>
            <option value="Cuti">Cuti</option>
            <option value="Izin">Izin</option>
            <option value="Dinas Luar">Dinas Luar</option>
          </select>
          <select
            className="input"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="latest">Tanggal Terbaru</option>
            <option value="oldest">Tanggal Terlama</option>
          </select>
        </div>

        <div className="leave-table-container">
          <table className="table table-hover request-table">
            {/* <table className="table is-striped is-fullwidth is-hoverable requestlist-table"> */}
            <thead>
              <tr>
                <th>Tanggal Pengajuan</th>
                <th>Nama Karyawan</th>
                <th>Jenis</th>
                <th>Tanggal Mulai</th>
                <th>Tanggal Berakhir</th>
                <th>Durasi</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredActivities.length > 0 ? (
                filteredActivities.map((act) => {
                  const statusLabel = statusMap[act.status];

                  const start = new Date(act.startDate);
                  const end = new Date(act.endDate);
                  const durasi =
                    Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

                  return (
                    <tr key={act.id}>
                      <td>
                        {new Date(act.createdAt).toLocaleString("id-ID") ?? "-"}
                      </td>
                      <td>
                        <div className="user-cell">
                          <img
                            src={act.avatarUrl}
                            alt={act.user?.middleName}
                            className="user-avatar"
                          />
                          <div className="user-info">
                            <span className="user-name">
                              {[act.user?.firstName, act.user?.middleName]
                                .filter(Boolean)
                                .join(" ") ?? "-"}
                            </span>
                            <span className="user-division">
                              {act.user?.position?.name ?? "-"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>{act.leavetype?.name ?? "-"}</td>
                      <td>
                        {new Date(act.startDate).toLocaleDateString("id-ID") ??
                          "-"}
                      </td>
                      <td>
                        {new Date(act.endDate).toLocaleDateString("id-ID") ??
                          "-"}
                      </td>
                      <td>{durasi ?? "-"} hari</td>
                      <td>
                        {/* <span className={getBadgeClass(act.status)}>
                        {act.status}
                      </span> */}
                        <span
                          className={`status-tag-request ${
                            statusColors[statusLabel] || "is-secondary"
                          }`}
                        >
                          {statusLabel ?? "-"}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="button is-info"
                            onClick={() => openDetail(act.id)}
                          >
                            <FaEye />
                          </button>
                          {statusLabel === "Menunggu" && (
                            <>
                              <button className="button is-success">
                                <FaCheck />
                              </button>
                              <button className="button is-danger">
                                <FaTimes />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="9" style={{ textAlign: "center" }}>
                    <div className="no-data">
                      <h4>Tidak ada data</h4>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <LeaveRequestDetailModal
        show={showModal}
        data={selectedRequest}
        onClose={() => setShowModal(false)}
      />
    </div>
  );
}

export default LeaveRequestHistory;

{
  /* <button
                          className="btn btn-info btn-sm me-1"
                          onClick={() => openDetail(act.id)}
                        >
                          <FaEye />
                        </button>
                        {act.status === "Menunggu" && (
                          <>
                            <button className="btn btn-success btn-sm me-1">
                              <FaCheck />
                            </button>
                            <button className="btn btn-danger btn-sm">
                              <FaTimes />
                            </button>
                          </>
                        )} */
}
{
  /* <div className="leaveHistory-filter-card">
        <h3 className="title">Riwayat Pengajuan</h3>
        <div className="leave-filter">
          <input
            className="input"
            type="text"
            placeholder="Cari nama karyawan atau NIP..."
          />
          <select
            className="input"
            style={{ width: "200px" }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Semua Status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Disetujui">Disetujui</option>
            <option value="Ditolak">Ditolak</option>
          </select>
          <select className="input">
            <option value="all">Semua Jenis </option>
            <option value="Cuti">Cuti</option>
            <option value="Izin">Izin</option>
            <option value="Dinas Luar">Dinas Luar</option>
          </select>
          <select className="input">
            <option value="latest">Tanggal Terbaru</option>
            <option value="oldest">Tanggal Terlama</option>
          </select>
        </div>
      </div> */
}
