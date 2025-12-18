// GA DIPAKE
import { useEffect, useState } from "react";
import axios from "axios";

function DailyQR() {
  const [qr, setQr] = useState("");

  useEffect(() => {
    const fetchQR = async () => {
      try {
        const res = await axios.get("http://localhost:3000/daily-qr", {
          withCredentials: true,
        });
        setQr(res.data.qrImage);
      } catch (err) {
        console.error("Gagal ambil QR:", err);
      }
    };

    fetchQR();
  }, []);

  const handleOpenQR = () => {
    if (!qr) return;

    const newWindow = window.open("", "_blank");
    newWindow.document.write(`
    <html>
      <head>
        <title>QR Code Presensi</title>
      </head>
      <body style="display:flex;justify-content:center;align-items:center;height:100vh;">
        <img src="${qr}" alt="QR Code Presensi Karyawan"
             style="width:500px;height:500px;" />
      </body>
    </html>
  `);
    newWindow.document.close();
  };

  return (
    <div>
      <h2>QR Code Presensi</h2>
      <button onClick={handleOpenQR}>Tampil QR Code Presensi</button>
    </div>
  );
}

export default DailyQR;
