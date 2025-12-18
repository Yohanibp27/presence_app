import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../../style/ReportGenerator.css";

const ReportGeneratorControls = ({ onGenerate }) => {
  const token = localStorage.getItem("token");
  const [divisions, setDivisions] = useState([]);

  const [periode, setPeriode] = useState("Januari 2024");
  const [divisi, setDivisi] = useState("Semua Divisi");
  const [jenisLaporan, setJenisLaporan] = useState("Ringkasan");

  useEffect(() => {
    getDivisions();
  }, []);

  const getDivisions = async () => {
    try {
      const res = await axios.get("http://localhost:3000/divisions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setDivisions(res.data.data);
    } catch (e) {
      console.log(e);
    }
  };

  const handleExportPDF = () => {
    alert("Laporan PDF sedang diunduh...");
    console.log("Exporting PDF with filters:", {
      periode,
      divisi,
      jenisLaporan,
    });
  };

  const handleExportExcel = () => {
    alert("Laporan Excel sedang diunduh...");
    console.log("Exporting Excel with filters:", {
      periode,
      divisi,
      jenisLaporan,
    });
  };

  const handlePreview = () => {
    alert("Memuat laporan...");
    console.log("Previewing Report with filters:", {
      periode,
      divisi,
      jenisLaporan,
    });
    onGenerate();
  };

  return (
    <div className="generator-card">
      <h2>Generator Laporan</h2>
      <div className="generator-controls">
        <div className="control-group">
          <label>Periode</label>
          <select value={periode} onChange={(e) => setPeriode(e.target.value)}>
            <option>Januari 2024</option>
            <option>Desember 2023</option>
            {/* ... other periods */}
          </select>
        </div>

        <div className="control-group">
          <label>Divisi</label>
          <select value={divisi} onChange={(e) => setDivisi(e.target.value)}>
            <option>Semua Divisi</option>
            {divisions.map((div) => (
              <option key={div.id} value={div.name}>
                {div.name}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label>Jenis Laporan</label>
          <select
            value={jenisLaporan}
            onChange={(e) => setJenisLaporan(e.target.value)}
          >
            <option>Ringkasan</option>
            <option>Detail Karyawan</option>
            <option>Rekap Presensi</option>
            <option>Rekap Presensi Dinas Luar</option>
            <option>Rekap Tukar Shift</option>
          </select>
        </div>
      </div>

      <div className="generator-actions">
        {/* <button className="btn btn-pdf" onClick={handleExportPDF}>
          <span className="icon">⬇️</span> Export PDF
        </button>
        <button className="btn btn-excel" onClick={handleExportExcel}>
          <span className="icon">⬇️</span> Export Excel
        </button>
        <button className="btn btn-preview" onClick={handlePreview}>
          <span className="icon">👁️</span> Preview Laporan
        </button> */}

        <button className="button is-danger" onClick={handleExportPDF}>
          Export PDF
        </button>
        <button className="button is-success" onClick={handleExportExcel}>
          Export Excel
        </button>
        <button className="button is-info" onClick={handlePreview}>
          Preview Laporan
        </button>
      </div>
    </div>
  );
};

const TemplateCard = ({ icon, title, description, color }) => {
  const navigate = useNavigate();
  const iconStyle = {
    color: color,
    backgroundColor: `${color}1A`,
  };

  const handleUseTemplate = () => {
    if (title === "Analitik Shift Kerja") {
      navigate("/shift-analytic");
    }
  };

  return (
    <div className="template-card">
      <div className="template-header">
        <div className="template-icon" style={iconStyle}>
          {icon}
        </div>
        <div className="template-info">
          <h4 className="template-title">{title}</h4>
          <p className="template-description">{description}</p>
        </div>
      </div>
      <button className="btn-use-template" onClick={handleUseTemplate}>
        Gunakan Template
      </button>
    </div>
  );
};

const ReportHistoryTable = ({ historyData }) => {
  return (
    <div className="history-card">
      <h2>Riwayat Laporan</h2>
      <table className="history-table">
        <thead>
          <tr>
            <th>Nama Laporan</th>
            <th>Periode</th>
            <th>Dibuat</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {historyData.map((report, index) => (
            <tr key={index}>
              <td>
                <span className="history-doc-icon">📄</span> {report.nama}
              </td>
              <td>{report.periode}</td>
              <td>{report.dibuat}</td>
              <td>
                <span
                  className={`status-tag status-${report.status.toLowerCase()}`}
                >
                  {report.status}
                </span>
              </td>
              <td>
                <a href="#" className="action-link">
                  Unduh
                </a>{" "}
                |
                <a href="#" className="action-link">
                  Lihat
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const ReportGeneratorPage = () => {
  const templates = [
    {
      title: "Laporan Bulanan Lengkap",
      description:
        "Ringkasan kehadiran, keterlambatan, dan analitik per divisi",
      icon: "🟦",
      color: "#4169E1",
    },
    {
      title: "Laporan Kinerja Karyawan",
      description: "Detail kehadiran individual dan evaluasi kinerja",
      icon: "🟢",
      color: "#32CD32",
    },
    {
      title: "Analitik Shift Kerja",
      description: "Perbandingan efektivitas antar shift dan rekomendasi",
      icon: "🟠",
      color: "#FF8C00",
    },
    {
      title: "Laporan Keterlambatan",
      description: "Analisis pola keterlambatan dan tren bulanan",
      icon: "🟣",
      color: "#8A2BE2",
    },
    {
      title: "Laporan Lembur",
      description: "Rekap jam lembur dan biaya operasional",
      icon: "🟪",
      color: "#800080",
    },
    {
      title: "Dashboard Eksekutif",
      description: "Ringkasan tingkat tinggi untuk manajemen",
      icon: "🔴",
      color: "#DC143C",
    },
  ];

  const historyData = [
    {
      nama: "Laporan Bulanan Januari 2024",
      periode: "Jan 2024",
      dibuat: "2024-02-01",
      status: "Selesai",
    },
    {
      nama: "Analitik Shift Q4 2023",
      periode: "Q4 2023",
      dibuat: "2024-01-15",
      status: "Selesai",
    },
    {
      nama: "Laporan Kinerja Desember",
      periode: "Des 2023",
      dibuat: "2024-01-05",
      status: "Selesai",
    },
    {
      nama: "Dashboard Eksekutif 2023",
      periode: "2023",
      dibuat: "2024-01-02",
      status: "Selesai",
    },
    {
      nama: "Laporan Keterlambatan November",
      periode: "Nov 2023",
      dibuat: "2023-12-01",
      status: "Selesai",
    },
  ];

  const handleReportGeneration = () => {
    console.log("Laporan baru akan dibuat/ditampilkan.");
  };

  return (
    <div className="report-generator-page">
      <ReportGeneratorControls onGenerate={handleReportGeneration} />

      <div className="section-title">Template Laporan Tersedia</div>
      <div className="templates-grid">
        {templates.map((template, index) => (
          <TemplateCard
            key={index}
            title={template.title}
            description={template.description}
            icon={template.icon}
            color={template.color}
          />
        ))}
      </div>

      <ReportHistoryTable historyData={historyData} />
    </div>
  );
};

export default ReportGeneratorPage;
