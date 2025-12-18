import React from "react";
import "../../style/AttendanceModal.css";

// Fungsi Pembantu: Mengambil koordinat dan membuat URL embed
const getGoogleMapsEmbedUrl = (locationString) => {
  // Asumsi: locationString adalah "latitude, longitude" (misal: "-6.30, 107.80")
  if (!locationString || locationString.includes("Manual")) return null;

  const coords = locationString.trim();
  // Gunakan URL Embed Google Maps. Ini TIDAK memerlukan API Key,
  // tetapi memiliki batasan styling yang lebih sedikit.
  return `https://maps.google.com/maps?q=${coords}&z=15&output=embed`;
};

const AttendanceDetailModal = ({ data, onClose }) => {
  if (!data) return null;

  const fullName = `${data.user?.firstName || ""} ${
    data.user?.middleName || ""
  } ${data.user?.lastName || ""}`.trim();

  // Siapkan URL embed
  const checkInMapUrl = getGoogleMapsEmbedUrl(data.checkInLocation);
  const checkOutMapUrl = getGoogleMapsEmbedUrl(data.checkOutLocation);

  // Fungsi untuk memformat jam (memisahkan T dan Z jika ada)
  //   const formatTime = (timeString) => {
  //     if (!timeString) return "-";
  //     // Asumsi formatnya ISO String atau HH:MM:SS
  //     const date = new Date(timeString);
  //     if (isNaN(date)) {
  //       // Jika bukan format tanggal/ISO yang valid, tampilkan string aslinya
  //       return timeString;
  //     }
  //     return date.toLocaleTimeString("id-ID", {
  //       hour: "2-digit",
  //       minute: "2-digit",
  //       second: "2-digit",
  //     });
  //   };
  return (
    <div className="modal-overlay">
      <div className="modal-content-container">
        <button className="modal-close" onClick={onClose}>
          ✖
        </button>
        <div className="modal-header">Detail Presensi</div>

        <div className="modal-content">
          <div className="info-grid-3">
            <div className="field">
              <label>Nama Karyawan</label>
              <input type="text" value={fullName} disabled />
            </div>
            <div className="field">
              <label>NIP</label>
              <input type="text" value={data.user?.nip || "-"} disabled />
            </div>
            <div className="field">
              <label>Jam Kerja</label>
              <input
                type="text"
                value={
                  data.user?.workShift
                    ? `${data.user.workShift.name}: ${data.user.workShift.startTime} - ${data.user.workShift.endTime}`
                    : "-"
                }
                disabled
              />
            </div>
          </div>
          <div className="info-grid-2">
            <div className="field">
              <label>Jam Masuk</label>
              <input type="time" value={data.checkIn} disabled />
            </div>
            <div className="field">
              <label>Jam Keluar</label>
              <input type="time" value={data.checkOut} disabled />
            </div>
          </div>
          <div className="info-grid-2">
            <div className="field map-field">
              <label>Lokasi Masuk</label>
              {data.checkInLocation &&
              !data.checkInLocation.includes("Manual") ? (
                <div className="map-container">
                  <iframe
                    src={checkInMapUrl}
                    title={`Lokasi Masuk ${fullName}`}
                    width="100%"
                    height="180"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                  <a
                    href={`https://maps.google.com/?q=${data.checkInLocation.trim()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="map-link-btn"
                  >
                    Buka di Google Maps
                  </a>
                </div>
              ) : (
                <input
                  type="text"
                  value={data.checkInLocation || "-"}
                  disabled
                />
              )}
            </div>
            <div className="field map-field">
              <label>Lokasi Keluar</label>
              {data.checkOutLocation &&
              !data.checkOutLocation.includes("Manual") ? (
                <div className="map-container">
                  <iframe
                    src={checkOutMapUrl}
                    title={`Lokasi Keluar ${fullName}`}
                    width="100%"
                    height="180"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                  <a
                    href={`https://maps.google.com/?q=${data.checkOutLocation.trim()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="map-link-btn"
                  >
                    Buka di Google Maps
                  </a>
                </div>
              ) : (
                <input
                  type="text"
                  value={data.checkOutLocation || "-"}
                  disabled
                />
              )}
            </div>
          </div>
          <div className="field">
            <label>Status Kehadiran</label>
            <input type="text" value={data.attendanceStatus} disabled />
          </div>
          <div className="field">
            <label>Catatan</label>
            <textarea value={data.notes} rows={3} disabled></textarea>
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn-primary" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default AttendanceDetailModal;
{
  /* <div className="modal-content">
          <div className="field">
            <label>Nama Karyawan</label>
            <input
              type="text"
              value={`${data.user?.firstName || ""} ${
                data.user?.middleName || ""
              } ${data.user?.lastName || ""}`.trim()}
              disabled
            />
          </div>
          <div className="field">
            <label>NIP</label>
            <input type="text" value={data.user?.nip || "-"} disabled />
          </div>
          <div className="field">
            <label>Jam Kerja</label>
            <input
              type="text"
              //   value={data.user?.workShift?.name || "-"}
              value={
                data.user?.workShift
                  ? `${data.user.workShift.name}: ${data.user.workShift.startTime} - ${data.user.workShift.endTime}`
                  : "-"
              }
              disabled
            />
          </div>

          <div className="field">
            <label>Jam Masuk</label>
            <input type="time" value={data.checkIn || ""} disabled />
          </div>
          <div className="field">
            <label>Jam Keluar</label>
            <input type="time" value={data.checkOut || ""} disabled />
          </div>

          <div className="field map-field">
            <label>Lokasi Masuk</label>
            {data.checkInLocation &&
            !data.checkInLocation.includes("Manual") ? (
              <div className="map-container">
                <iframe
                  src={checkInMapUrl}
                  title={`Lokasi Masuk ${fullName}`}
                  width="100%"
                  height="180"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
                <a
                  href={`https://maps.google.com/?q=${data.checkInLocation.trim()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="map-link-btn"
                >
                  Buka di Google Maps
                </a>
              </div>
            ) : (
              <input
                type="text"
                value={data.checkInLocation || "N/A (Input Manual)"}
                disabled
              />
            )}
          </div>

          <div className="field map-field">
            <label>Lokasi Keluar</label>
            {data.checkOutLocation &&
            !data.checkOutLocation.includes("Manual") ? (
              <div className="map-container">
                <iframe
                  src={checkOutMapUrl}
                  title={`Lokasi Keluar ${fullName}`}
                  width="100%"
                  height="180"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
                <a
                  href={`https://maps.google.com/?q=${data.checkOutLocation.trim()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="map-link-btn"
                >
                  Buka di Google Maps
                </a>
              </div>
            ) : (
              <input
                type="text"
                value={data.checkOutLocation || "Belum Check-Out"}
                disabled
              />
            )}
          </div>

          <div className="field">
            <label>Status Kehadiran</label>
            <input type="text" value={data.attendanceStatus || ""} disabled />
          </div>

          <div className="field">
            <label>Catatan</label>
            <textarea value={data.notes || ""} rows={3} disabled></textarea>
          </div>
        </div> */
}
