import React from "react";
import "../../style/LeaveRequestDetailModal.css";

const LeaveRequestDetailModal = ({ show, onClose, data }) => {
  if (!show || !data) return null;

  const statusMap = {
    pending_manager: "Menunggu",
    approved_manager: "Disetujui Manager",
    rejected_manager: "Ditolak Manager",
    approved_sdm: "Disetujui SDM",
    rejected_sdm: "Ditolak SDM",
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Detail Pengajuan</h3>
          <button className="close-btn" onClick={onClose}>
            ✖
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-row">
            <span>Nama Karyawan</span>
            <strong>{data.user?.middleName}</strong>
          </div>

          <div className="detail-row">
            <span>NIP</span>
            <strong>{data.user?.nip}</strong>
          </div>

          <div className="detail-row">
            <span>Departemen</span>
            <strong>{data.user?.position?.division?.department?.name}</strong>
          </div>

          <div className="detail-row">
            <span>Jenis Pengajuan</span>
            <strong>{data.leavesubtype?.name}</strong>
          </div>

          <div className="detail-row">
            <span>Tanggal Mulai</span>
            <strong>{data.startDate}</strong>
          </div>

          <div className="detail-row">
            <span>Tanggal Selesai</span>
            <strong>{data.endDate}</strong>
          </div>

          <div className="detail-row">
            <span>Tanggal Pengajuan</span>
            <strong>{new Date(data.createdAt).toLocaleString("id-ID")}</strong>
          </div>

          <div className="detail-row">
            <span>Catatan</span>
            <strong>{data.note || "-"}</strong>
          </div>

          <div className="detail-row">
            <span>Status</span>
            <strong>{statusMap[data.status]}</strong>
          </div>
        </div>

        <div className="modal-footer">
          <button className="button is-danger" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeaveRequestDetailModal;

// <div className="modal-overlay">
//   <div className="modal-card">
//     <div className="modal-header">
//       <h3>Detail Pengajuan</h3>
//       <button className="modal-close" onClick={onClose}>
//         ✖
//       </button>
//     </div>

//     <div className="modal-body">
//       <div className="detail-row">
//         <span>Nama Karyawan</span>
//         <strong>{data.user?.middleName}</strong>
//       </div>

//       <div className="detail-row">
//         <span>NIP</span>
//         <strong>{data.user?.nip}</strong>
//       </div>

//       <div className="detail-row">
//         <span>Departemen</span>
//         <strong>{data.user?.position?.division?.department?.name}</strong>
//       </div>

//       <div className="detail-row">
//         <span>Jenis Pengajuan</span>
//         <strong>{data.leavesubtype?.name}</strong>
//       </div>

//       <div className="detail-row">
//         <span>Tanggal Mulai</span>
//         <strong>{data.startDate}</strong>
//       </div>

//       <div className="detail-row">
//         <span>Tanggal Selesai</span>
//         <strong>{data.endDate}</strong>
//       </div>

//       <div className="detail-row">
//         <span>Tanggal Pengajuan</span>
//         <strong>{new Date(data.createdAt).toLocaleString("id-ID")}</strong>
//       </div>

//       <div className="detail-row">
//         <span>Catatan</span>
//         <strong>{data.note || "-"}</strong>
//       </div>

//       <div className="detail-row">
//         <span>Status</span>
//         <strong>{statusMap[data.status]}</strong>
//       </div>
//     </div>

//     <div className="modal-footer">
//       <button className="button" onClick={onClose}>
//         Tutup
//       </button>
//     </div>
//   </div>
// </div>
