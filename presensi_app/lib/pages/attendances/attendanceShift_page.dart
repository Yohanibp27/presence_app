// halaman shift presensi (tenaga medis)
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:presensi_app/services/auth_service.dart';
import "../../services/auth_service.dart";
import "../attendances/scheduleDetail_page.dart";

class AttendanceShift {
  final int shiftAssignmentId;
  final int workShiftId;
  final int userId;
  final String shiftName;
  final TimeOfDay startTime;
  final TimeOfDay endTime;
  final DateTime date;
  final String? note;
  bool exchangePending;

  AttendanceShift({
    required this.shiftAssignmentId,
    required this.workShiftId,
    required this.userId,
    required this.shiftName,
    required this.startTime,
    required this.endTime,
    required this.date,
    this.note,
    // this.exchangePending = false,
    required this.exchangePending,
  });
}

class AttendanceShiftPage extends StatefulWidget {
  const AttendanceShiftPage({super.key});

  @override
  State<AttendanceShiftPage> createState() => _AttendanceShiftPageState();
}

class _AttendanceShiftPageState extends State<AttendanceShiftPage> {
  final AuthService authService = AuthService();
  List<AttendanceShift> shifts = [];
  bool isLoading = true;
  DateTime _selectedDate = DateTime.now();
  DateTime _startOfWeek = DateTime.now();

  @override
  void initState() {
    super.initState();
    _startOfWeek = _getStartOfWeek(_selectedDate);
    _loadAttendanceShift();
  }

  DateTime _getStartOfWeek(DateTime date) {
    return date.subtract(Duration(days: date.weekday - 1));
  }

  void _changeWeek(int offset) {
    setState(() {
      _startOfWeek = _startOfWeek.add(Duration(days: offset * 7));
    });
    _loadAttendanceShift();
  }

  Future<void> _loadAttendanceShift() async {
    try {
      await Future.delayed(const Duration(seconds: 1));

      final user = await authService.getProfile();
      if (user == null) {
        throw Exception("PROFILE USER TIDAK DITEMUKAN");
      }
      final employmentType = user['data']?['employmentType'] ?? 'Shift';
      final data = user['data']?['shiftAssignments'] ?? [];

      // if (data.isEmpty) {
      //   print("Tidak ada shift assignments untuk user ini.");
      // }

      List<AttendanceShift> loadedShifts = [];

      if (employmentType == 'Non-Shift') {
        final userId = user['data']?['id'];

        DateTime startOfWeek = _startOfWeek;
        for (int i = 0; i < 7; i++) {
          final date = startOfWeek.add(Duration(days: i));
          final day = date.weekday;

          // Hanya Senin–Jumat (hari kerja)
          if (day >= 1 && day <= 5) {
            loadedShifts.add(AttendanceShift(
                workShiftId: 1,
                shiftAssignmentId: 0,
                userId: userId,
                shiftName: "Non-Shift",
                startTime: const TimeOfDay(hour: 7, minute: 0),
                endTime: const TimeOfDay(hour: 15, minute: 0),
                date: date,
                note: null,
                exchangePending: false));
          }
        }
      } else {
        // === USER SHIFT: ambil data dari backend ===
        if (data.isEmpty) {
          print("Tidak ada shift assignments untuk user ini.");
        }

        loadedShifts = data.map<AttendanceShift>((shift) {
          final workShift = shift['workShift'];
          final dateStr = shift['date'];
          final date = DateTime.parse(dateStr);

          final startParts = (workShift['startTime'] ?? '07:00').split(':');
          final endParts = (workShift['endTime'] ?? '15:00').split(':');

          DateTime startDateTime = DateTime(
            date.year,
            date.month,
            date.day,
            int.parse(startParts[0]),
            int.parse(startParts[1]),
          );

          DateTime endDateTime;
          if (int.parse(endParts[0]) < int.parse(startParts[0])) {
            // shift lintas malam
            endDateTime = DateTime(
              date.year,
              date.month,
              date.day + 1,
              int.parse(endParts[0]),
              int.parse(endParts[1]),
            );
          } else {
            endDateTime = DateTime(
              date.year,
              date.month,
              date.day,
              int.parse(endParts[0]),
              int.parse(endParts[1]),
            );
          }

          final hasPending = shift['exchangeStatus'] == 'Pending' ||
              shift['exchangeStatus'] == 'Requested';

          return AttendanceShift(
            workShiftId: workShift['id'],
            shiftAssignmentId: shift['id'],
            userId: shift['userId'],
            shiftName: workShift['name'] ?? 'Shift',
            startTime: TimeOfDay.fromDateTime(startDateTime),
            endTime: TimeOfDay.fromDateTime(endDateTime),
            date: date,
            note: shift['note'],
            exchangePending: hasPending,
          );
        }).toList();
      }

      setState(() {
        shifts = loadedShifts;
        isLoading = false;
      });

      // Debug shifts untuk minggu ini
      for (var s in shifts) {
        print(
            "Shift: ${s.shiftName} Date: ${s.date} In week: ${_getShiftsForCurrentWeek().contains(s)}");
      }

      print("EmploymentType: $employmentType");
      print("Shifts loaded: ${shifts.length}");

      for (var shift in shifts) {
        print(
          "Detail shift: ${shift.shiftName}, "
          "${shift.startTime.format(context)} - ${shift.endTime.format(context)}"
          "Date: ${shift.date.toLocal().toIso8601String().split('T').first}, "
          "Note: ${shift.note ?? 'Tidak ada'}",
        );
      }
    } catch (e) {
      print("Error:$e");
      setState(() {
        isLoading = false;
      });
    }
  }

  // HITUNG SHIFT UNTUK MINGGU INI
  List<AttendanceShift> _getShiftsForCurrentWeek() {
    final start =
        DateTime(_startOfWeek.year, _startOfWeek.month, _startOfWeek.day);
    final end =
        DateTime(_startOfWeek.year, _startOfWeek.month, _startOfWeek.day)
            .add(Duration(days: 6));

    final weekShifts = shifts.where((s) {
      final shiftDate = DateTime(s.date.year, s.date.month, s.date.day);
      final inRange = !shiftDate.isBefore(start) && !shiftDate.isAfter(end);
      //   print("Shift ${s.shiftName} - ${s.date} inRange: $inRange");
      return inRange;
    }).toList();

    return weekShifts;
  }

  // menampilkan daftar list sesuai tanggal yang dipilih
  // List<AttendanceShift> _getShiftsForCurrentWeek() {
  //   final endOfWeek = _startOfWeek.add(const Duration(days: 6));

  //   final weekShifts = shifts.where((s) {
  //     return s.date
  //             .isAfter(_startOfWeek.subtract(const Duration(seconds: 1))) &&
  //         s.date.isBefore(endOfWeek.add(const Duration(seconds: 1)));
  //   }).toList();

  //   // Jika ingin hanya menampilkan shift untuk hari yang diklik:
  //   if (_selectedDate != null) {
  //     return weekShifts
  //         .where((s) => DateUtils.isSameDay(s.date, _selectedDate))
  //         .toList();
  //   }

  //   return weekShifts;
  // }

  // LINTAS HARI - FINAL
  int _getWorkDaysCount() {
    final shiftsThisWeek = _getShiftsForCurrentWeek();
    final uniqueDays = <String>{};

    for (var s in shiftsThisWeek) {
      uniqueDays.add("${s.date.year}-${s.date.month}-${s.date.day}");
    }

    return uniqueDays.length;
  }

  double _getWeeklyHours() {
    double totalHours = 0;

    for (var s in _getShiftsForCurrentWeek()) {
      DateTime start = DateTime(s.date.year, s.date.month, s.date.day,
          s.startTime.hour, s.startTime.minute);
      DateTime end = DateTime(s.date.year, s.date.month, s.date.day,
          s.endTime.hour, s.endTime.minute);
      // Kalau endTime < startTime → shift melewati tengah malam
      if (end.isBefore(start)) {
        end = end.add(const Duration(days: 1));
      }

      totalHours += end.difference(start).inHours;
    }

    return totalHours;
  }

  int _getDayOffCount() {
    return 7 - _getWorkDaysCount();
  }

  Map<String, Color> shiftColors = {
    'Pagi': Colors.green.shade100,
    'Siang': Colors.orange.shade100,
    'Malam': Colors.blue.shade100,
    'Non-Shift': Colors.blueGrey.shade100,
    // 'Non-Shift': Colors.purple.shade100,
    'Cuti': Colors.red.shade100,
    'Libur': Colors.yellow.shade100,
  };

  Map<String, Color> shiftTextColors = {
    'Pagi': Colors.green.shade700,
    'Siang': Colors.orange.shade700,
    'Malam': Colors.blue.shade700,
    // 'Non-Shift': Colors.purple.shade700,
    'Non-Shift': Colors.blueGrey.shade700,
    'Cuti': Colors.red.shade700,
    'Libur': Colors.yellow.shade700,
  };

  // helper untuk format 24-jam
  String formatTime24(TimeOfDay time) {
    final hour = time.hour.toString().padLeft(2, '0');
    final minute = time.minute.toString().padLeft(2, '0');
    return '$hour:$minute';
  }

  Widget _buildSummaryCard(
      IconData icon, String title, String value, Color iconColor) {
    return Expanded(
      child: Card(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        elevation: 2,
        child: Padding(
          // padding: const EdgeInsets.all(16.0),
          padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 12),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: iconColor.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(12),
                  //  shape: BoxShape.circle,
                ),
                child: Icon(icon, color: iconColor, size: 22),
              ),
              const SizedBox(height: 8),
              Text(
                value,
                style: const TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                  color: Colors.black87,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                title,
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 12,
                  color: Colors.grey.shade600,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // Widget Kustom untuk Header Kalender Mingguan
  Widget _buildWeeklyHeader() {
    final start = _startOfWeek;
    final end = start.add(const Duration(days: 6));

    final dateRange =
        "${DateFormat('d MMM', 'id_ID').format(start)} - ${DateFormat('d MMM yyyy', 'id_ID').format(end)}";

    return Card(
      elevation: 4,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 18, horizontal: 12),
        child: Column(
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                // Panah kiri
                InkWell(
                  onTap: () => _changeWeek(-1),
                  borderRadius: BorderRadius.circular(12),
                  child: Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: Colors.grey.shade200,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: const Icon(Icons.chevron_left, size: 22),
                  ),
                ),
                // Range Tanggal Tengah
                Text(
                  dateRange,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                // InkWell(
                //   onTap: () =>
                //       _selectDate(context), // fungsi untuk membuka DatePicker
                //   child: Text(
                //     dateRange,
                //     style: const TextStyle(
                //       fontSize: 18,
                //       fontWeight: FontWeight.bold,
                //     ),
                //   ),
                // ),
                // Panah kanan
                InkWell(
                  onTap: () => _changeWeek(1),
                  borderRadius: BorderRadius.circular(12),
                  child: Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: Colors.grey.shade200,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: const Icon(Icons.chevron_right, size: 22),
                  ),
                )
              ],
            ),
            const SizedBox(height: 20),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: List.generate(7, (index) {
                final date = start.add(Duration(days: index));
                final dayName = DateFormat('E', 'id_ID').format(date);
                final isToday = DateUtils.isSameDay(date, DateTime.now());

                return Column(
                  children: [
                    Text(dayName.substring(0, 3),
                        style: TextStyle(
                          fontSize: 13,
                          color: isToday ? Colors.black : Colors.grey,
                          fontWeight:
                              isToday ? FontWeight.bold : FontWeight.normal,
                        )),
                    const SizedBox(height: 6),
                    Container(
                      width: 34,
                      height: 34,
                      decoration: BoxDecoration(
                        color: isToday
                            ? const Color(0xFF6B7FF5)
                            : Colors.grey.shade100,
                        borderRadius: BorderRadius.circular(10),
                        boxShadow: isToday
                            ? [
                                BoxShadow(
                                  color: Colors.blue.shade100,
                                  blurRadius: 6,
                                  spreadRadius: 1,
                                )
                              ]
                            : null,
                      ),
                      alignment: Alignment.center,
                      child: Text("${date.day}",
                          style: TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.bold,
                            color: isToday ? Colors.white : Colors.black87,
                          )),
                    ),
                  ],
                );
              }),
            ),

            // BISA KLIK TANGGAL LAIN
            // Row(
            //   mainAxisAlignment: MainAxisAlignment.spaceAround,
            //   children: List.generate(7, (index) {
            //     final date = start.add(Duration(days: index));
            //     final dayName = DateFormat('E', 'id_ID').format(date);
            //     final isSelected = DateUtils.isSameDay(date, _selectedDate);
            //     final isToday = DateUtils.isSameDay(date, DateTime.now());

            //     return GestureDetector(
            //       onTap: () {
            //         setState(() {
            //           _selectedDate = date;
            //         });
            //       },
            //       child: Column(
            //         children: [
            //           Text(
            //             dayName.substring(0, 3),
            //             style: TextStyle(
            //               fontSize: 13,
            //               color: isToday
            //                   ? Colors.blue
            //                   : (isSelected ? Colors.black : Colors.grey),
            //               fontWeight: (isToday || isSelected)
            //                   ? FontWeight.bold
            //                   : FontWeight.normal,
            //             ),
            //           ),
            //           const SizedBox(height: 6),
            //           Container(
            //             width: 34,
            //             height: 34,
            //             decoration: BoxDecoration(
            //               color: isToday
            //                   ? const Color(0xFF6B7FF5)
            //                   : (isSelected
            //                       ? Colors.blue.shade100
            //                       : Colors.grey.shade100),
            //               borderRadius: BorderRadius.circular(10),
            //               boxShadow: isToday
            //                   ? [
            //                       BoxShadow(
            //                         color: Colors.blue.shade100,
            //                         blurRadius: 6,
            //                         spreadRadius: 1,
            //                       )
            //                     ]
            //                   : null,
            //             ),
            //             alignment: Alignment.center,
            //             child: Text(
            //               "${date.day}",
            //               style: TextStyle(
            //                 fontSize: 14,
            //                 fontWeight: FontWeight.bold,
            //                 color: isToday
            //                     ? Colors.white
            //                     : (isSelected
            //                         ? Colors.blue.shade800
            //                         : Colors.black87),
            //               ),
            //             ),
            //           ),
            //         ],
            //       ),
            //     );
            //   }),
            // )
          ],
        ),
      ),
    );
  }

  // Widget Kustom untuk Kartu Detail Shift
  Widget _buildShiftCard(AttendanceShift shift) {
    final shiftLabel = shift.shiftName;
    final bgColor = shiftColors[shiftLabel] ?? Colors.grey.shade200;
    final textColor = shiftTextColors[shiftLabel] ?? Colors.black87;

    // Format tanggal dan hari (contoh: Senin, 15 Januari)
    final dateString = DateFormat('EEEE, d MMMM', 'id_ID').format(shift.date);
    final dayNumber = DateFormat('d').format(shift.date);
    final dayShort =
        DateFormat('E', 'id_ID').format(shift.date).substring(0, 3);

    // Teks Catatan
    final hasNote = shift.note != null && shift.note!.isNotEmpty;
    final noteText = hasNote ? shift.note! : 'Tidak ada catatan';

    return GestureDetector(
        onTap: () async {
          // Navigasi ke halaman detail sambil bawa data shift
          final result = await Navigator.push(
            context,
            MaterialPageRoute(
              builder: (context) => ScheduleDetailPage(
                shift: shift, // KIRIM DATA SHIFT YANG DIPILIH
              ),
            ),
          );
          // Jika pengajuan berhasil, reload shifts untuk update status exchangePending dari backend
          if (result == true) {
            await _loadAttendanceShift();
          }
        },
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
          child: Card(
            shape:
                RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            elevation: 2,
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    // crossAxisAlignment: CrossAxisAlignment.start,
                    crossAxisAlignment: CrossAxisAlignment.center,
                    children: [
                      // Hari dan Tanggal di sisi kiri (Sen 15)
                      Container(
                        width: 50,
                        height: 50,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: const Color(0xFFE0E5FF),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Text(
                              dayShort,
                              style: const TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w600,
                                color: Color(0xFF6B7FF5),
                              ),
                            ),
                            Text(
                              dayNumber,
                              style: const TextStyle(
                                fontSize: 18,
                                fontWeight: FontWeight.bold,
                                color: Color(0xFF6B7FF5),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 16),
                      // Detail Shift
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  dateString, // Contoh: Senin, 15 Januari
                                  style: const TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                // Label Pagi
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                      horizontal: 8, vertical: 4),
                                  decoration: BoxDecoration(
                                    color: bgColor,
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  child: Text(
                                    shiftLabel,
                                    style: TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.bold,
                                      color: textColor,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            // const SizedBox(height: 4),
                            // Text(
                            //   shift.shiftName, // Contoh: Kantor Pusat
                            //   style: const TextStyle(
                            //     fontSize: 14,
                            //     color: Colors.grey,
                            //     fontWeight: FontWeight.w500,
                            //   ),
                            // ),
                            const SizedBox(height: 8),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    const Text(
                                      'Mulai',
                                      style: TextStyle(
                                        fontSize: 12,
                                        color: Colors.grey,
                                      ),
                                    ),
                                    Text(
                                      // shift.startTime
                                      //     .format(context), // Contoh: 08:00
                                      formatTime24(shift.startTime),
                                      style: const TextStyle(
                                        fontSize: 16,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ],
                                ),
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.end,
                                  children: [
                                    const Text(
                                      'Selesai',
                                      style: TextStyle(
                                        fontSize: 12,
                                        color: Colors.grey,
                                      ),
                                    ),
                                    Text(
                                      // shift.endTime
                                      //     .format(context), // Contoh: 17:00
                                      formatTime24(shift.endTime),
                                      style: const TextStyle(
                                        fontSize: 16,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  // Card Catatan/Meeting
                  if (hasNote) ...[
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.yellow.shade100,
                        borderRadius: BorderRadius.circular(8),
                        border: Border(
                            left: BorderSide(
                                color: Colors.amber.shade700, width: 4)),
                      ),
                      child: Row(
                        children: [
                          Icon(Icons.info_outline,
                              color: Colors.amber.shade700, size: 20),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              noteText,
                              style: TextStyle(
                                fontSize: 14,
                                color: Colors.amber.shade900,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ));
  }

  // Widget untuk menampilkan hari libur
  Widget _buildDayOffCard(DateTime date) {
    final dayNumber = DateFormat('d').format(date);
    final dayShort = DateFormat('E', 'id_ID').format(date).substring(0, 3);

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
      child: Card(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        elevation: 2,
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Hari dan Tanggal di sisi kiri (Sen 15)
              Container(
                width: 50,
                height: 50,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  // color: Colors.red.shade100,
                  color: const Color(0xFFE0E5FF),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      dayShort,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        // color: Colors.blue.shade700,
                        color: Color(0xFF6B7FF5),
                      ),
                    ),
                    Text(
                      dayNumber,
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                        // color: Colors.blue.shade700,
                        color: Color(0xFF6B7FF5),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 16),
              // Detail Hari Libur
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      DateFormat('EEEE, d MMMM', 'id_ID').format(date),
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 12, vertical: 8),
                      decoration: BoxDecoration(
                        // color: Colors.red.shade50,
                        color: Colors.yellow.shade200,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: const Text(
                        "HARI LIBUR",
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.bold,
                          // color: Colors.red,
                          color: Colors.black,
                        ),
                      ),
                    ),
                    // const SizedBox(height: 4),
                    // const Text(
                    //   "Hari Libur",
                    //   style: TextStyle(
                    //     fontSize: 12,
                    //     color: Colors.grey,
                    //   ),
                    // ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    Intl.defaultLocale = 'id_ID';

    final weekDates =
        List.generate(7, (i) => _startOfWeek.add(Duration(days: i)));
    final weekCards = <Widget>[];

    for (var date in weekDates) {
      // Cek apakah ada shift di tanggal ini
      final shiftForDate = _getShiftsForCurrentWeek().where((s) =>
          s.date.year == date.year &&
          s.date.month == date.month &&
          s.date.day == date.day);

      if (shiftForDate.isNotEmpty) {
        // Tambahkan semua shift di tanggal ini
        for (var shift in shiftForDate) {
          weekCards.add(_buildShiftCard(shift));
        }
      } else {
        // Hari libur
        weekCards.add(_buildDayOffCard(date));
      }
    }

    return Scaffold(
      body: isLoading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Header Kalender Mingguan
                  _buildWeeklyHeader(),
                  const SizedBox(height: 5),
                  // Kartu Ringkasan
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16.0),
                    child: Row(
                      children: [
                        // Card 1: Hari Kerja
                        _buildSummaryCard(
                          Icons.calendar_today,
                          'Hari Kerja',
                          _getWorkDaysCount().toString(),
                          const Color(0xFF6B7FF5),
                        ),
                        const SizedBox(width: 8),
                        // Card 2: Jam Kerja
                        _buildSummaryCard(
                          Icons.access_time_filled,
                          'Jam Kerja',
                          _getWeeklyHours().toStringAsFixed(0),
                          const Color(0xFF4CAF50),
                        ),
                        const SizedBox(width: 8),
                        // Card 3: Hari Libur
                        _buildSummaryCard(
                          Icons.calendar_month,
                          'Hari Libur',
                          _getDayOffCount().toString(),
                          const Color(0xFFF44336),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 5),
                  // Daftar Detail Shift
                  // if (shifts.isEmpty)
                  //   const Center(
                  //     child: Padding(
                  //       padding: EdgeInsets.all(20.0),
                  //       child: Text(
                  //           'Tidak ada shift yang tersedia untuk ditampilkan.'),
                  //     ),
                  //   )
                  // else
                  //   ...shifts.map((shift) => _buildShiftCard(shift)).toList(),

                  // // Tambahkan hari libur
                  // for (var i = 0; i < 7; i++)
                  //   if (!_getShiftsForCurrentWeek().any((s) =>
                  //       s.date.year ==
                  //           _startOfWeek.add(Duration(days: i)).year &&
                  //       s.date.month ==
                  //           _startOfWeek.add(Duration(days: i)).month &&
                  //       s.date.day == _startOfWeek.add(Duration(days: i)).day))
                  //     _buildDayOffCard(_startOfWeek.add(Duration(days: i))),

                  // Daftar card mingguan (shift + libur)
                  ...weekCards,
                ],
              ),
            ),
    );
  }
}
