import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:intl/date_symbol_data_local.dart';
import '../services/auth_service.dart';
import 'auth/login_page.dart';
import '../utils/qr_scanner_page.dart';
import '../utils/mainNavigation_page.dart';
import 'package:collection/collection.dart';

class AttendanceRecord {
  final DateTime date;
  final String checkIn;
  final String checkOut;
  final String status;
  final String? checkInLocation;
  final String? checkOutLocation;
  final String? notes;

  AttendanceRecord({
    required this.date,
    required this.checkIn,
    required this.checkOut,
    required this.status,
    this.checkInLocation,
    this.checkOutLocation,
    this.notes,
  });
}

class DashboardPage extends StatefulWidget {
  const DashboardPage({super.key});

  @override
  State<DashboardPage> createState() => _DashboardPageState();
}

class _DashboardPageState extends State<DashboardPage> {
  final AuthService authService = AuthService();

  List<AttendanceRecord> attendanceHistory = [];
  List<Map<String, dynamic>> workSchedules = [];
  List<Map<String, dynamic>>? workShiftData;
  List<Map<String, dynamic>>? shiftAssignmentsData;
  Map<String, dynamic>? workShift;

  String userName = "Pengguna";
  String userEmail = "-";
  bool isLoading = true;

  String? checkInTime;
  String? checkOutTime;
  String? userStatus;
  bool hasCheckedIn = false;
  bool hasCheckedOut = false;
  bool isAfterShift = false;
  String? employmentType;

  // HANDLE BUTTON PRESENSI
  // BELUM BISA CHECK IN JAM 6 - 7 PAGI
  // BELUM BISA CHECK-OUT USER SHIFT LINTAS HARI KARNA MASIH DISABLE
  // BELUM DEFAULT
  bool get isButtonDisabled {
    final now = DateTime.now();
    final todayStr = DateFormat('yyyy-MM-dd').format(now);

    print("CHECK IN: $hasCheckedIn | CHECK OUT: $hasCheckedOut");
    print("workShiftData: $workShiftData");
    print("today: $todayStr");

    // 0. Status akun nonaktif atau cuti → selalu disable
    if (userStatus == "Nonaktif" || userStatus == "Cuti") return true;

    // 1. Sudah check-in & check-out → disable total
    if (hasCheckedIn && hasCheckedOut) return true;

    // 2. Tentukan apakah user bertipe Shift
    final isShiftUser = (workShiftData != null && workShiftData!.isNotEmpty) ||
        (workShift != null &&
            (workShift!['id'] != null) &&
            (employmentType == "Shift"));

    // Jika employmentType == "Shift" tapi tidak ada shiftAssignments hari ini -> disable
    if (employmentType == "Shift") {
      bool hasShiftToday = workShiftData != null &&
          workShiftData!.any((s) => s['date'] == todayStr);
      if (!hasShiftToday)
        return true; // backend: tidak ada jadwal shift hari ini
    }

    DateTime shiftStart;
    DateTime shiftEnd;

    if (isShiftUser && workShiftData != null && workShiftData!.isNotEmpty) {
      // // pakai shiftAssignments hari ini (shift user)
      // final todayShift = workShiftData!.firstWhereOrNull(
      //   (s) => s['date'] == todayStr,
      // );

      /// --- HANDLE SHIFT MALAM ---
      String activeShiftDate = todayStr;

      if (workShiftData != null && workShiftData!.isNotEmpty) {
        final rawShift = workShiftData!.first;

        final parts = (rawShift['time'] as String).split(' - ');
        final s = parts[0].split(':');

        int startHour = int.parse(s[0]);

        // Jika shift malam (start >= 23) dan sekarang < 07:00 → pakai tanggal kemarin
        if (startHour >= 23 && now.hour < 7) {
          final yesterday = now.subtract(const Duration(days: 1));
          activeShiftDate = DateFormat('yyyy-MM-dd').format(yesterday);
        }
      }

      /// Cari shift berdasarkan tanggal AKTIF
      final todayShift = workShiftData!.firstWhereOrNull(
        (s) => s['date'] == activeShiftDate,
      );

      if (todayShift == null) {
        return true; // Tidak ada shift hari ini → disable tombol
      }

      final parts = (todayShift['time'] as String).split(' - ');
      final s = parts[0].split(':');
      final e = parts[1].split(':');

      shiftStart = DateTime(
          now.year, now.month, now.day, int.parse(s[0]), int.parse(s[1]));
      shiftEnd = DateTime(
          now.year, now.month, now.day, int.parse(e[0]), int.parse(e[1]));
      if (shiftEnd.isBefore(shiftStart))
        shiftEnd = shiftEnd.add(const Duration(days: 1));
    } else {
      // NON-SHIFT atau fallback pakai workShift default dari profile
      if (workShift == null) return true; // ga ada data shift sama sekali
      final s = (workShift!['startTime'] ?? '07:00').toString().split(':');
      final e = (workShift!['endTime'] ?? '15:00').toString().split(':');

      shiftStart = DateTime(
          now.year, now.month, now.day, int.parse(s[0]), int.parse(s[1]));
      shiftEnd = DateTime(
          now.year, now.month, now.day, int.parse(e[0]), int.parse(e[1]));
      if (shiftEnd.isBefore(shiftStart))
        shiftEnd = shiftEnd.add(const Duration(days: 1));
    }

    // EARLY BOUND: 1 jam sebelum shiftStart
    final earlyBound = shiftStart.subtract(const Duration(hours: 1));
    final toleranceBound = shiftStart.add(const Duration(minutes: 15));

    // RULES
    // Jika sekarang sebelum earlyBound -> disable
    if (now.isBefore(earlyBound)) return true;

    // Belum check-in => tombol masuk aktif antara earlyBound .. shiftEnd
    if (!hasCheckedIn) {
      if (now.isAfter(earlyBound) && now.isBefore(shiftEnd)) return false;
      return true;
    }

    // Sudah check-in tapi belum check-out => tombol pulang aktif HANYA setelah shiftEnd
    if (hasCheckedIn && !hasCheckedOut) {
      if (now.isAfter(shiftEnd)) return false;
      return true;
    }

    // Default
    return true;
  }

  // GAGAL !!!
  // bool get isButtonDisabled {
  //   final now = DateTime.now();
  //   final todayStr = DateFormat('yyyy-MM-dd').format(now);
  //   print("CHECK IN: $hasCheckedIn | CHECK OUT: $hasCheckedOut");
  //   print("workShiftData: $workShiftData");
  //   print("today: $todayStr");
  //   // 0. Status akun nonaktif atau cuti → selalu disable
  //   if (userStatus == "Nonaktif" || userStatus == "Cuti") return true;
  //   // 1. Sudah check-in & check-out → disable total
  //   if (hasCheckedIn && hasCheckedOut) return true;
  //   // Tentukan tipe user
  //   final isShiftUser = employmentType == "Shift";
  //   late DateTime shiftStart;
  //   late DateTime shiftEnd;
  //   if (isShiftUser) {
  //     if (workShiftData == null || workShiftData!.isEmpty) return true;
  //     Map<String, dynamic>? activeShift;
  //     for (var shift in workShiftData!) {
  //       // tanggal shift
  //       final shiftDate = DateFormat('yyyy-MM-dd').parse(shift['date']);
  //       final parts = (shift['time'] as String).split(' - ');
  //       final sParts = parts[0].split(':');
  //       final eParts = parts[1].split(':');
  //       DateTime sTime = DateTime(shiftDate.year, shiftDate.month,
  //           shiftDate.day, int.parse(sParts[0]), int.parse(sParts[1]));
  //       DateTime eTime = DateTime(shiftDate.year, shiftDate.month,
  //           shiftDate.day, int.parse(eParts[0]), int.parse(eParts[1]));
  //       // shift malam → lintas hari
  //       if (eTime.isBefore(sTime)) eTime = eTime.add(const Duration(days: 1));
  //       // 🟢 check apakah sekarang di rentang shift (termasuk shift kemarin yang masih berjalan)
  //       if (now.isAfter(sTime.subtract(const Duration(hours: 1))) &&
  //           now.isBefore(eTime.add(const Duration(minutes: 5)))) {
  //         activeShift = shift;
  //         shiftStart = sTime;
  //         shiftEnd = eTime;
  //         break;
  //       }
  //     }
  //     if (activeShift == null) {
  //       // Cek shift kemarin untuk shift malam
  //       final yesterday = now.subtract(const Duration(days: 1));
  //       final yesterdayStr = DateFormat('yyyy-MM-dd').format(yesterday);
  //       for (var shift in workShiftData!) {
  //         if (shift['date'] != yesterdayStr) continue;
  //         final parts = (shift['time'] as String).split(' - ');
  //         final sParts = parts[0].split(':');
  //         final eParts = parts[1].split(':');
  //         DateTime sTime = DateTime(yesterday.year, yesterday.month,
  //             yesterday.day, int.parse(sParts[0]), int.parse(sParts[1]));
  //         DateTime eTime = DateTime(yesterday.year, yesterday.month,
  //             yesterday.day, int.parse(eParts[0]), int.parse(eParts[1]));
  //         if (eTime.isBefore(sTime)) eTime = eTime.add(const Duration(days: 1));
  //         if (now.isAfter(sTime.subtract(const Duration(hours: 1))) &&
  //             now.isBefore(eTime.add(const Duration(minutes: 5)))) {
  //           activeShift = shift;
  //           shiftStart = sTime;
  //           shiftEnd = eTime;
  //           break;
  //         }
  //       }
  //       if (activeShift == null) return true;
  //     }
  //   } else {
  //     // NON-SHIFT → pakai default workShift
  //     if (workShift == null) return true;
  //     final startParts = (workShift!['startTime'] ?? '07:00').split(':');
  //     final endParts = (workShift!['endTime'] ?? '15:00').split(':');
  //     shiftStart = DateTime(now.year, now.month, now.day,
  //         int.parse(startParts[0]), int.parse(startParts[1]));
  //     shiftEnd = DateTime(now.year, now.month, now.day, int.parse(endParts[0]),
  //         int.parse(endParts[1]));
  //     if (shiftEnd.isBefore(shiftStart))
  //       shiftEnd = shiftEnd.add(const Duration(days: 1));
  //   }
  //   // EARLY BOUND: 1 jam sebelum shiftStart
  //   final earlyBound = shiftStart.subtract(const Duration(hours: 1));
  //   // Tombol masuk: jika belum check-in
  //   if (!hasCheckedIn) {
  //     if (now.isAfter(earlyBound) && now.isBefore(shiftEnd)) return false;
  //     return true;
  //   }
  //   // Tombol pulang: jika sudah check-in tapi belum check-out
  //   if (hasCheckedIn && !hasCheckedOut) {
  //     if (now.isAfter(shiftStart) &&
  //         now.isBefore(shiftEnd.add(const Duration(minutes: 5)))) {
  //       return false; // tombol pulang enable
  //     }
  //     return true;
  //   }
  //   return true; // default disable
  // }

  bool get isAfterShiftPadding {
    final now = DateTime.now();
    DateTime shiftEnd;
    final todayStr = DateFormat('yyyy-MM-dd').format(now);

    // hitung shiftEnd persis seperti di isButtonDisabled
    if (workShiftData != null && workShiftData!.isNotEmpty) {
      final todayShift = workShiftData!.firstWhereOrNull(
        (s) => s['date'] == todayStr,
      );
      if (todayShift != null) {
        final e = (todayShift['time'] as String).split(' - ')[1].split(':');
        shiftEnd = DateTime(
            now.year, now.month, now.day, int.parse(e[0]), int.parse(e[1]));
        if (shiftEnd.isBefore(now))
          shiftEnd = shiftEnd.add(const Duration(days: 1));
      } else {
        return false;
      }
    } else {
      return false;
    }

    return now.isAfter(shiftEnd) && hasCheckedIn && hasCheckedOut;
  }

  // GAGALL JANGAN DIHAPUSSS !!!
  // bool get isButtonDisabled {
  //   final today = DateTime.now();
  //   final todayStr = DateFormat('yyyy-MM-dd').format(today);
  //   // Nonaktif atau cuti → disable
  //   if (userStatus == "Nonaktif" || userStatus == "Cuti") return true;
  //   // Sudah check-in & check-out → disable
  //   if (hasCheckedIn && hasCheckedOut) return true;
  //   // Tentukan tipe user: Shift atau Non-Shift berdasarkan employmentType
  //   final isShiftUser =
  //       employmentType == "Shift"; // Gunakan employmentType untuk deteksi
  //   DateTime shiftStart;
  //   DateTime shiftEnd;
  //   DateTime earlyBound; // 1 jam sebelum start
  //   if (isShiftUser) {
  //     // USER SHIFT → pakai shiftAssignments (workShiftData)
  //     if (workShiftData == null || workShiftData!.isEmpty)
  //       return true; // Tidak ada assignments → disable
  //     bool hasShiftToday =
  //         workShiftData!.any((shift) => shift['date'] == todayStr);
  //     if (!hasShiftToday) return true; // Hari tanpa shift → disable
  //     // Ambil shift hari ini
  //     final todayShift =
  //         workShiftData!.firstWhere((shift) => shift['date'] == todayStr);
  //     final timeRange = todayShift['time'].split(' - ');
  //     final startParts = timeRange[0].split(':');
  //     final endParts = timeRange[1].split(':');
  //     shiftStart = DateTime(today.year, today.month, today.day,
  //         int.parse(startParts[0]), int.parse(startParts[1]));
  //     shiftEnd = DateTime(today.year, today.month, today.day,
  //         int.parse(endParts[0]), int.parse(endParts[1]));
  //     // Shift malam (lintas tanggal): Jika start > end, shiftEnd besok
  //     if (int.parse(startParts[0]) > int.parse(endParts[0])) {
  //       shiftEnd = shiftEnd.add(const Duration(days: 1));
  //     }
  //   } else {
  //     // USER NON-SHIFT → pakai default workShift
  //     if (workShift == null) return true; // Tidak ada workShift → disable
  //     final startParts = (workShift!['startTime'] ?? '07:00').split(':');
  //     final endParts = (workShift!['endTime'] ?? '15:00').split(':');
  //     shiftStart = DateTime(today.year, today.month, today.day,
  //         int.parse(startParts[0]), int.parse(startParts[1]));
  //     shiftEnd = DateTime(today.year, today.month, today.day,
  //         int.parse(endParts[0]), int.parse(endParts[1]));
  //     // Shift malam (lintas tanggal): Jika start > end, shiftEnd besok
  //     if (int.parse(startParts[0]) > int.parse(endParts[0])) {
  //       shiftEnd = shiftEnd.add(const Duration(days: 1));
  //     }
  //   }
  //   // Hitung early bound: 1 jam sebelum shift start
  //   earlyBound = shiftStart.subtract(const Duration(hours: 1));
  //   print('🕛Frontend time now: ${DateTime.now()}');
  //   print('earlyBound: $earlyBound, shiftEnd: $shiftEnd');
  //   // Disable jika sekarang lebih awal dari early bound ATAU sudah lewat shift end
  //   if (today.isBefore(earlyBound) || today.isAfter(shiftEnd)) return true;
  //   return false; // Enable jika dalam window early bound hingga shift end
  // }

  // Ambil bulan & tahun saat ini
  final int currentMonth = DateTime.now().month;
  final int currentYear = DateTime.now().year;

  // HITUNG REKAP KEHADIRAN USER SESUAI BULAN INI
  int get totalPresent => attendanceHistory
      .where((e) =>
          e.status.toLowerCase() == 'hadir' &&
          e.date.month == currentMonth &&
          e.date.year == currentYear)
      .length;
  int get totalAbsent => attendanceHistory
      .where((e) =>
          e.status.toLowerCase() == 'tidak hadir' &&
          e.date.month == currentMonth &&
          e.date.year == currentYear)
      .length;
  int get totalLate => attendanceHistory
      .where((e) =>
          e.status.toLowerCase() == 'terlambat' &&
          e.date.month == currentMonth &&
          e.date.year == currentYear)
      .length;
  int get totalSickOrPermission => attendanceHistory
      .where((e) =>
          (e.status.toLowerCase() == 'izin' ||
              e.status.toLowerCase() == 'sakit') &&
          e.date.month == currentMonth &&
          e.date.year == currentYear)
      .length;

  @override
  void initState() {
    super.initState();
    _loadProfile();
    _loadAttendanceHistory();
    _loadUserStatus();
    _loadWorkSchedules();
    initializeDateFormatting('id_ID', null);
  }

  void _loadProfile() async {
    try {
      final data = await authService.getProfile();
      final userData = data?['data'] ?? data ?? {};
      print("Response profile: $data"); // debug
      print("User Data: $userData");

      setState(() {
        final nameParts = <String>[];
        final firstName = userData['firstName'] as String?;
        final middleName = userData['middleName'] as String?;

        if (firstName?.isNotEmpty == true) {
          nameParts.add(firstName!);
        }
        if (middleName?.isNotEmpty == true) {
          nameParts.add(middleName!);
        }

        String combinedName = nameParts.join(' ');
        userName = (combinedName.isNotEmpty) ? combinedName : "Pengguna";

        userEmail = userData['email'] ?? "-";
        isLoading = false;
      });
    } catch (e) {
      print("Error loading profile: $e");
      setState(() {
        userName = "Pengguna";
        userEmail = "-";
        isLoading = false;
      });
    }
  }

  Future<void> _loadAttendanceHistory() async {
    try {
      final profile = await authService.getProfile();
      final nip = profile?['data']?['nip']?.toString().trim() ?? '';
      if (nip.isEmpty) return;
      print("INFOOOOO : $nip");
      final response = await authService.getMyAttendances(nip);
      print("RAW RESPONSEEEEEEEEEEEEEEE: $response");
      final List<dynamic> attendanceList = response;
      print("Raw attendanceList: $attendanceList");
      // ambil jadwal shift user
      final workShift = profile?['data']?['workShift'];
      final now = DateTime.now();
      final todayStr = DateFormat('yyyy-MM-dd').format(now);
      DateTime referenceDate = now;
      // 🕐 deteksi shift malam (lintas tanggal)
      if (workShift != null) {
        final startTimeStr = workShift['startTime'] ?? '00:00';
        final endTimeStr = workShift['endTime'] ?? '00:00';
        final startParts = startTimeStr.split(':');
        final endParts = endTimeStr.split(':');
        final startHour = int.parse(startParts[0]);
        final endHour = int.parse(endParts[0]);
        // Jika shift dimulai malam dan berakhir pagi (contoh: 23:00-07:00)
        final isNightShift = startHour > endHour;
        if (isNightShift) {
          final shiftStart = DateTime(now.year, now.month, now.day, startHour,
              int.parse(startParts[1]));
          final shiftEnd = shiftStart
              .add(const Duration(hours: 8)); // kira-kira durasi shift 8 jam
          // Jika waktu sekarang masih di bawah jam 07:00 → hitung hari kemarin sebagai referensi
          if (now.hour < endHour) {
            referenceDate = now.subtract(const Duration(days: 1));
          }
          // Tentukan apakah sudah melewati waktu selesai shift
          isAfterShift = now.isAfter(shiftEnd);
        } else {
          // Shift normal (tidak lintas tanggal)
          final endTime = DateTime(
              now.year, now.month, now.day, endHour, int.parse(endParts[1]));
          isAfterShift = now.isAfter(endTime);
        }
      }
      // 🔍 ambil data presensi berdasarkan tanggal referensi
      final referenceStr = DateFormat('yyyy-MM-dd').format(referenceDate);
      final todayData = attendanceList.firstWhere(
        (item) => item['date'] == referenceStr,
        orElse: () => {},
      );
      // mapping record
      final records = attendanceList
          .map((item) => AttendanceRecord(
                date: DateTime.tryParse(item['date'] ?? '') ?? DateTime.now(),
                checkIn: item['checkIn'] ?? '--:--',
                checkOut: item['checkOut'] ?? '--:--',
                status: item['attendanceStatus'] ?? 'Hadir',
                checkInLocation: item['checkInLocation'],
                checkOutLocation: item['checkOutLocation'],
                notes: item['notes'],
              ))
          .toList()
        ..sort((a, b) => b.date.compareTo(a.date));
      print("Mapped records: $records");
      setState(() {
        attendanceHistory = records;
        if (todayData.isNotEmpty) {
          checkInTime = todayData['checkIn'];
          checkOutTime = todayData['checkOut'];
          hasCheckedIn = checkInTime != null && checkInTime != '--:--';
          hasCheckedOut = checkOutTime != null && checkOutTime != '--:--';
        } else {
          hasCheckedIn = false;
          hasCheckedOut = false;
        }
        isLoading = false;
      });
    } catch (e) {
      print("Error loading attendance: $e");
      setState(() => isLoading = false);
    }
  }

  // VERSI BARU (malah tampil jam masuk terakhir presensi)
  // Future<void> _loadAttendanceHistory() async {
  //   try {
  //     final profile = await authService.getProfile();
  //     final nip = profile?['data']?['nip']?.toString().trim() ?? '';
  //     if (nip.isEmpty) return;
  //     final response = await authService.getMyAttendances(nip);
  //     final List<dynamic> attendanceList = response;
  //     // Ambil data shift user
  //     final workShift = profile?['data']?['workShift'];
  //     final shiftAssignments = profile?['data']?['shiftAssignments'] as List?;
  //     final now = DateTime.now();
  //     // Tentukan referenceDate untuk shift malam
  //     DateTime referenceDate = now;
  //     if (shiftAssignments != null && shiftAssignments.isNotEmpty) {
  //       // Cari shift yang aktif
  //       final activeShift = shiftAssignments.firstWhereOrNull((s) {
  //         final parts = (s['workShift']?['startTime'] ?? '00:00').split(':');
  //         final startHour = int.parse(parts[0]);
  //         return startHour >= 23; // Shift malam
  //       });
  //      if (activeShift != null) {
  //         final parts =
  //             (activeShift['workShift']?['startTime'] ?? '00:00').split(':');
  //         final startHour = int.parse(parts[0]);
  //         final startMinute = int.parse(parts[1]);
  //         final shiftStartDate = DateTime(
  //           now.year,
  //           now.month,
  //           now.day,
  //           startHour,
  //           startMinute,
  //         );
  //         // Jika sekarang sebelum shift selesai (misal sebelum 07:00) -> referenceDate = kemarin
  //         if (now.isBefore(shiftStartDate.add(const Duration(hours: 8)))) {
  //           referenceDate = now.subtract(const Duration(days: 1));
  //         }
  //       }
  //     } else if (workShift != null) {
  //       final startParts = (workShift['startTime'] ?? '00:00').split(':');
  //       final endParts = (workShift['endTime'] ?? '00:00').split(':');
  //       final startHour = int.parse(startParts[0]);
  //       final endHour = int.parse(endParts[0]);
  //       // Shift malam default
  //       if (startHour >= 23 || startHour > endHour) {
  //         final shiftStartDate = DateTime(
  //           now.year,
  //           now.month,
  //           now.day,
  //           startHour,
  //           int.parse(startParts[1]),
  //         );
  //         if (now.isBefore(shiftStartDate.add(const Duration(hours: 8)))) {
  //           referenceDate = now.subtract(const Duration(days: 1));
  //         }
  //       }
  //     }
  //     final referenceStr = DateFormat('yyyy-MM-dd').format(referenceDate);
  //     // Ambil data presensi berdasarkan referenceDate
  //     final todayData = attendanceList.firstWhere(
  //       (item) => item['date'] == referenceStr,
  //       orElse: () => {},
  //     );
  //     // Mapping record attendance
  //     final records = attendanceList
  //         .map((item) => AttendanceRecord(
  //               date: DateTime.tryParse(item['date'] ?? '') ?? DateTime.now(),
  //               checkIn: item['checkIn'] ?? '--:--',
  //               checkOut: item['checkOut'] ?? '--:--',
  //               status: item['attendanceStatus'] ?? 'Hadir',
  //               checkInLocation: item['checkInLocation'],
  //               checkOutLocation: item['checkOutLocation'],
  //               notes: item['notes'],
  //             ))
  //         .toList()
  //       ..sort((a, b) => b.date.compareTo(a.date));
  //     print("Mapped records: $records");
  //     setState(() {
  //       attendanceHistory = records;
  //       if (todayData.isNotEmpty) {
  //         checkInTime = todayData['checkIn'];
  //         checkOutTime = todayData['checkOut'];
  //         hasCheckedIn = checkInTime != null && checkInTime != '--:--';
  //         hasCheckedOut = checkOutTime != null && checkOutTime != '--:--';
  //       } else {
  //         hasCheckedIn = false;
  //         hasCheckedOut = false;
  //       }
  //       isLoading = false;
  //     });
  //   } catch (e) {
  //     print("Error loading attendance: $e");
  //     setState(() => isLoading = false);
  //   }
  // }

  Future<void> _loadUserStatus() async {
    final status = await authService.storage.read(key: "status");
    setState(() {
      userStatus = status;
    });
  }

  // HANDLE LOG OUT
  void _logout() async {
    await authService.logout();
    if (mounted) {
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(builder: (context) => const LoginPage()),
      );
    }
  }

  Future<void> _handleAttendance() async {
    if (userStatus == "Nonaktif") {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text("Akun nonaktif, tidak dapat melakukan presensi."),
          backgroundColor: Colors.red,
        ),
      );
      return;
    } else if (userStatus == "Cuti") {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content:
              Text("Akun sedang cuti, fitur scan dinonaktifkan sementara."),
          backgroundColor: Colors.orange,
        ),
      );
      return;
    }

    // KALAU AKUN AKTIF
    final result = await Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => const QrScannerPage()),
    );

    // if (result != null) {
    //   ScaffoldMessenger.of(context).showSnackBar(SnackBar(
    //     content: Text("QR Code berhasil dipindai: $result"),
    //     duration: const Duration(seconds: 2),
    //   ));
    //   // setelah scan berhasil, refresh data
    //   await _loadAttendanceHistory();
    // }

    if (result != null && result is Map) {
      setState(() {
        if (!hasCheckedIn) {
          checkInTime = result['checkInTime'];
          hasCheckedIn = true;
        } else if (!hasCheckedOut) {
          checkOutTime = result['checkOutTime'];
          hasCheckedOut = true;
        }
      });

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text("Presensi berhasil!"),
          backgroundColor: Colors.green,
          duration: Duration(seconds: 2),
        ),
      );
    }
  }

  Future<void> _loadWorkSchedules() async {
    try {
      final profileData = await authService.getProfile();
      if (profileData == null) return;

      // Untuk Shift User
      final shiftAssignments = profileData['data']['shiftAssignments'];
      final mappedShifts = (shiftAssignments as List?)?.map((s) {
        final workShift = s['workShift'];
        final startTime = workShift?['startTime'] ?? '--:--';
        final endTime = workShift?['endTime'] ?? '--:--';
        final name = workShift?['name'] ?? '-';
        return {
          'id': workShift?['id'],
          'name': name,
          'time': '$startTime - $endTime',
          'date': s['date'] ?? ''
        };
      }).toList();

      // Untuk Non-Shift User
      final defaultShift = profileData['data']['workShift'];

      setState(() {
        workShiftData = mappedShifts;
        workShift = defaultShift;
      });

      print("Mapped workSchedules: $workShiftData");
      print("Default workShift: $workShift");
    } catch (e) {
      print("Error loading work schedules: $e");
    }
  }

  @override
  Widget _buildHomePageContent() {
    final now = DateTime.now();
    // Menggunakan try-catch karena Anda tidak menggunakan flutter_localizations,
    // jadi locale mungkin gagal ditemukan.
    String formattedDate;
    try {
      formattedDate = DateFormat('EEEE, dd MMMM yyyy', 'id_ID').format(now);
    } catch (e) {
      formattedDate = DateFormat('EEEE, dd MMMM yyyy').format(now);
    }
    final formattedTime = DateFormat('HH:mm').format(now);

    return SingleChildScrollView(
      child: Column(
        children: [
          // Header Profil
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(20),
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                colors: [Color(0xFF6F34FA), Color(0xFF8E5CFC)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.vertical(
                bottom: Radius.circular(20),
              ),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                // Info
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Halo, $userName',
                        style: const TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.bold,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        userEmail,
                        style: const TextStyle(
                          color: Colors.white70,
                          fontSize: 14,
                        ),
                      ),
                    ],
                  ),
                ),
                // Foto Profil
                const CircleAvatar(
                  radius: 25,
                  // backgroundImage: AssetImage('assets/gender1.jpg'),
                  backgroundColor: Colors.grey,
                  child: Icon(
                    Icons.person,
                    size: 35,
                    color: Colors.white,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          // Card Kehadiran Hari Ini
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Card(
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16),
              ),
              elevation: 2,
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          formattedDate,
                          style: const TextStyle(
                            fontSize: 14,
                            color: Colors.grey,
                          ),
                        ),
                        Text(
                          formattedTime,
                          style: const TextStyle(
                            fontSize: 14,
                            color: Colors.grey,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    // Menampilkan jam masuk dan jam pulang dari state
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceAround,
                      children: [
                        Column(
                          children: [
                            Icon(Icons.login, color: Colors.green, size: 24),
                            SizedBox(height: 4),
                            Text("Hadir",
                                style: TextStyle(color: Colors.black54)),
                            Text(
                              checkInTime ?? "--:--",
                              style: TextStyle(
                                  fontSize: 20, fontWeight: FontWeight.bold),
                            ),
                          ],
                        ),
                        Container(
                          width: 1,
                          height: 40,
                          color: Colors.grey.shade300,
                        ),
                        Column(
                          children: [
                            Icon(Icons.logout, color: Colors.grey, size: 24),
                            SizedBox(height: 4),
                            Text("Pulang",
                                style: TextStyle(color: Colors.black54)),
                            Text(
                              checkOutTime ?? "--:--",
                              style: TextStyle(
                                  fontSize: 20, fontWeight: FontWeight.bold),
                            ),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: isButtonDisabled
                          ? null
                          : () async {
                              // Cek status akun dulu
                              if (userStatus == "Nonaktif") {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(
                                    content: Text(
                                        "Akun Anda tidak aktif. Hubungi tim IT."),
                                    backgroundColor: Colors.red,
                                  ),
                                );
                                return;
                              } else if (userStatus == "Cuti") {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(
                                    content: Text(
                                        "Akun Anda sedang cuti, presensi tidak dapat dilakukan."),
                                    backgroundColor: Colors.orange,
                                  ),
                                );
                                return;
                              }
                              // TODO: panggil API absen pulang dengan status akun aktif
                              else if (hasCheckedIn && hasCheckedOut) {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(
                                    content: Text(
                                        "Anda sudah menyelesaikan presensi hari ini!"),
                                  ),
                                );
                                return;
                              }
                              // Buka scanner
                              final result = await Navigator.push(
                                  context,
                                  MaterialPageRoute(
                                      builder: (context) =>
                                          const QrScannerPage()));

                              if (result != null) {
                                // menampilkan scan
                                print("Hasil scan: $result");
                                ScaffoldMessenger.of(context)
                                    .showSnackBar(SnackBar(
                                  content: Text(
                                      "QR Code berhasil dipindai pada beranda: $result"),
                                  duration: const Duration(seconds: 2),
                                ));
                                // TODO: Panggil API absen pulang (sesuai kondisi)
                                if (!hasCheckedIn) {
                                  print("Melakukan presensi MASUK...");
                                } else {
                                  print("Melakukan presensi PULANG...");
                                }
                                await _loadAttendanceHistory();
                              }
                            },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: isButtonDisabled
                            ? Colors.grey
                            : (!hasCheckedIn
                                ? Colors.deepPurple
                                : (!hasCheckedOut
                                    // ? const Color(0xFF00BFA5)
                                    ? Color(0XFFAE75DA)
                                    : Colors.grey)),
                        minimumSize: const Size(double.infinity, 45),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(10),
                        ),
                      ),
                      // CATATAN: KETIKA USER TIDAK MELAKUKAN PRESENSI DAN SUDAH MELEWATI JAM KERJA/SHIFTNYA MAKA TOMBOL PRESENSI DISABLE KARNA MENANDAKAN PRESENSI HARI INI SUDAH SELESAI WALAUPUN STATUSNYA TIDAK MELAKUKAN ATAU HADIR
                      child: Text(
                        userStatus == "Cuti"
                            ? "AKUN CUTI"
                            : userStatus == "Nonaktif"
                                ? "AKUN NONAKTIF"
                                : !hasCheckedIn
                                    // ketika belum waktunya presensi masuk, maka tombol "rekam hadir" disable
                                    ? "REKAM HADIR"
                                    : (!hasCheckedOut
                                        ? "REKAM PULANG"
                                        : "SELESAI"),
                        style: TextStyle(
                          fontWeight: FontWeight.bold,
                          letterSpacing: 1,
                          color: Colors.white,
                        ),
                      ),
                    ),
                    if (isButtonDisabled && isAfterShiftPadding)
                      Padding(
                        padding: const EdgeInsets.only(top: 8),
                        child: Text(
                          // "Presensi hari ini sudah selesai karena shift Anda berakhir pukul ${workShiftData!['endTime']}.",
                          "Presensi Anda telah berakhir",
                          style:
                              const TextStyle(color: Colors.grey, fontSize: 12),
                          textAlign: TextAlign.center,
                        ),
                      ),
                  ],
                ),
              ),
            ),
          ),

          const SizedBox(height: 16),
          // Rekap Kehadiran
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  "Rekap Kehadiran Anda",
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 4),
                const Text(
                  "Bulan Ini",
                  style: TextStyle(color: Colors.grey),
                ),
                const SizedBox(height: 12),

                // Statistik
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    _buildStatCard(
                        "Hadir", totalPresent.toString(), Icons.person),
                    _buildStatCard(
                        "Tidak Hadir", totalAbsent.toString(), Icons.close),
                    _buildStatCard(
                        "Terlambat", totalLate.toString(), Icons.timer),
                    _buildStatCard(
                        "Izin/Sakit",
                        totalSickOrPermission.toString(),
                        Icons.medical_services),
                  ],
                ),
                // Row(
                //   mainAxisAlignment: MainAxisAlignment.spaceBetween,
                //   children: [
                //     _buildStatCard(
                //       "Kehadiran",
                //       totalPresent.toString(), // ambil dari data kehadiran
                //       Icons.person,
                //     ),
                //     _buildStatCard(
                //       "Tidak Hadir",
                //       totalAbsent.toString(),
                //       Icons.close,
                //     ),
                //     _buildStatCard(
                //       "Terlambat",
                //       totalLate.toString(),
                //       Icons.timer,
                //     ),
                //     _buildStatCard(
                //       "Pulang Awal",
                //       totalEarlyLeave.toString(),
                //       Icons.logout,
                //     ),
                //   ],
                // ),
              ],
            ),
          ),

          // const SizedBox(height: 20),
          // // Jam Kerja
          // Padding(
          //   padding: const EdgeInsets.symmetric(horizontal: 20),
          //   child: Column(
          //     crossAxisAlignment: CrossAxisAlignment.start,
          //     children: [
          //       const Text(
          //         "Jam Kerja",
          //         style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
          //       ),
          //       const SizedBox(height: 12),
          //       // Row(
          //       //   children: [
          //       //     Expanded(
          //       //       child: _buildWorkCard(
          //       //           "08.00 WIB - 15.00 WIB", "Senin - Kamis"),
          //       //     ),
          //       //     const SizedBox(width: 12),
          //       //     Expanded(
          //       //       child: _buildWorkCard("07.30 WIB - 11.30 WIB", "Jumat"),
          //       //     ),
          //       //   ],
          //       // ),
          //       Row(
          //         children: workSchedules.isNotEmpty
          //             ? workSchedules.map((ws) {
          //                 return Expanded(
          //                   child: Padding(
          //                     padding: const EdgeInsets.only(right: 8.0),
          //                     child: _buildWorkCard(
          //                         ws['time'] ?? '-', ws['day'] ?? '-'),
          //                   ),
          //                 );
          //               }).toList()
          //             : [
          //                 Expanded(
          //                   child: _buildWorkCard('-', '-'),
          //                 ),
          //               ],
          //       ),
          //     ],
          //   ),
          // ),

          const SizedBox(height: 24),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  "Riwayat Presensi",
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
                GestureDetector(
                  onTap: () {
                    // Navigator.push(
                    //   context,
                    //   MaterialPageRoute(
                    //     builder: (context) => const AttendanceHistoryPage(),
                    //   ),
                    // );
                    // Cari ancestor MainNavigation dan ubah selectedIndex-nya (error karna file main navigation file private/ ga bisa akses dari luar)
                    // final mainNavState =
                    //     context.findAncestorStateOfType<_MainNavigationState>();
                    // if (mainNavState != null) {
                    //   mainNavState.setSelectedIndex(1); // Tab Riwayat
                    // }
                    mainNavKey.currentState?.setSelectedIndex(2);
                  },
                  child: const Text(
                    "Lihat Semua",
                    style: TextStyle(
                      color: Color(0xFF6F34FA),
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ],
            ),
          ),

          // Riwayat Presensi List
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: AttendanceHistoryList(
                history: attendanceHistory), // panggil list presensi
          ),

          const SizedBox(height: 24),
        ],
      ),
    );
  }

  // Metode build utama yang kini mengatur Scaffold
  @override
  Widget build(BuildContext context) {
    if (isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    return _buildHomePageContent();
  }

  Widget _buildStatCard(String title, String value, IconData icon) {
    return Column(
      children: [
        CircleAvatar(
          radius: 20,
          backgroundColor: Colors.purple.shade100,
          child: Icon(icon, color: Colors.purple),
        ),
        const SizedBox(height: 6),
        Text(value,
            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
        Text(title,
            style: const TextStyle(color: Colors.black54, fontSize: 12)),
      ],
    );
  }

  // card jam kerja
  Widget _buildWorkCard(String time, String day) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.purple.shade50,
        borderRadius: BorderRadius.circular(10),
      ),
      child: Column(
        children: [
          const Icon(Icons.work, color: Colors.purple),
          const SizedBox(height: 6),
          Text(
            time,
            style: const TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.bold,
                color: Colors.black87),
          ),
          const SizedBox(height: 4),
          Text(day, style: const TextStyle(color: Colors.grey, fontSize: 12)),
        ],
      ),
    );
  }
}

// Widget untuk menampung daftar riwayat presensi
class AttendanceHistoryList extends StatelessWidget {
  final List<AttendanceRecord> history;
  final int? month;
  final int? year;

  const AttendanceHistoryList({
    super.key,
    required this.history,
    this.month,
    this.year,
  });

  @override
  Widget build(BuildContext context) {
    final int filterMonth = month ?? DateTime.now().month;
    final int filterYear = year ?? DateTime.now().year;

    // Filter berdasarkan bulan & tahun
    final filteredHistory = history
        .where((record) =>
            record.date.month == filterMonth && record.date.year == filterYear)
        .toList();

    // Kita hanya tampilkan 3 item teratas seperti di contoh gambar
    // final limitedHistory = history.take(3).toList();
    final limitedHistory = filteredHistory.take(3).toList();
    return Column(
      children: limitedHistory
          .map((record) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: AttendanceHistoryItem(record: record),
              ))
          .toList(),
    );
  }
}

// Widget untuk satu item riwayat presensi
class AttendanceHistoryItem extends StatelessWidget {
  final AttendanceRecord record;

  // Helper untuk ubah jadi Capitalize Each Word
  String _capitalizeEachWord(String text) {
    if (text.isEmpty) return text;
    return text
        .split(' ')
        .map((word) => word.isNotEmpty
            ? word[0].toUpperCase() + word.substring(1).toLowerCase()
            : '')
        .join(' ');
  }

  const AttendanceHistoryItem({super.key, required this.record});
  Color _getStatusColor(String status) {
    switch (status.toLowerCase()) {
      case 'hadir':
        // return const Color(0xFF00BFA5); // Hijau untuk Hadir
        return Colors.green;
      case 'terlambat':
        // return const Color(0xFFFF9800); // Orange untuk
        return Colors.orange;
      case 'tidak hadir':
        return Colors.red;
      default:
        return Colors.grey;
    }
  }

  // Helper untuk menentukan warna latar belakang status tag
  Color _getBackgroundColor(String status) {
    switch (status.toLowerCase()) {
      case 'hadir':
        // return const Color(0xFFE0F7FA); // Light Cyan
        return Colors.green.shade100;
      case 'terlambat':
        // return const Color(0xFFFFECB3); // Light Yellow/Orange
        return Colors.orange.shade100;
      case 'tidak hadir':
        return Colors.red.shade100;
      default:
        return Colors.grey.shade200;
    }
  }

  // Helper untuk memformat tanggal
  String _formatDate(DateTime date) {
    // Gunakan 'id_ID' untuk format tanggal Indonesia (jika sudah diimpor)
    // return DateFormat('dd MMM', 'id_ID').format(date);
    // Format lengkap: "Selasa, 1 September"
    return DateFormat('EEEE, d MMMM', 'id_ID').format(date);
  }

  @override
  Widget build(BuildContext context) {
    final statusColor = _getStatusColor(record.status);
    final bgColor = _getBackgroundColor(record.status);

    final formattedDate =
        DateFormat('EEEE, dd MMM', 'id_ID').format(record.date);

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(10),
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withOpacity(0.1),
            spreadRadius: 1,
            blurRadius: 3,
            offset: const Offset(0, 1),
          ),
        ],
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          // Ikon Kalender
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: Colors.grey.shade200,
              borderRadius: BorderRadius.circular(8),
            ),
            child: const Icon(Icons.calendar_today,
                size: 20, color: Color(0xFF6F34FA)),
          ),

          const SizedBox(width: 16),

          // Informasi Tanggal dan Waktu
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  _formatDate(record.date),
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                    color: Colors.black87,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  '${record.checkIn} - ${record.checkOut}',
                  style: const TextStyle(
                    fontSize: 14,
                    color: Colors.grey,
                  ),
                ),
              ],
            ),
          ),

          // Status Tag
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            decoration: BoxDecoration(
              color: bgColor,
              borderRadius: BorderRadius.circular(15),
            ),
            child: Text(
              // record.status.toUpperCase(),
              _capitalizeEachWord(record.status),
              style: TextStyle(
                color: statusColor,
                fontWeight: FontWeight.bold,
                fontSize: 12,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

// bool get isButtonDisabled {
//   final now = DateTime.now();
//   final todayStr = DateFormat('yyyy-MM-dd').format(now);

//   // 1. Status akun nonaktif atau cuti => selalu disable
//   if (userStatus == "Nonaktif" || userStatus == "Cuti") return true;

//   // 2. Sudah check-in & check-out => disable total
//   if (hasCheckedIn && hasCheckedOut) return true;

//   // Tentukan shift start & end ------------------------
//   DateTime shiftStart;
//   DateTime shiftEnd;
//   DateTime earlyBound;

//   final isShiftUser = workShiftData != null && workShiftData!.isNotEmpty;

//   if (isShiftUser) {
//     bool hasShiftToday =
//         workShiftData!.any((shift) => shift['date'] == todayStr);
//     if (!hasShiftToday) return true; // tidak ada shift hari ini → disable

//     final todayShift =
//         workShiftData!.firstWhere((shift) => shift['date'] == todayStr);

//     final timeRange = todayShift['time'].split(' - ');
//     final s = timeRange[0].split(':');
//     final e = timeRange[1].split(':');

//     shiftStart = DateTime(
//         now.year, now.month, now.day, int.parse(s[0]), int.parse(s[1]));
//     shiftEnd = DateTime(
//         now.year, now.month, now.day, int.parse(e[0]), int.parse(e[1]));

//     // shift malam
//     if (int.parse(s[0]) > int.parse(e[0])) {
//       shiftEnd = shiftEnd.add(const Duration(days: 1));
//     }
//   } else {
//     if (workShift == null) return true;

//     final s = (workShift!['startTime'] ?? '07:00').split(':');
//     final e = (workShift!['endTime'] ?? '15:00').split(':');

//     shiftStart = DateTime(
//         now.year, now.month, now.day, int.parse(s[0]), int.parse(s[1]));
//     shiftEnd = DateTime(
//         now.year, now.month, now.day, int.parse(e[0]), int.parse(e[1]));

//     if (int.parse(s[0]) > int.parse(e[0])) {
//       shiftEnd = shiftEnd.add(const Duration(days: 1));
//     }
//   }

//   // RULE UTAMA ---------------------------------------------------

//   // 🚫 Jika sekarang < waktu masuk → disable
//   if (now.isBefore(shiftStart)) return true;

//   // 🟢 PRESENSI MASUK (belum check-in)
//   if (!hasCheckedIn) {
//     // enable hanya jika within window masuk
//     if (now.isAfter(shiftStart) && now.isBefore(shiftEnd)) return false;
//   }

//   // 🚫 Setelah check-in → tombol disable SAMPAI waktu pulang dibuka
//   if (hasCheckedIn && !hasCheckedOut) {
//     // enable hanya jika sudah masuk waktu pulang
//     if (now.isBefore(shiftEnd))
//       return true; // belum waktunya pulang → disable
//     if (now.isAfter(shiftEnd)) return false; // waktunya pulang → enable
//   }
//   // 🚫 Lewat dari shift end → disable
//   if (now.isAfter(shiftEnd)) return true;

//   // Hitung early bound: 1 jam sebelum shift start
//   earlyBound = shiftStart.subtract(const Duration(hours: 1));
//   print('🕛Frontend time now: ${DateTime.now()}');
//   print('earlyBound: $earlyBound, shifEnd: $shiftEnd');
//   return true;
// }

// EROOR
// DISABLE TERAKHIR
// bool get isButtonDisabled {
//   final today = DateTime.now();
//   final todayStr = DateFormat('yyyy-MM-dd').format(today);
//   // Nonaktif atau cuti → disable
//   if (userStatus == "Nonaktif" || userStatus == "Cuti") return true;
//   // Sudah check-in & check-out → disable
//   if (hasCheckedIn && hasCheckedOut) return true;
//   // Tentukan tipe user: Shift atau Non-Shift
//   final isShiftUser = workShiftData != null && workShiftData!.isNotEmpty;
//   DateTime shiftStart;
//   DateTime shiftEnd;
//   DateTime earlyBound; // Tambah untuk early bound (1 jam sebelum start)
//   if (isShiftUser) {
//     // USER SHIFT → pakai shiftAssignments
//     bool hasShiftToday =
//         workShiftData!.any((shift) => shift['date'] == todayStr);
//     if (!hasShiftToday) return true; // Hari tanpa shift → disable
//     // Ambil shift hari ini
//     final todayShift =
//         workShiftData!.firstWhere((shift) => shift['date'] == todayStr);
//     final timeRange = todayShift['time'].split(' - ');
//     final startParts = timeRange[0].split(':');
//     final endParts = timeRange[1].split(':');
//     shiftStart = DateTime(today.year, today.month, today.day,
//         int.parse(startParts[0]), int.parse(startParts[1]));
//     shiftEnd = DateTime(today.year, today.month, today.day,
//         int.parse(endParts[0]), int.parse(endParts[1]));
//     // Shift malam (lintas tanggal): Jika start > end, shiftEnd besok
//     if (int.parse(startParts[0]) > int.parse(endParts[0])) {
//       shiftEnd = shiftEnd.add(const Duration(days: 1));
//     }
//   } else {
//     // USER NON-SHIFT → pakai default workShift
//     if (workShift == null) return true; // Tidak ada workShift → disable
//     final startParts = (workShift!['startTime'] ?? '07:00')
//         .split(':'); // Default 07:00 jika null
//     final endParts = (workShift!['endTime'] ?? '15:00')
//         .split(':'); // Default 15:00 jika null
//     shiftStart = DateTime(today.year, today.month, today.day,
//         int.parse(startParts[0]), int.parse(startParts[1]));
//     shiftEnd = DateTime(today.year, today.month, today.day,
//         int.parse(endParts[0]), int.parse(endParts[1]));
//     // Shift malam (lintas tanggal): Jika start > end, shiftEnd besok
//     if (int.parse(startParts[0]) > int.parse(endParts[0])) {
//       shiftEnd = shiftEnd.add(const Duration(days: 1));
//     }
//   }
//   // Hitung early bound: 1 jam sebelum shift start
//   earlyBound = shiftStart.subtract(const Duration(hours: 1));
//   print('🕛Frontend time now: ${DateTime.now()}');
//   print('earlyBound: $earlyBound, shiftEnd: $shiftEnd');
//   // Disable jika sekarang lebih awal dari early bound ATAU sudah lewat shift end
//   if (today.isBefore(earlyBound) || today.isAfter(shiftEnd)) return true;
//   return false; // Enable jika dalam window early bound hingga shift end
// }

// bool get isButtonDisabled {
//   final hasAttendanceToday = attendanceHistory.any((record) {
//     final today = DateFormat('yyyy-MM-dd').format(DateTime.now());
//     return DateFormat('yyyy-MM-dd').format(record.date) == today;
//   });
//   return userStatus == "Nonaktif" ||
//       userStatus == "Cuti" ||
//       (hasCheckedIn && hasCheckedOut) ||
//       isAfterShift ||
//       hasAttendanceToday;
// }

// bool get isButtonDisabled {
//   final today = DateTime.now();
//   final todayStr = DateFormat('yyyy-MM-dd').format(today);
//   // Nonaktif atau cuti → disable
//   if (userStatus == "Nonaktif" || userStatus == "Cuti") return true;
//   // Sudah check-in & check-out → disable
//   if (hasCheckedIn && hasCheckedOut) return true;
//   // Tentukan tipe user: Shift atau Non-Shift
//   final isShiftUser = workShiftData != null && workShiftData!.isNotEmpty;
//   if (isShiftUser) {
//     // USER SHIFT → pakai shiftAssignments
//     bool hasShiftToday =
//         workShiftData!.any((shift) => shift['date'] == todayStr);
//     if (!hasShiftToday) return true; // Hari tanpa shift → disable
//     // Ambil shift hari ini
//     final todayShift =
//         workShiftData!.firstWhere((shift) => shift['date'] == todayStr);
//     final timeRange = todayShift['time'].split(' - ');
//     final startParts = timeRange[0].split(':');
//     final endParts = timeRange[1].split(':');
//     DateTime shiftEnd = DateTime(today.year, today.month, today.day,
//         int.parse(endParts[0]), int.parse(endParts[1]));
//     // Shift malam (lintas tanggal)
//     if (int.parse(startParts[0]) > int.parse(endParts[0]) &&
//         today.hour < int.parse(endParts[0])) {
//       shiftEnd = shiftEnd.add(const Duration(days: 1));
//     }
//     if (today.isAfter(shiftEnd)) return true; // Sudah lewat shift → disable
//   } else {
//     // USER NON-SHIFT → pakai default workShift
//     if (workShift == null) return true; // Tidak ada workShift → disable
//     final startParts = (workShift!['startTime'] ?? '00:00').split(':');
//     final endParts = (workShift!['endTime'] ?? '00:00').split(':');
//     DateTime shiftEnd = DateTime(today.year, today.month, today.day,
//         int.parse(endParts[0]), int.parse(endParts[1]));
//     // Shift malam (lintas tanggal)
//     if (int.parse(startParts[0]) > int.parse(endParts[0]) &&
//         today.hour < int.parse(endParts[0])) {
//       shiftEnd = shiftEnd.add(const Duration(days: 1));
//     }
//     if (today.isAfter(shiftEnd)) return true; // Sudah lewat shift → disable
//   }
//   return false; // default → tombol enable
// }

// jangan dihapus buat tampil jam kerja di page sebelah
// Future<void> _loadWorkSchedules() async {
//   try {
//     final data = await authService.getWorkSchedules();
//     print("WorkSchedules raw data: $data"); // cek dulu lognya
//     setState(() {
//       workSchedules = data.map<Map<String, String>>((item) {
//         final name = item['name'] ?? '-';
//         final startTime = item['startTime'] ?? '--:--';
//         final endTime = item['endTime'] ?? '--:--';
//         return {
//           'day': name,
//           'time': '$startTime - $endTime',
//         };
//       }).toList();
//     });
//     print("Mapped workSchedules: $workSchedules"); // harus muncul array map
//   } catch (e) {
//     print("Error loading work schedules: $e");
//   }
// }

// LAMA JANGAN DIHAPUS
// Future<void> _loadWorkSchedules() async {
//   try {
//     final profileData = await authService.getProfile();
//     if (profileData == null) {
//       print("PROFILE DATA NULL");
//       return;
//     }
//     print("Profile raw data: $profileData");
//     final workShift = profileData['data']['workShift'];
//     if (workShift == null) {
//       print("WorkShift data tidak ada");
//       return;
//     }
//     final name = workShift['name'] ?? '-';
//     final startTime = workShift['startTime'] ?? '--:--';
//     final endTime = workShift['endTime'] ?? '--:--';
//     setState(() {
//       workSchedules = [
//         {
//           'day': name,
//           'time': '$startTime - $endTime',
//         }
//       ];
//       workShiftData = workShift;
//     });
//     print("Mapped workSchedules: $workSchedules");
//   } catch (e) {
//     print("Error loading work schedules: $e");
//   }
// }

// Load semua shift assignments, bukan hanya workShift default
// Future<void> _loadWorkSchedules() async {
//   try {
//     final profileData = await authService.getProfile();
//     if (profileData == null) return;
//     final shiftAssignments = profileData['data']['shiftAssignments'];
//     if (shiftAssignments == null) return;
//     final mappedShifts = (shiftAssignments as List).map((s) {
//       final workShift = s['workShift'];
//       final startTime = workShift?['startTime'] ?? '--:--';
//       final endTime = workShift?['endTime'] ?? '--:--';
//       final name = workShift?['name'] ?? '-';
//       return {
//         'id': workShift?['id'],
//         'name': name,
//         'time': '$startTime - $endTime',
//         'date': s['date'] ?? ''
//       };
//     }).toList();
//     setState(() {
//       workSchedules = mappedShifts;
//       workShiftData = mappedShifts;
//     });
//     print("Mapped workSchedules: $workSchedules");
//   } catch (e) {
//     print("Error loading work schedules: $e");
//   }
// }
