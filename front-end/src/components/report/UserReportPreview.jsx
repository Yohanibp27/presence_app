import React, { useEffect, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import axios from "axios";

const UserReportPreview = ({ onBack }) => {
  const [users, setUsers] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    axios
      .get("http://localhost:3000/users", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setUsers(res.data.data))
      .catch((err) => console.error(err));
  }, []);

  const exportPDF = () => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });
    const headers = [
      "No",
      "NIP",
      "Nama Lengkap",
      "Email",
      "Departemen",
      "Divisi",
      "Posisi",
      "Profesi",
      //   "Jam Kerja",
      "Status",
      //   "Role",
    ];

    const rows = users.map((u, idx) => [
      idx + 1,
      u.nip,
      [u.firstName, u.middleName].filter(Boolean).join(" "),
      u.email,
      u.position?.division?.department?.name || "-",
      u.position?.division?.name || "-",
      u.position?.name || "-",
      u.profession?.name || "-",
      //   u.workShift?.name || "-",
      u.status,
      //   u.role?.name || "-",
    ]);

    autoTable(doc, {
      head: [headers],
      body: rows,
      startY: 25,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [41, 128, 185] },
    });

    const printDate = new Date().toLocaleString("id-ID");
    doc.text(`Tanggal Cetak: ${printDate}`, 14, 15);
    doc.save("Data Karyawan RSBI.pdf");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ textAlign: "center", marginBottom: "10px" }}>
        Laporan Data Karyawan
      </h2>
      <p style={{ textAlign: "right", marginBottom: "10px" }}>
        Tanggal Cetak: {new Date().toLocaleString("id-ID")}
      </p>
      <div
        style={{ overflowX: "auto", border: "1px solid #ccc", padding: "10px" }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ backgroundColor: "#2980b9", color: "#fff" }}>
              {[
                "No",
                "NIP",
                "Nama Lengkap",
                "Email",
                "Departemen",
                "Divisi",
                "Posisi",
                "Profesi",
                // "Jam Kerja",
                "Status",
                // "Role",
              ].map((h) => (
                <th
                  key={h}
                  style={{ border: "1px solid #000", padding: "5px" }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u, idx) => (
              <tr key={u.id}>
                <td style={{ border: "1px solid #000", padding: "5px" }}>
                  {idx + 1}
                </td>
                <td style={{ border: "1px solid #000", padding: "5px" }}>
                  {u.nip}
                </td>
                <td style={{ border: "1px solid #000", padding: "5px" }}>
                  {[u.firstName, u.middleName].filter(Boolean).join(" ")}
                </td>
                <td style={{ border: "1px solid #000", padding: "5px" }}>
                  {u.email}
                </td>
                <td style={{ border: "1px solid #000", padding: "5px" }}>
                  {u.position?.division?.department?.name || "-"}
                </td>
                <td style={{ border: "1px solid #000", padding: "5px" }}>
                  {u.position?.division?.name || "-"}
                </td>
                <td style={{ border: "1px solid #000", padding: "5px" }}>
                  {u.position?.name || "-"}
                </td>
                <td style={{ border: "1px solid #000", padding: "5px" }}>
                  {u.profession?.name || "-"}
                </td>
                {/* <td style={{ border: "1px solid #000", padding: "5px" }}>
                  {u.workShift?.name || "-"}
                </td> */}
                <td style={{ border: "1px solid #000", padding: "5px" }}>
                  {u.status}
                </td>
                {/* <td style={{ border: "1px solid #000", padding: "5px" }}>
                  {u.role?.name || "-"}
                </td> */}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: "20px" }}>
        <button onClick={onBack} style={{ marginRight: "10px" }}>
          Kembali
        </button>
        <button onClick={exportPDF}>Download PDF</button>
      </div>
    </div>
  );
};

export default UserReportPreview;
