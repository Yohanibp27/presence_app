// MENAMPILKAN SALAH 1 RIWAYAT PRESENSI
import 'package:flutter/material.dart';

class AttendanceDetail {
  final String dateString;
  final String locationName;
  final String status;
  final String checkInTime;
  final String checkOutTime;
  final String totalDuration;
  final String workSchedule;
  final String checkInLocationDetail;
  final String checkOutLocationDetail;
  final String notes;

  AttendanceDetail({
    required this.dateString,
    required this.locationName,
    required this.status,
    required this.checkInTime,
    required this.checkOutTime,
    required this.totalDuration,
    required this.workSchedule,
    required this.checkInLocationDetail,
    required this.checkOutLocationDetail,
    required this.notes,
  });
}

// // Data Dummy untuk Demonstrasi
// final dummyDetail = AttendanceDetail(
//   dateString: "Senin, 15 Januari 2024",
//   locationName: "Kantor Pusat",
//   status: "Hadir",
//   checkInTime: "08:15",
//   checkOutTime: "17:30",
//   totalDuration: "9j 15m",
//   workSchedule: "08:00 - 17:00",
//   checkInLocationDetail: "Jl. Sudirman No. 123, Jakarta Pusat",
//   checkOutLocationDetail: "Jl. Sudirman No. 123, Jakarta Pusat",
//   notes: "Presensi normal, tidak ada kendala",
// );

class AttendanceDetailPage extends StatelessWidget {
  final AttendanceDetail detail;

  const AttendanceDetailPage({super.key, required this.detail});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.grey.shade50,
      appBar: AppBar(
        title: const Text('Detail Presensi'),
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 0.5,
        centerTitle: true,
        actions: [
          IconButton(
            icon: const Icon(Icons.share_outlined, color: Colors.black),
            onPressed: () {
              // TODO: Aksi share
            },
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            // 1. Ringkasan Waktu dan Status
            _buildSummaryCard(context, detail),
            const SizedBox(height: 16),

            // 2. Jam Kerja
            _buildWorkScheduleCard(detail),
            const SizedBox(height: 16),

            // 3. Lokasi Check In
            _buildLocationCard(
              context,
              title: "Lokasi Check In",
              time: detail.checkInTime,
              location: detail.checkInLocationDetail,
              icon: Icons.refresh, // Icon Check In: Refresh/Putar
              iconColor: Colors.green,
            ),
            const SizedBox(height: 16),

            // 4. Lokasi Check Out
            _buildLocationCard(
              context,
              title: "Lokasi Check Out",
              time: detail.checkOutTime,
              location: detail.checkOutLocationDetail,
              icon: Icons.undo, // Icon Check Out: Undo/Kembali
              iconColor: Colors.red,
            ),
            const SizedBox(height: 16),

            // 5. Catatan
            _buildNotesCard(detail),
            const SizedBox(height: 16),

            // 6. Ringkasan Status & Durasi (Opsional, jika ingin ditampilkan di bagian bawah)
            // _buildBottomSummarySection(detail),
          ],
        ),
      ),
    );
  }

  // --- Widget 1: Ringkasan Waktu dan Status di bagian atas ---
  Widget _buildSummaryCard(BuildContext context, AttendanceDetail detail) {
    Color statusColor = detail.status == 'Hadir' ? Colors.green : Colors.orange;

    return Card(
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      child: Padding(
        padding: const EdgeInsets.all(18.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        detail.dateString,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Text(
                        detail.locationName,
                        style: TextStyle(
                          fontSize: 14,
                          color: Colors.grey.shade600,
                        ),
                      ),
                    ],
                  ),
                ),
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: statusColor.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(5),
                  ),
                  child: Text(
                    detail.status,
                    style: TextStyle(
                      color: statusColor,
                      fontWeight: FontWeight.bold,
                      fontSize: 12,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 20),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                _buildTimeDetail("Check In", detail.checkInTime),
                _buildTimeDetail("Check Out", detail.checkOutTime),
                _buildTimeDetail("Total Durasi", detail.totalDuration,
                    isDuration: true),
              ],
            ),
          ],
        ),
      ),
    );
  }

  // Helper untuk detail Check In/Out/Durasi
  Widget _buildTimeDetail(String label, String value,
      {bool isDuration = false}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: TextStyle(fontSize: 13, color: Colors.grey.shade600),
        ),
        const SizedBox(height: 4),
        Text(
          value,
          style: TextStyle(
            fontSize: 16,
            fontWeight: isDuration ? FontWeight.bold : FontWeight.w600,
            color: isDuration ? Colors.blueAccent : Colors.black,
          ),
        ),
      ],
    );
  }

  // --- Widget 2: Jam Kerja ---
  Widget _buildWorkScheduleCard(AttendanceDetail detail) {
    return Card(
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      child: ListTile(
        leading:
            Icon(Icons.access_time_filled, color: Colors.blueAccent.shade400),
        title: const Text("Jam Kerja",
            style: TextStyle(fontWeight: FontWeight.w600)),
        trailing: Text(detail.workSchedule,
            style: TextStyle(color: Colors.grey.shade600)),
      ),
    );
  }

  // --- Widget 3 & 4: Lokasi Check In/Out ---
  Widget _buildLocationCard(
    BuildContext context, {
    required String title,
    required String time,
    required String location,
    required IconData icon,
    required Color iconColor,
  }) {
    return Card(
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                      fontSize: 16, fontWeight: FontWeight.w600),
                ),
                CircleAvatar(
                  radius: 12,
                  backgroundColor: iconColor.withOpacity(0.1),
                  child: Icon(icon, size: 14, color: iconColor),
                ),
              ],
            ),
            const SizedBox(height: 8),

            // Simulasi API Key Invalid (sesuai screenshot)
            Container(
              padding: const EdgeInsets.all(8),
              margin: const EdgeInsets.only(bottom: 10),
              decoration: BoxDecoration(
                color: Colors.red.shade50,
                borderRadius: BorderRadius.circular(5),
              ),
              child: Text(
                "Google Maps Platform rejected your request. The provided API key is invalid.",
                style: TextStyle(color: Colors.red.shade700),
              ),
            ),
            // Detail Lokasi
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Padding(
                  padding: EdgeInsets.only(top: 2.0),
                  child: Icon(Icons.location_on, size: 18, color: Colors.blue),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(location,
                          style: TextStyle(color: Colors.grey.shade800)),
                      Text("Waktu: $time",
                          style: TextStyle(color: Colors.grey.shade600)),
                    ],
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  // --- Widget 5: Catatan ---
  Widget _buildNotesCard(AttendanceDetail detail) {
    return Card(
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      child: ListTile(
        leading: Icon(Icons.notes, color: Colors.blueAccent.shade400),
        title: const Text("Catatan",
            style: TextStyle(fontWeight: FontWeight.w600)),
        subtitle: Padding(
          padding: const EdgeInsets.only(top: 4.0),
          child: Text(detail.notes),
        ),
        isThreeLine: true,
      ),
    );
  }

  // --- Widget 6: Ringkasan Status & Durasi (Jika diperlukan di bagian bawah) ---
  Widget _buildBottomSummarySection(AttendanceDetail detail) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          "Ringkasan",
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: _buildSummaryItem("Status", detail.status,
                  Icons.check_circle_outline, Colors.blue),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: _buildSummaryItem("Durasi Kerja", detail.totalDuration,
                  Icons.timer_outlined, Colors.green),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildSummaryItem(
      String label, String value, IconData icon, Color color) {
    return Card(
      elevation: 1,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: color, size: 28),
            const SizedBox(height: 8),
            Text(value,
                style:
                    const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            Text(label, style: TextStyle(color: Colors.grey.shade600)),
          ],
        ),
      ),
    );
  }
}
