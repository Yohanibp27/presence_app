import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

const BarAnalytic = ({ title, data }) => {
  return (
    <div className="chart-card">
      <h3>{title}</h3>

      {!data || data.length === 0 ? (
        <div className="chart-placeholder">
          <p>Chart presensi karyawan akan tampil disini</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="week" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="hadir" />
            <Bar dataKey="terlambat" />
            <Bar dataKey="tidak-hadir" />
            <Bar dataKey="izin-sakit" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default BarAnalytic;

// const BarAnalytic = ({ title, data }) => {
//   return (
//     <div className="chart-card">
//       <h3>{title}</h3>

//       {!data || data.length === 0 ? (
//         <div className="chart-placeholder">
//           <p>Chart presensi karyawan akan tampil disini</p>
//         </div>
//       ) : (
//         <ResponsiveContainer width="100%" height={300}>
//           <BarChart data={data}>
//             <CartesianGrid strokeDasharray="3 3" />
//             <XAxis dataKey="label" />
//             <YAxis />
//             <Tooltip />
//             <Bar dataKey="value" fill="#4CAF50" />
//           </BarChart>
//         </ResponsiveContainer>
//       )}
//     </div>
//   );
// };
