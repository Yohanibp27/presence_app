// TAMPIL LIST PERMINTAAN PERTUKARAN SHIFT
import React, { useState, useEffect } from "react";
import axios from "axios";
import "../../style/ShiftExchange.css";
import AddShiftExchange from "./AddShiftExchange";

const TabNavigation = ({ counts, activeTab, setActiveTab, onOpenModal }) => {
  return (
    <div className="tab-navigation">
      <div className="tabs">
        {Object.keys(counts).map((key) => (
          <button
            key={key}
            className={`tab-button ${activeTab === key ? "active" : ""}`}
            onClick={() => setActiveTab(key)}
          >
            {key} ({counts[key]})
          </button>
        ))}
      </div>
      {/* <button className="exchange-button" onClick={onOpenModal}>
        Tambah Pertukaran
      </button> */}
    </div>
  );
};

const UserCard = ({ user, label }) => (
  <div className="user-card">
    <div className="user-label">{label}</div>
    <div className="user-details">
      <img src={user.avatarUrl} alt={user.name} className="user-avatar" />
      <div className="user-text">
        {/* <div className="user-name">{user.name}</div> */}
        {/* <div className="user-title">{user.title}</div> */}
        <div className="user-info">
          <span className="user-name">{user.name}</span>
          <span className="user-title">{user.title}</span>
        </div>
      </div>
    </div>
  </div>
);

const ShiftDetail = ({ shift, label, type = "exchange" }) => (
  <div
    className={`shift-detail ${type}`}
    style={{ backgroundColor: shift.color }}
  >
    <div className="shift-label">{label}</div>
    <div className="shift-info" style={{ color: shift.textColor }}>
      {shift.type} - {shift.date}
    </div>
    <div className="shift-time" style={{ color: shift.textColor }}>
      {shift.time}
    </div>
  </div>
);

// 14/1/2024
const formatTanggalPendek = (dateString) => {
  if (!dateString) return "-";
  const d = new Date(dateString);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
};

// Senin, 14 Oktober 2024
const formatTanggalLengkap = (dateString) => {
  if (!dateString) return "-";

  const date = new Date(dateString);

  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

function ShiftExchangeList() {
  const token = localStorage.getItem("token");
  const [activeTab, setActiveTab] = useState("Menunggu");
  const [showModal, setShowModal] = useState(false);
  const [exchangeData, setExchangeData] = useState([]);

  const [counts, setCounts] = useState({
    Menunggu: 0,
    Disetujui: 0,
    Ditolak: 0,
  });

  const fetchExchanges = async () => {
    try {
      const res = await axios.get("http://localhost:3000/all-shift-exchanges", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = res.data.data.map((ex) => ({
        ...ex,
        status: ex.status,
        // submittedDate: ex.createdAt?.split("T")[0] || "-",
        submittedDate: formatTanggalPendek(ex.createdAt),
        proposer: {
          name: ex.requester.firstName + " " + (ex.requester.middleName || ""),
          title: ex.requester.position?.name,
        },
        target: {
          name: ex.partner.firstName + " " + (ex.partner.middleName || ""),
          title: ex.partner.position?.name,
        },
        shiftToExchange: {
          type: ex.requesterShift.shiftDetail.name,
          date: formatTanggalLengkap(ex.requesterShift.date),
          time: `${ex.requesterShift.shiftDetail.startTime.slice(
            0,
            5
          )} - ${ex.requesterShift.shiftDetail.endTime.slice(0, 5)}`,
          color: "#FEE2E2",
          textColor: "#991B1B",
        },
        shiftDesired: {
          type: ex.partnerShift.shiftDetail.name,
          date: formatTanggalLengkap(ex.partnerShift.date),
          time: `${ex.partnerShift.shiftDetail.startTime.slice(
            0,
            5
          )} - ${ex.partnerShift.shiftDetail.endTime.slice(0, 5)}`,
          color: "#D1FAE5",
          textColor: "#065F46",
        },
        approvalResult:
          ex.status === "Disetujui"
            ? "Jadwal kedua karyawan telah dilakukan pertukaran"
            : "",
        reason: ex.reason || "",
      }));

      setExchangeData(data);

      const newCounts = { Menunggu: 0, Disetujui: 0, Ditolak: 0 };
      data.forEach((d) => {
        if (d.status === "Pending") newCounts.Menunggu += 1;
        else if (d.status === "Disetujui") newCounts.Disetujui += 1;
        else if (d.status === "Ditolak") newCounts.Ditolak += 1;
      });
      setCounts(newCounts);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchExchanges();
  }, []);

  const filteredData = exchangeData.filter(
    (d) =>
      (d.status === "Pending" && activeTab === "Menunggu") ||
      (d.status === "Disetujui" && activeTab === "Disetujui") ||
      (d.status === "Ditolak" && activeTab === "Ditolak")
  );

  const handleAction = async (action, data) => {
    try {
      const token = localStorage.getItem("token");

      let url = "";
      if (action === "Setujui") {
        url = `http://localhost:3000/approve/${data.id}`;
      } else if (action === "Tolak") {
        url = `http://localhost:3000/reject/${data.id}`;
      } else {
        return;
      }

      const res = await axios.put(
        url,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(res.data.message || `${action} berhasil`);
      fetchExchanges();
    } catch (err) {
      console.error(err);
      alert("Gagal memproses tindakan. Silakan coba lagi.");
    }
  };

  return (
    <div className="shift-exchange-container">
      <TabNavigation
        counts={counts}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenModal={() => setShowModal(true)}
      />

      <div className="exchange-list">
        {filteredData.length > 0 ? (
          filteredData.map((data, index) => {
            const isApproved = data.status === "Disetujui";
            const isPending = data.status === "Pending";
            return (
              <>
                <div key={index} className="exchange-detail-card">
                  <div className="status-header">
                    <div className="status-info">
                      <div
                        className={`status-tag ${
                          isApproved
                            ? "approved"
                            : isPending
                            ? "pending"
                            : "rejected"
                        }`}
                      >
                        {data.status}
                      </div>
                      <div className="submitted-date">
                        Diajukan pada {data.submittedDate}
                      </div>
                    </div>

                    {isPending && (
                      <div className="action-buttons">
                        <button
                          className="btn-approve"
                          onClick={() => handleAction("Setujui", data)}
                        >
                          ✓ Setujui
                        </button>
                        <button
                          className="btn-reject"
                          onClick={() => handleAction("Tolak", data)}
                        >
                          ✖ Tolak
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="user-comparison">
                    <UserCard user={data.proposer} label="Pengaju" />
                    <UserCard user={data.target} label="Target Pertukaran" />
                  </div>

                  <div className="shift-comparison">
                    <ShiftDetail
                      shift={data.shiftToExchange}
                      label="Shift yang ingin ditukar:"
                      type="exchange"
                    />
                    <ShiftDetail
                      shift={data.shiftDesired}
                      label="Shift yang diinginkan:"
                      type="desired"
                    />
                  </div>

                  <div className="reason-section">
                    <div className="reason-label">Alasan:</div>
                    <p className="reason-text">{data.reason}</p>
                  </div>

                  {isApproved && (
                    <div className="approval-result-section">
                      <div className="result-label">
                        <span style={{ marginRight: "8px" }}>ⓘ</span> Hasil
                        Pertukaran:
                      </div>
                      <p className="result-text">{data.approvalResult}</p>
                    </div>
                  )}
                </div>
              </>
            );
          })
        ) : (
          <div className="empty-card">
            <div className="empty-title">Tidak ada data</div>
            <div className="empty-desc">
              Belum ada permintaan pada status ini.
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <AddShiftExchange
          onClose={() => setShowModal(false)}
          onSubmit={(formData) => {
            console.log("Data permintaan baru:", formData);
          }}
        />
      )}
    </div>
  );
}

export default ShiftExchangeList;

// hanya setujui aja ini mah
//   const handleAction = async (action, data) => {
//     try {
//       const token = localStorage.getItem("token");
//       const actionType =
//         action === "Setujui" ? "approve" : action === "Tolak" ? "reject" : "";

//       if (!actionType) return;

//       const res = await axios.put(
//         `http://localhost:3000/approve/${data.id}`,
//         { action: actionType },
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       alert(res.data.message || `${action} berhasil`);
//       fetchExchanges();
//     } catch (err) {
//       console.error(err);
//       alert("Gagal memproses tindakan. Silakan coba lagi.");
//     }
//   };
