import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import "../attendances/attendanceShift_page.dart";
import '../shifts/changeShift_page.dart';
import "../../services/auth_service.dart";

class ScheduleDetailPage extends StatefulWidget {
  final AttendanceShift shift;
  const ScheduleDetailPage({super.key, required this.shift});

  @override
  State<ScheduleDetailPage> createState() => _ScheduleDetailPageState();
}

class _ScheduleDetailPageState extends State<ScheduleDetailPage> {
  late AttendanceShift shift;
  String? partnerName;
  bool isLoadingDetail = true;
  bool hasAttendance = false;

  @override
  void initState() {
    super.initState();
    shift = widget.shift;
    _loadShiftDetail();
    _checkAttendance();
  }

  Future<void> _loadShiftDetail() async {
    try {
      final detail =
          await AuthService().getShiftDetail(shift.shiftAssignmentId);
      if (detail != null) {
        setState(() {
          partnerName = detail['partnerName'];
          isLoadingDetail = false;
        });
      }
    } catch (e) {
      print('Error loading shift detail: $e');
      setState(() {
        isLoadingDetail = false;
      });
    }
  }

  Future<void> _checkAttendance() async {
    try {
      final nip = await AuthService().getStoredNip();
      if (nip != null) {
        final attendances = await AuthService().getMyAttendances(nip);
        final shiftDate = DateFormat('yyyy-MM-dd').format(shift.date);
        hasAttendance = attendances.any((att) =>
            att['date'] == shiftDate &&
            (att['checkIn'] != null || att['checkOut'] != null));
      }
    } catch (e) {
      print('Error checking attendance: $e');
    }
    setState(() {});
  }

  void updateExchangePending(bool value) {
    setState(() {
      shift.exchangePending = value;
    });
  }

  Map<String, Color> shiftColors = {
    'Pagi': Colors.green.shade100,
    'Siang': Colors.orange.shade100,
    'Malam': Colors.blue.shade100,
    'Non-Shift': Colors.blueGrey.shade100,
    'Cuti': Colors.red.shade100,
    'Libur': Colors.yellow.shade100,
  };

  Map<String, Color> shiftTextColors = {
    'Pagi': Colors.green.shade700,
    'Siang': Colors.orange.shade700,
    'Malam': Colors.blue.shade700,
    'Non-Shift': Colors.blueGrey.shade700,
    'Cuti': Colors.red.shade700,
    'Libur': Colors.yellow.shade700,
  };

  String formatTime24(TimeOfDay time) {
    final hour = time.hour.toString().padLeft(2, '0');
    final minute = time.minute.toString().padLeft(2, '0');
    return '$hour:$minute';
  }

  @override
  Widget build(BuildContext context) {
    final dateString =
        DateFormat('EEEE, d MMMM yyyy', 'id_ID').format(shift.date);
    final bgColor = shiftColors[shift.shiftName] ?? Colors.grey.shade200;
    final textColor = shiftTextColors[shift.shiftName] ?? Colors.grey.shade800;

    return Scaffold(
      appBar: AppBar(
        title: Text("Detail Jadwal"),
        // toolbarHeight: 0,
        // backgroundColor: Colors.transparent,
        backgroundColor: const Color(0xFF6F34FA),
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.only(bottom: 100.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            const SizedBox(height: 16),
            Padding(
              padding:
                  const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            dateString,
                            style: const TextStyle(
                              fontSize: 23,
                              fontWeight: FontWeight.bold,
                              height: 1.1,
                            ),
                          ),
                          const SizedBox(height: 4),
                          // Text(
                          //   'IT Development',
                          //   style: TextStyle(fontSize: 16, color: Colors.grey),
                          // ),
                        ],
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 12, vertical: 6),
                        decoration: BoxDecoration(
                          // color: const Color(0xFFE6FFF0),
                          color: bgColor,
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          shift.shiftName,
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            color: textColor,
                            fontWeight: FontWeight.bold,
                            height: 1.1,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 20),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      _buildTimeCard(
                        icon: Icons.access_time,
                        title: 'Mulai',
                        // time: shift.startTime.format(context),
                        time: formatTime24(shift.startTime),
                        color: Colors.green,
                      ),
                      _buildTimeCard(
                        icon: Icons.access_time,
                        title: 'Selesai',
                        // time: shift.endTime.format(context),
                        time: formatTime24(shift.endTime),
                        color: Colors.red,
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const Divider(height: 40, thickness: 1, indent: 16, endIndent: 16),
            // --- Bagian Detail Kerja ---
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Detail Kerja',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 10),
                  _buildDetailRow('Total Jam Kerja', '8 jam'),
                  // if (!isShift)
                  // _buildDetailRow('Jam Istirahat', '1 jam (12:00 - 13:00)'),
                  _buildDetailRow('Unit', 'Belum ditentukan'),
                  _buildDetailRow('Jabatan', 'Belum ditentukan'),
                ],
              ),
            ),
            // mirip kaya <hr/> versi flutter
            // const Divider(height: 40, thickness: 1, indent: 16, endIndent: 16),

            // --- Bagian Tugas Hari Ini (diambil dari gambar pertama) ---
            // Padding(
            //   padding: const EdgeInsets.symmetric(horizontal: 16.0),
            //   child: Column(
            //     crossAxisAlignment: CrossAxisAlignment.start,
            //     children: [
            //       const Text(
            //         'Tugas Hari Ini',
            //         style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            //       ),
            //       const SizedBox(height: 10),
            //       _buildTaskItem(1, 'Review code dari tim developer'),
            //       _buildTaskItem(
            //           2, 'Meeting dengan klien untuk diskusi requirement'),
            //       _buildTaskItem(3, 'Update progress project ke manager'),
            //       _buildTaskItem(4, 'Code review untuk junior developer'),
            //     ],
            //   ),
            // ),

            // const SizedBox(height: 20),
            // // --- Bagian Catatan (diambil dari gambar pertama) ---
            // Padding(
            //   padding: const EdgeInsets.symmetric(horizontal: 16.0),
            //   child: Column(
            //     crossAxisAlignment: CrossAxisAlignment.start,
            //     children: [
            //       const Text(
            //         'Catatan',
            //         style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            //       ),
            //       const SizedBox(height: 10),
            //       Container(
            //         width: double.infinity,
            //         padding: const EdgeInsets.all(16),
            //         decoration: BoxDecoration(
            //           color: const Color(0xFFFFFBE6), // Warna kuning muda
            //           borderRadius: BorderRadius.circular(10),
            //           border: const Border(
            //             left: BorderSide(
            //               color:
            //                   Color(0xFFFFCC00), // Garis kuning tebal di kiri
            //               width: 4,
            //             ),
            //           ),
            //         ),
            //         child: Row(
            //           crossAxisAlignment: CrossAxisAlignment.start,
            //           children: const [
            //             Icon(Icons.info_outline, color: Color(0xFFFFCC00)),
            //             SizedBox(width: 8),
            //             Expanded(
            //               child: Text(
            //                 'Meeting dengan klien pukul 14:00',
            //                 style: TextStyle(
            //                   fontSize: 16,
            //                 ),
            //               ),
            //             ),
            //           ],
            //         ),
            //       ),
            //     ],
            //   ),
            // ),

            // const SizedBox(height: 20),
            // --- Bagian Lokasi Kerja ---
            // Padding(
            //   padding: const EdgeInsets.symmetric(horizontal: 16.0),
            //   child: Column(
            //     crossAxisAlignment: CrossAxisAlignment.start,
            //     children: [
            //       const Text(
            //         'Lokasi Kerja',
            //         style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            //       ),
            //       const SizedBox(height: 10),
            //       const Text(
            //         'Kantor Pusat',
            //         style: TextStyle(fontSize: 16, fontWeight: FontWeight.w500),
            //       ),
            //       const SizedBox(height: 4),
            //       const Text(
            //         'Jl. Sudirman No. 123, Jakarta Pusat',
            //         style: TextStyle(fontSize: 14, color: Colors.grey),
            //       ),
            //       const SizedBox(height: 8),
            //       const Text(
            //         'Google Maps Platform rejected your request. The provided API key is invalid.',
            //         style: TextStyle(fontSize: 14, color: Colors.red),
            //       ),
            //     ],
            //   ),
            // ),

            // --- Bagian Peta/Lokasi ---
            // Padding(
            //   padding: const EdgeInsets.all(16.0),
            //   child: ElevatedButton.icon(
            //     onPressed: () {
            //       // Aksi saat tombol diklik (Buka di Google Maps)
            //     },
            //     icon: const Icon(Icons.send, size: 20),
            //     label: const Text(
            //       'Buka di Google Maps',
            //       style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
            //     ),
            //     style: ElevatedButton.styleFrom(
            //       backgroundColor:
            //           const Color(0xFF5E49F0), // Warna ungu seperti di gambar
            //       foregroundColor: Colors.white,
            //       minimumSize: const Size(double.infinity, 50), // Lebar penuh
            //       shape: RoundedRectangleBorder(
            //         borderRadius: BorderRadius.circular(10),
            //       ),
            //       elevation: 0,
            //     ),
            //   ),
            // ),

            const SizedBox(height: 15),
            // --- Bagian Catatan (diambil dari gambar pertama) ---
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Catatan',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 10),
                  // if (isLoadingDetail)
                  //   const CircularProgressIndicator() // Loading saat fetch detail
                  // else
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: const Color(0xFFFFFBE6),
                      border: const Border(
                        left: BorderSide(
                          color: Color(0xFFFFCC00),
                          width: 4,
                        ),
                      ),
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Icon(Icons.info_outline,
                            color: Color(0xFFFFCC00)),
                        SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            _getNoteText(),
                            style: TextStyle(
                                fontSize: 16,
                                color: Colors.black,
                                shadows: [
                                  Shadow(
                                      offset: Offset(0.5, 0.5),
                                      blurRadius: 1,
                                      color: Colors.white)
                                ]),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            // Catatan shift (kalau ada)
            if (shift.note != null && shift.note!.isNotEmpty)
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Catatan',
                      style:
                          TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 10),
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: const Color(0xFFFFFBE6),
                        borderRadius: BorderRadius.circular(10),
                        border: const Border(
                          left: BorderSide(
                            color: Color(0xFFFFCC00),
                            width: 4,
                          ),
                        ),
                      ),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Icon(Icons.info_outline,
                              color: Color(0xFFFFCC00)),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              shift.note!,
                              style: const TextStyle(fontSize: 16),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
      // --- Tombol Check In dan Ubah Jadwal (diambil dari gambar pertama) ---
      bottomSheet: Container(
          padding: const EdgeInsets.all(16),
          decoration: const BoxDecoration(
            color: Colors.white,
            boxShadow: [
              BoxShadow(
                color: Colors.black12,
                blurRadius: 10,
                offset: Offset(0, -5),
              ),
            ],
          ),
          child: ElevatedButton.icon(
            onPressed: (shift.exchangePending ||
                    shift.date.isBefore(DateTime.now()) ||
                    hasAttendance)
                ? null
                : () async {
                    // TODO: fungsi ubah jadwal
                    final result = await Navigator.push(
                      context,
                      MaterialPageRoute(
                          builder: (context) =>
                              ChangeShiftPage(selectedShift: shift)),
                    );
                    // jika result = true, artinya pertukaran berhasil diajukan
                    if (result == true) {
                      updateExchangePending(true);
                    }
                  },
            icon: const Icon(Icons.calendar_month, size: 20),
            label: Text(shift.exchangePending
                ? 'Menunggu Persetujuan...'
                : (shift.date.isBefore(DateTime.now()) || hasAttendance)
                    ? 'Tidak Dapat Diubah'
                    : 'Ubah Jadwal'),
            style: ElevatedButton.styleFrom(
              backgroundColor: (shift.exchangePending ||
                      shift.date.isBefore(DateTime.now()) ||
                      hasAttendance)
                  ? Colors.grey.shade400
                  : Colors.grey.shade700,
              foregroundColor: Colors.white,
              minimumSize: const Size(double.infinity, 50),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(10),
              ),
              elevation: 0,
            ),
          )

          // Row(
          //   children: [
          //     // Expanded(
          //     //   child: ElevatedButton.icon(
          //     //     onPressed: () {},
          //     //     icon: const Icon(Icons.check, size: 20),
          //     //     label: const Text('Check In'),
          //     //     style: ElevatedButton.styleFrom(
          //     //       backgroundColor: Colors.green, // Warna hijau
          //     //       foregroundColor: Colors.white,
          //     //       minimumSize: const Size(double.infinity, 50),
          //     //       shape: RoundedRectangleBorder(
          //     //         borderRadius: BorderRadius.circular(10),
          //     //       ),
          //     //     ),
          //     //   ),
          //     // ),
          //     // const SizedBox(width: 10),
          //     Expanded(
          //       child: ElevatedButton.icon(
          //         onPressed: () {},
          //         icon: const Icon(Icons.calendar_month, size: 20),
          //         label: const Text('Ubah Jadwal'),
          //         style: ElevatedButton.styleFrom(
          //           backgroundColor: Colors.grey.shade700, // Warna abu-abu gelap
          //           foregroundColor: Colors.white,
          //           minimumSize: const Size(double.infinity, 50),
          //           shape: RoundedRectangleBorder(
          //             borderRadius: BorderRadius.circular(10),
          //           ),
          //           elevation: 0,
          //         ),
          //       ),
          //     ),
          //   ],
          // ),
          ),
    );
  }

  // Helper widget untuk kartu Jam Masuk/Keluar
  Widget _buildTimeCard({
    required IconData icon,
    required String title,
    required String time,
    required Color color,
  }) {
    return Expanded(
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 5),
        padding: const EdgeInsets.symmetric(vertical: 20, horizontal: 10),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(10),
          boxShadow: [
            BoxShadow(
              color: Colors.grey.withOpacity(0.1),
              spreadRadius: 1,
              blurRadius: 5,
              offset: const Offset(0, 3),
            ),
          ],
        ),
        child: Column(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: color.withOpacity(0.1),
                shape: BoxShape.circle,
              ),
              child: Icon(icon, color: color, size: 24),
            ),
            const SizedBox(height: 10),
            Text(
              title,
              style: const TextStyle(fontSize: 14, color: Colors.grey),
            ),
            const SizedBox(height: 5),
            Text(
              time,
              style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
          ],
        ),
      ),
    );
  }

  // Helper widget untuk baris Detail Kerja
  Widget _buildDetailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5.0),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: <Widget>[
          Text(
            label,
            style: const TextStyle(fontSize: 16, color: Colors.grey),
          ),
          Text(
            value,
            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
          ),
        ],
      ),
    );
  }

  // Helper widget untuk item Tugas Hari Ini
  Widget _buildTaskItem(int number, String task) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(15),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(10),
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withOpacity(0.1),
            spreadRadius: 1,
            blurRadius: 5,
            offset: const Offset(0, 3),
          ),
        ],
      ),
      child: Row(
        children: [
          Container(
            width: 30,
            height: 30,
            decoration: BoxDecoration(
              color: const Color(0xFF5E49F0),
              shape: BoxShape.circle,
            ),
            alignment: Alignment.center,
            child: Text(
              '$number',
              style: const TextStyle(
                color: Colors.white,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
          const SizedBox(width: 15),
          Expanded(
            child: Text(
              task,
              style: const TextStyle(fontSize: 16),
            ),
          ),
        ],
      ),
    );
  }

  // Fungsi baru untuk menentukan teks catatan
  String _getNoteText() {
    if (shift.exchangePending &&
        partnerName != null &&
        partnerName!.isNotEmpty) {
      return 'PERTUKARAN SHIFT DENGAN $partnerName';
    } else if (shift.note != null && shift.note!.isNotEmpty) {
      return shift.note!;
    } else {
      return 'Tidak ada catatan';
    }
  }
}
