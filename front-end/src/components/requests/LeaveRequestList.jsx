import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { FaEye, FaCheck, FaTimes } from "react-icons/fa";
import "../../style/LeaveRequestList.css";
import LeaveRequestDetailModal from "./LeaveRequestDetailModal";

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

const LeaveRequestList = () => {
  const token = localStorage.getItem("token");
  const [requests, setRequests] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [jenisFilter, setJenisFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("latest");
  //   const [dropdownOpen, setDropdownOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const requestsPerPage = 5;

  const [showModal, setShowModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  //   const toggleDropdown = () => setDropdownOpen(!dropdownOpen);

  useEffect(() => {
    fetchLeaveRequest();
  }, []);

  const fetchLeaveRequest = async () => {
    try {
      const res = await axios.get("http://localhost:3000/leaverequests", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setRequests(res.data.data);
    } catch (e) {
      console.log("Gagal mengambil data pengajuan", e);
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

  const filteredData = requests
    .filter((item) => {
      const statusLabel = statusMap[item.status];
      const matchStatus =
        statusFilter === "all" || statusLabel === statusFilter;

      const matchJenis =
        jenisFilter === "all" ||
        item.leavesubtype?.name
          ?.toLowerCase()
          .includes(jenisFilter.toLowerCase());

      const fullName = `$ ${item.user?.firstName ?? ""} ${
        item.user?.middleName ?? ""
      } ${item.user?.lastName ?? ""}`.toLowerCase();

      const nip = item.user?.nip?.toLowerCase() || "";

      const matchSearch =
        fullName?.includes(searchTerm.toLowerCase()) ||
        nip.includes(searchTerm.toLocaleLowerCase()) ||
        item.leavetype?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        item.leavesubtype?.name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        item.user?.position?.name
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

  const indexOfLast = currentPage * requestsPerPage;
  const indexOfFirst = indexOfLast - requestsPerPage;
  const currentRequest = filteredData.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredData.length / requestsPerPage);

  return (
    <div className="leave-container">
      <section className="leave-section">
        <div className="request-card total">
          <h3>24</h3>
          <p>Total Pengajuan Bulan Ini</p>
          <span className="icon">+12%</span>
        </div>
        <div className="request-card pending">
          <h3>8</h3>
          <p>Menunggu Persetujuan</p>
          <span className="icon">+2</span>
        </div>
        <div className="request-card accept">
          <h3>15</h3>
          <p>Disetujui</p>
          <span className="icon">+8%</span>
        </div>
        <div className="request-card reject">
          <h3>1</h3>
          <p>Ditolak</p>
          <span className="icon">-2</span>
        </div>
      </section>

      <div className="leave-card">
        <div className="table-leave-header">
          <h3 className="title">Daftar Pengajuan</h3>
          <Link className="view-all" to="/leave-request-history">
            Lihat semua
          </Link>
        </div>
        <div className="table-leave-filter">
          <input
            className="input"
            type="text"
            placeholder="Cari nama karyawan atau NIP..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
          <select
            className="input"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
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
              setCurrentPage(1);
            }}
          >
            <option value="all">Semua Jenis</option>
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
          {/* <div className="container"> */}
          {/* <div className="table-container"> */}
          <table className="table is-striped is-fullwidth is-hoverable requestlist-table">
            <thead>
              <tr>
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
              {currentRequest.length > 0 ? (
                currentRequest.map((item) => {
                  const statusLabel = statusMap[item.status];

                  const start = new Date(item.startDate);
                  const end = new Date(item.endDate);
                  const durasi =
                    Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="user-cell">
                          <img
                            src={item.avatarUrl}
                            alt={item.user?.middleName}
                            className="user-avatar"
                          />
                          <div className="user-info">
                            <span className="user-name">
                              {[item.user?.firstName, item.user?.middleName]
                                .filter(Boolean)
                                .join(" ") ?? "-"}
                            </span>
                            <span className="user-division">
                              {item.user?.position?.name ?? "-"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>{item.leavesubtype?.name ?? "-"}</td>
                      <td>{item.startDate ?? "-"}</td>
                      <td>{item.endDate ?? "-"}</td>
                      <td>{durasi ?? "-"} hari</td>
                      <td>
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
                            onClick={() => openDetail(item.id)}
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
                  <td colSpan="7" style={{ textAlign: "center" }}>
                    <div className="no-data">
                      <h4>Tidak ada data</h4>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="pagination">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              Prev
            </button>
            <span>
              Halaman {currentPage} dari {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>
      <LeaveRequestDetailModal
        show={showModal}
        data={selectedRequest}
        onClose={() => setShowModal(false)}
      />
    </div>
  );
};

export default LeaveRequestList;

{
  /* <td>
                        <span className={`tag is-${statusColors[statusLabel]}`}>
                          {statusLabel ?? "-"}
                        </span>
                      </td> */
}
{
  /* <td>
                        <span
                          className={`status-badge ${
                            statusColors[statusLabel] || "is-secondary"
                          }`}
                        >
                          {statusLabel ?? "-"}
                        </span>
                      </td> */
}
