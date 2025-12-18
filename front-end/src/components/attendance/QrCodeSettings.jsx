import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { jwtDecode } from "jwt-decode";
import "../../style/QrCodeSettings.css";

const QRCodeSettings = () => {
  const token = localStorage.getItem("token");
  const [qrUrl, setQrUrl] = useState("");
  const [userId, setUserId] = useState(null);

  const [formData, setFormData] = useState({
    nama: "",
    lokasi: "",
    tipe: "KEDUANYA",
    mulai: "",
    sampai: "",
    deskripsi: "",
  });

  const [isGenerated, setIsGenerated] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUserId(decoded.id || decoded.userId);
      } catch (err) {
        console.error("Token tidak valid:", err);
      }
    }
  }, []);

  const generateQr = async () => {
    if (!userId) return;

    setLoading(true);
    setIsGenerated(false);

    try {
      const qrData = `http://192.168.1.7:3000/attendance/scan?userId=${userId}`;
      //   const qrImage = await QRCode.toDataURL(qrData);
      const qrImage = await QRCode.toDataURL(qrData, { width: 800 });

      setQrUrl(qrImage);
      setTimeout(() => {
        setIsGenerated(true);
      }, 600);
    } catch (err) {
      console.error("Error generating QR:", err);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 300);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setIsGenerated(false);
  };

  const handleTipeChange = (tipe) => {
    setFormData({ ...formData, tipe });
    setIsGenerated(false);
  };

  const handleDisplay = () => {
    if (!qrUrl) return;

    const newWindow = window.open("", "_blank");
    if (newWindow) {
      newWindow.document.write(`
        <html>
          <head><title>QR Code Presensi</title></head>
          <body style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;font-family:Arial">
            <img src="${qrUrl}" width="600" height="600"/>
            <p>${formData.nama || "QR Code Presensi RSBI"}</p>
            <p>${formData.lokasi}</p>
            <p>Tipe: ${formData.tipe}</p>
            <p>${
              formData.mulai && formData.sampai
                ? `${formData.mulai} - ${formData.sampai}`
                : ""
            }</p>
            <p>${formData.deskripsi}</p>
          </body>
        </html>
      `);
    }
  };

  return (
    <div className="qr-main-container">
      <div className="qr-card">
        <h3 className="section-title">QR Code Kehadiran</h3>

        <form className="qr-form">
          <label>Nama QR Code (variasi)</label>
          <input
            type="text"
            name="nama"
            placeholder="Contoh: QR Gedung Utama"
            value={formData.nama}
            onChange={handleChange}
          />

          <label>Lokasi (variasi)</label>
          <input
            type="text"
            name="lokasi"
            placeholder="Contoh: Lantai 1"
            value={formData.lokasi}
            onChange={handleChange}
          />

          <label>Tipe Presensi (variasi)</label>
          <div className="button-group">
            <button
              type="button"
              className={formData.tipe === "IN" ? "active" : ""}
              onClick={() => handleTipeChange("IN")}
            >
              Check In
            </button>
            <button
              type="button"
              className={formData.tipe === "OUT" ? "active" : ""}
              onClick={() => handleTipeChange("OUT")}
            >
              Check Out
            </button>
            <button
              type="button"
              className={formData.tipe === "KEDUANYA" ? "active" : ""}
              onClick={() => handleTipeChange("KEDUANYA")}
            >
              Keduanya
            </button>
          </div>

          <div className="date-group">
            <div className="date-item">
              <label>Berlaku Dari</label>
              <input
                type="date"
                name="mulai"
                value={formData.mulai}
                onChange={handleChange}
              />
            </div>
            <div className="date-item">
              <label>Berlaku Sampai</label>
              <input
                type="date"
                name="sampai"
                value={formData.sampai}
                onChange={handleChange}
              />
            </div>
          </div>

          <label>Deskripsi</label>
          <textarea
            name="deskripsi"
            placeholder="Tambahkan deskripsi..."
            value={formData.deskripsi}
            onChange={handleChange}
          />

          <button
            type="button"
            className="btn-generate"
            onClick={generateQr}
            disabled={loading}
          >
            {loading ? "Membuat QR..." : "Generate QR Code Preview"}
          </button>
        </form>
      </div>

      <div className="qr-preview-card">
        <h3 className="section-title">Preview QR Code</h3>

        <div className="preview-box">
          {loading ? (
            <div className="preview-loading">
              <div className="spinner"></div>
              <p>Generating QR Code...</p>
            </div>
          ) : isGenerated && qrUrl ? (
            <div className="qr-preview-content">
              <img
                src={qrUrl}
                alt="QR Code"
                width={200}
                height={200}
                className="qr-image"
              />
              <div className="qr-info">
                <p className="qr-title">
                  {formData.nama || "QR Code Presensi RSBI"}
                </p>
                <p>{formData.lokasi}</p>
                <p>Tipe: {formData.tipe}</p>
                {formData.mulai && formData.sampai && (
                  <p>
                    Berlaku: {formData.mulai} s/d {formData.sampai}
                  </p>
                )}
                <p>{formData.deskripsi}</p>
              </div>

              <button className="btn-primary" onClick={handleDisplay}>
                Tampilkan di New Tab
              </button>
            </div>
          ) : (
            <div className="no-preview">
              <p>Belum ada QR code yang dibuat</p>
              <small>Isi form dan klik *Generate QR Code Preview*</small>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QRCodeSettings;

// // import { useState } from "react";
// // import axios from "axios";
// // import QRCode from "qrcode"; // buat scan buukan buat qr code

// // const QrCodeSettings = () => {
// //   const [qrImage, setQrImage] = useState(null);
// //   const [qrToken, setQrToken] = useState("");
// //   const [loading, setLoading] = useState(false);
// //   const [isGenerated, setIsGenerated] = useState(false);
// //   const [validUntil, setValidUntil] = useState("");
// //   const token = localStorage.getItem("token");

// //   const [type, setType] = useState("KEDUANYA");
// //   const [location, setLocation] = useState("");

// //   const handleGenerateQR = async () => {
// //     try {
// //       setLoading(true);
// //       setIsGenerated(false);
// //       const res = await axios.get("http://localhost:3000/daily-qr", {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });

// //       const { qrImage, token: qrToken } = res.data;

// //       setQrImage(qrImage);
// //       setQrToken(qrToken);
// //       setIsGenerated(true);

// //       const today = new Date();
// //       const tomorrow = new Date(today);
// //       tomorrow.setDate(today.getDate() + 1);
// //       setValidUntil(tomorrow.toLocaleString("id-ID"));
// //     } catch (err) {
// //       console.error(err);
// //       alert("Gagal generate QR Code");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const handleDownload = () => {
// //     if (!qrImage) return;
// //     const link = document.createElement("a");
// //     link.href = qrImage;
// //     link.download = `QR_Presensi_${Date.now()}.png`;
// //     link.click();
// //   };

// //   const handlePublish = () => {
// //     if (!qrImage) return;
// //     const newWindow = window.open("", "_blank");
// //     if (newWindow) {
// //       newWindow.document.write(`
// //         <html>
// //           <head>
// //             <title>QR Code Presensi</title>
// //             <style>
// //               body {
// //                 display: flex;
// //                 flex-direction: column;
// //                 align-items: center;
// //                 justify-content: center;
// //                 height: 100vh;
// //                 background: #f9fafb;
// //                 font-family: Arial, sans-serif;
// //               }
// //               img {
// //                 width: 400px;
// //                 height: 400px;
// //                 border: 8px solid #111;
// //                 border-radius: 20px;
// //               }
// //               p {
// //                 margin-top: 20px;
// //                 font-size: 18px;
// //                 color: #333;
// //               }
// //             </style>
// //           </head>
// //           <body>
// //             <img src="${qrImage}" alt="QR Presensi" />
// //             <p><b>QR Code Presensi Harian</b></p>
// //             <p>Berlaku sampai: ${validUntil}</p>
// //           </body>
// //         </html>
// //       `);
// //       newWindow.document.close();
// //     }
// //   };

// //   return (
// //     <div className="container" style={{ padding: "2rem" }}>
// //       <h2>Generate QR Code Presensi</h2>

// //       <button
// //         onClick={handleGenerateQR}
// //         disabled={loading}
// //         style={{
// //           padding: "10px 20px",
// //           borderRadius: "10px",
// //           backgroundColor: "#2563eb",
// //           color: "white",
// //           border: "none",
// //           cursor: "pointer",
// //           marginBottom: "20px",
// //         }}
// //       >
// //         {loading ? "Membuat QR..." : "Generate QR Harian"}
// //       </button>

// //       {isGenerated ? (
// //         <div
// //           style={{
// //             textAlign: "center",
// //             background: "#f3f4f6",
// //             padding: "20px",
// //             borderRadius: "10px",
// //           }}
// //         >
// //           <img src={qrImage} alt="QR Presensi" width={200} />
// //           <p style={{ marginTop: "10px" }}>
// //             Berlaku sampai: <b>{validUntil}</b>
// //           </p>
// //           <div style={{ marginTop: "15px" }}>
// //             <button
// //               onClick={handleDownload}
// //               style={{
// //                 marginRight: "10px",
// //                 padding: "8px 16px",
// //                 borderRadius: "8px",
// //                 border: "1px solid #ccc",
// //                 cursor: "pointer",
// //               }}
// //             >
// //               Download
// //             </button>
// //             <button
// //               onClick={handlePublish}
// //               style={{
// //                 padding: "8px 16px",
// //                 borderRadius: "8px",
// //                 backgroundColor: "#16a34a",
// //                 color: "white",
// //                 border: "none",
// //                 cursor: "pointer",
// //               }}
// //             >
// //               Tampilkan (Publish)
// //             </button>
// //           </div>
// //         </div>
// //       ) : (
// //         <p>Belum ada QR code yang dibuat</p>
// //       )}
// //     </div>
// //   );
// // };

// // export default QrCodeSettings;

// import { useState } from "react";
// import axios from "axios";
// import QRCode from "qrcode";

// // css
// import "../../style/QrCodeSettings.css";

// const generateQrDataUrl = (data) => {
//   const payload = {
//     qrId: data.qrId,
//     lokasi: data.lokasi,
//     tipe: data.tipe,
//   };

//   return `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(
//     JSON.stringify(payload)
//   )}`;
// };

// const QrCodeSettings = () => {
//   const [formData, setFormData] = useState({
//     nama: "",
//     lokasi: "",
//     tipe: "KEDUANYA",
//     mulai: "",
//     sampai: "",
//     deskripsi: "",
//     qrId: new Date().getTime().toString(),
//   });
//   const [loading, setLoading] = useState(false);
//   const [isGenerated, setIsGenerated] = useState(false);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData({ ...formData, [name]: value });
//     setIsGenerated(false);
//   };

//   const handleTipeChange = (tipe) => {
//     let backendTipe;
//     if (tipe === "checkin") {
//       backendTipe = "IN";
//     } else if (tipe === "checkout") {
//       backendTipe = "OUT";
//     } else {
//       backendTipe = "KEDUANYA";
//     }

//     setFormData({ ...formData, tipe: backendTipe });
//     setIsGenerated(false);
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     const payload = {
//       qrId: formData.qrId,
//       nama: formData.nama,
//       lokasi: formData.lokasi,
//       tipe: formData.tipe,
//       mulai: formData.mulai,
//       sampai: formData.sampai,
//       deskripsi: formData.deskripsi,
//     };

//     try {
//       await axios.post(`http://localhost:3000/daily-qr`, payload);

//       alert("QR Code berhasil digenerate dan disimpan ke database!");
//       setIsGenerated(true);
//       setFormData({
//         ...formData,
//         qrId: new Date().getTime().toString(),
//       });
//     } catch (err) {
//       console.error(err);
//       alert("Gagal mengirim ke server. Periksa koneksi backend.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDownload = () => {
//     const qrUrl = generateQrDataUrl(formData);
//     const link = document.createElement("a");
//     link.href = qrUrl;
//     link.download = `${formData.nama.replace(
//       /\s/g,
//       "_"
//     )}_${new Date().getTime()}.png`;
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };

//   const handleDisplay = () => {
//     const qrUrl = generateQrDataUrl(formData);
//     const newWindow = window.open("", "_blank");
//     if (newWindow) {
//       newWindow.document.write(`
//         <html>
//           <head><title>QR Code Presensi</title></head>
//           <body style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh">
//             <img src="${qrUrl}" width="400" height="400"/>
//             <p>${formData.nama}</p>
//           </body>
//         </html>
//       `);
//     }
//   };

//   const previewUrl = generateQrDataUrl(formData);

//   return (
//     <div className="container">
//       <div className="card">
//         <h3>Generate QR Code Baru</h3>
//         <form onSubmit={handleSubmit}>
//           <label>Nama QR Code *</label>
//           <input
//             type="text"
//             name="nama"
//             placeholder="Contoh: QR Kantor Pusat"
//             value={formData.nama}
//             onChange={handleChange}
//             required
//           />

//           <label>Lokasi *</label>
//           <input
//             type="text"
//             name="lokasi"
//             placeholder="Contoh: Kantor Pusat, Lantai 2"
//             value={formData.lokasi}
//             onChange={handleChange}
//             required
//           />

//           <label>Tipe Presensi *</label>
//           <div className="button-group">
//             <button
//               type="button"
//               className={formData.tipe === "IN" ? "active" : ""}
//               onClick={() => handleTipeChange("checkin")}
//             >
//               Check In
//             </button>
//             <button
//               type="button"
//               className={formData.tipe === "OUT" ? "active" : ""}
//               onClick={() => handleTipeChange("checkout")}
//             >
//               Check Out
//             </button>
//             <button
//               type="button"
//               className={formData.tipe === "KEDUANYA" ? "active" : ""}
//               onClick={() => handleTipeChange("keduanya")}
//             >
//               Keduanya
//             </button>
//           </div>

//           <div className="date-group">
//             <div>
//               <label>Berlaku Dari *</label>
//               <input
//                 type="date"
//                 name="mulai"
//                 value={formData.mulai}
//                 onChange={handleChange}
//                 required
//               />
//             </div>
//             <div>
//               <label>Berlaku Sampai *</label>
//               <input
//                 type="date"
//                 name="sampai"
//                 value={formData.sampai}
//                 onChange={handleChange}
//                 required
//               />
//             </div>
//           </div>

//           <label>Deskripsi</label>
//           <textarea
//             name="deskripsi"
//             placeholder="Tambahkan deskripsi..."
//             value={formData.deskripsi}
//             onChange={handleChange}
//           ></textarea>

//           <button type="submit" className="btn-generate" disabled={loading}>
//             {loading ? "Menyimpan..." : "Generate QR Code"}
//           </button>
//         </form>
//       </div>

//       <div className="preview">
//         <h3>Preview QR Code</h3>
//         <div className="preview-box">
//           {isGenerated ? (
//             <div className="qr-placeholder">
//               <img src={previewUrl} alt="QR Code" width={150} height={150} />
//               <p>{formData.nama}</p>
//               <div className="action-buttons-qr">
//                 <button
//                   type="button"
//                   onClick={handleDownload}
//                   className="btn-secondary"
//                 >
//                   Download
//                 </button>
//                 <button
//                   type="button"
//                   onClick={handleDisplay}
//                   className="btn-primary"
//                 >
//                   Tampilkan
//                 </button>
//               </div>
//             </div>
//           ) : (
//             <div className="no-qr">
//               <p>Belum ada QR code yang dibuat</p>
//               <small>Isi form untuk membuat QR code baru</small>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default QrCodeSettings;
