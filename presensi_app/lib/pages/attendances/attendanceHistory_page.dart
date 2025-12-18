// RIWAYAT PRESENSI
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../services/auth_service.dart';

class AttendanceRecord {
  final DateTime date;
  // final String location;
  final String status;
  final String checkIn;
  final String checkOut;
  final String duration;
  final bool isChecked;
  final String? notes;

  AttendanceRecord({
    required this.date,
    // required this.location,
    required this.status,
    required this.checkIn,
    required this.checkOut,
    required this.duration,
    required this.isChecked,
    this.notes,
  });
}

class AttendanceHistoryPage extends StatefulWidget {
  const AttendanceHistoryPage({super.key});

  @override
  State<AttendanceHistoryPage> createState() => _AttendanceHistoryPageState();
}

class _AttendanceHistoryPageState extends State<AttendanceHistoryPage> {
  final AuthService authService = AuthService();
  List<AttendanceRecord> attendanceHistory = [];
  List<AttendanceRecord> filteredHistory = [];
  List<String> availableMonths = [];
  List<String> availableStatuses = [];

  String? selectedMonth;
  String? selectedStatus;
  bool isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadAttendanceHistory();
  }

  // HITUNG REKAP KEHADIRAN USER
  int get totalPresent =>
      attendanceHistory.where((e) => e.status.toLowerCase() == 'hadir').length;
  int get totalAbsent => attendanceHistory
      .where((e) => e.status.toLowerCase() == 'tidak hadir')
      .length;
  int get totalLate => attendanceHistory
      .where((e) => e.status.toLowerCase() == 'terlambat')
      .length;
  int get totalSickOrPermission => attendanceHistory
      .where((e) =>
          e.status.toLowerCase() == 'izin' || e.status.toLowerCase() == 'sakit')
      .length;

  Future<void> _loadAttendanceHistory() async {
    try {
      final storedProfile = await authService.getProfile();
      final nip = storedProfile?['data']?['nip'] ?? '';

      if (nip.isEmpty) {
        setState(() => isLoading = false);
        return;
      }

      final response = await authService.getMyAttendances(nip);
      if (response == null || response.isEmpty) {
        setState(() => isLoading = false);
        return;
      }

      final List<AttendanceRecord> records =
          response.map<AttendanceRecord>((item) {
        final parsedDate =
            DateTime.tryParse(item['date'] ?? '') ?? DateTime.now();

        String duration = '-';
        if (item['checkIn'] != null && item['checkOut'] != null) {
          try {
            final inTime = DateTime.parse('${item['date']}T${item['checkIn']}');
            final outTime =
                DateTime.parse('${item['date']}T${item['checkOut']}');
            final diff = outTime.difference(inTime);
            duration = '${diff.inHours}j ${diff.inMinutes.remainder(60)}m';
          } catch (_) {}
        }

        return AttendanceRecord(
          date: parsedDate,
          // location: item['location'] ?? '-',
          status: item['attendanceStatus'] ?? 'Tidak Diketahui',
          checkIn: item['checkIn'] != null
              ? item['checkIn'].toString().substring(0, 5)
              : '--:--',
          checkOut: item['checkOut'] != null
              ? item['checkOut'].toString().substring(0, 5)
              : '--:--',
          duration: duration,
          isChecked: (item['attendanceStatus']?.toLowerCase() == 'hadir'),
          notes: item['notes'],
        );
      }).toList()
            ..sort((a, b) => b.date.compareTo(a.date));

      // Ambil bulan dan status unik dari data
      final uniqueMonths = records
          .map((r) {
            return DateFormat('MMMM yyyy', 'id_ID').format(r.date);
          })
          .toSet()
          .toList();

      final uniqueStatuses = records.map((r) => r.status).toSet().toList();

      // Set default bulan saat ini
      final currentMonth =
          DateFormat('MMMM yyyy', 'id_ID').format(DateTime.now());

      setState(() {
        attendanceHistory = records;
        availableMonths = uniqueMonths;
        availableStatuses = ['Semua', ...uniqueStatuses];
        // Kalau ada data, pakai bulan sekarang (jika tersedia)
        // Kalau tidak ada data, biarkan null supaya DropdownButton tidak error
        selectedMonth =
            availableMonths.contains(currentMonth) ? currentMonth : null;
        selectedStatus = 'Semua';
        filteredHistory = _applyFilters();
        isLoading = false;
      });
    } catch (e) {
      print("Error: $e");
      setState(() => isLoading = false);
    }
  }

  List<AttendanceRecord> _applyFilters() {
    return attendanceHistory.where((record) {
      final month = DateFormat('MMMM yyyy', 'id_ID').format(record.date);
      final matchesMonth = selectedMonth == null ||
          record.date.month ==
              DateFormat('MMMM', 'id_ID')
                  .parse(selectedMonth!.split(' ')[0])
                  .month;
      final matchesStatus =
          selectedStatus == 'Semua' || record.status == selectedStatus;
      return (selectedMonth == null || month == selectedMonth) && matchesStatus;
    }).toList();
  }

  void _onFilterChanged() {
    setState(() {
      filteredHistory = _applyFilters();
    });
  }

  Color _getStatusColor(String status) {
    switch (status.toLowerCase()) {
      case 'hadir':
        return Colors.green;
      case 'terlambat':
        return Colors.orange;
      case 'tidak hadir':
        return Colors.red;
      case 'izin':
      case 'sakit':
        return Colors.blue;
      default:
        return Colors.grey;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      // appBar: AppBar(title: const Text("Riwayat")),
      body: isLoading
          ? const Center(child: CircularProgressIndicator())
          : ListView(
              padding: const EdgeInsets.all(16.0),
              children: [
                _buildFilters(),
                const SizedBox(height: 16),
                _buildStatusCards(),
                const SizedBox(height: 20),
                Text(
                  "Riwayat Harian",
                  style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: Colors.grey.shade700),
                ),
                const SizedBox(height: 10),

                // === DAFTAR PRESENSI ===
                // if (attendanceHistory.isEmpty)
                if (filteredHistory.isEmpty)
                  const Center(
                      child: Padding(
                    padding: EdgeInsets.only(top: 50),
                    child: Text("Belum ada data presensi.",
                        style: TextStyle(color: Colors.grey, fontSize: 16)),
                  ))
                else
                  // ...attendanceHistory
                  //     .map((record) => _buildAttendanceItem(record))
                  //     .toList(),
                  ...filteredHistory
                      .map((record) => _buildAttendanceItem(record))
                      .toList(),
              ],
            ),
    );
  }

  // ====================== FILTER ======================
  Widget _buildFilters() {
    return Row(
      children: [
        Expanded(
          child: _buildDropdown(
              value: selectedMonth,
              items: availableMonths,
              label: 'Bulan',
              onChanged: (val) {
                setState(() => selectedMonth = val);
                _onFilterChanged();
              }),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _buildDropdown(
              value: selectedStatus,
              items: availableStatuses,
              label: 'Status',
              onChanged: (val) {
                setState(() => selectedStatus = val);
                _onFilterChanged();
              }),
        ),
      ],
    );
  }

  Widget _buildDropdown({
    // required String value,
    required String? value,
    required List<String> items,
    required String label,
    required void Function(String?) onChanged,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        DropdownButtonHideUnderline(
          child: DropdownButton<String>(
            isExpanded: true,
            hint: Text(label),
            value: value,
            items: items.map((String item) {
              return DropdownMenuItem(value: item, child: Text(item));
            }).toList(),
            onChanged: onChanged,
          ),
        ),
      ],
    );
  }

  // Status Card
  Widget _buildStatusCards() {
    return GridView.count(
      crossAxisCount: 4,
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      mainAxisSpacing: 10,
      crossAxisSpacing: 10,
      childAspectRatio: 0.85,
      children: [
        _statusCard('${filteredHistory.length}', 'Total', Colors.blueGrey),
        _statusCard(
            '${filteredHistory.where((r) => r.status == 'Hadir').length}',
            'Hadir',
            Colors.green),
        _statusCard(
            '${filteredHistory.where((r) => r.status == 'Terlambat').length}',
            'Terlambat',
            Colors.orange),
        _statusCard(
            '${filteredHistory.where((r) => r.status == 'Tidak Hadir').length}',
            'Tidak Hadir',
            Colors.red),
      ],
    );
  }

  Widget _statusCard(String count, String label, Color color) {
    return Card(
      elevation: 1,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      margin: EdgeInsets.zero,
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(
              count,
              style: TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.bold,
                color: color,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              label,
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 12, color: Colors.grey[600]),
            ),
          ],
        ),
      ),
    );
  }

  // ====================== ITEM PRESENSI ======================
  Widget _buildAttendanceItem(AttendanceRecord record) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12.0),
      child: Card(
        elevation: 0.5,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(10),
          side: BorderSide(color: Colors.grey.shade200),
        ),
        margin: EdgeInsets.zero,
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  Icon(
                    record.isChecked ? Icons.check_circle : Icons.warning,
                    color: record.isChecked ? Colors.green : Colors.red,
                    size: 18,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          DateFormat('EEEE, dd MMMM', 'id_ID')
                              .format(record.date),
                          style: const TextStyle(
                              fontWeight: FontWeight.bold, fontSize: 16),
                        ),
                        // Text(record.location,
                        //     style: TextStyle(
                        //         fontSize: 13, color: Colors.grey[600])),
                      ],
                    ),
                  ),
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: _getStatusColor(record.status).withOpacity(0.1),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text(
                      record.status,
                      style: TextStyle(
                        color: _getStatusColor(record.status),
                        fontWeight: FontWeight.bold,
                        fontSize: 12,
                      ),
                    ),
                  ),
                ],
              ),
              const Divider(height: 25, color: Color(0xFFEEEEEE)),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  _detailColumn('Mulai', record.checkIn),
                  _detailColumn('Selesai', record.checkOut),
                  _detailColumn('Durasi', record.duration, isDuration: true),
                ],
              ),
              if (record.notes != null && record.notes!.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.only(top: 8.0),
                  child: Text("Catatan: ${record.notes!}",
                      style:
                          const TextStyle(fontSize: 13, color: Colors.black54)),
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _detailColumn(String label, String value, {bool isDuration = false}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: TextStyle(fontSize: 13, color: Colors.grey[600])),
        const SizedBox(height: 4),
        Text(
          value,
          style: TextStyle(
            fontSize: 16,
            fontWeight: isDuration ? FontWeight.bold : FontWeight.w600,
            color: isDuration ? Colors.blueAccent : Colors.black87,
          ),
        ),
      ],
    );
  }
}
