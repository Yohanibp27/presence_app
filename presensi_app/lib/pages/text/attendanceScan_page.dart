// // BUKAN INI FITUR SCANNERNYA
// import 'dart:convert';
// import 'package:flutter/material.dart';
// import 'package:qr_code_scanner/qr_code_scanner.dart';
// import 'package:geolocator/geolocator.dart';
// import 'package:http/http.dart' as http;
// import 'package:intl/intl.dart';

// class AttendanceScanPage extends StatefulWidget {
//   final int userId;
//   final String token;

//   const AttendanceScanPage({
//     super.key,
//     required this.userId,
//     required this.token,
//   });

//   @override
//   State<AttendanceScanPage> createState() => _AttendanceScanPageState();
// }

// class _AttendanceScanPageState extends State<AttendanceScanPage> {
//   final GlobalKey qrKey = GlobalKey(debugLabel: 'QR');
//   QRViewController? controller;
//   bool isLoading = false;
//   String message = "";

//   @override
//   void reassemble() {
//     super.reassemble();
//     if (controller != null) {
//       if (mounted) {
//         controller!.pauseCamera();
//         controller!.resumeCamera();
//       }
//     }
//   }

//   Future<void> _handleScan(String qrData) async {
//     if (isLoading) return;
//     setState(() {
//       isLoading = true;
//       message = "Memproses presensi...";
//     });

//     try {
//       // Minta izin lokasi
//       bool serviceEnabled = await Geolocator.isLocationServiceEnabled();
//       if (!serviceEnabled) {
//         setState(() => message = "Layanan lokasi tidak aktif");
//         return;
//       }

//       LocationPermission permission = await Geolocator.checkPermission();
//       if (permission == LocationPermission.denied) {
//         permission = await Geolocator.requestPermission();
//         if (permission == LocationPermission.denied) {
//           setState(() => message = "Izin lokasi ditolak");
//           return;
//         }
//       }

//       if (permission == LocationPermission.deniedForever) {
//         setState(
//             () => message = "Izin lokasi ditolak permanen, ubah di pengaturan");
//         return;
//       }

//       final position = await Geolocator.getCurrentPosition(
//           desiredAccuracy: LocationAccuracy.high);
//       final location = "${position.latitude},${position.longitude}";

//       // Kirim ke backend menggunakan AuthService.submitAttendance
//       // Asumsikan AuthService diimpor dan instance dibuat
//       // Jika tidak, ganti dengan http post langsung seperti di kode asli
//       // Untuk konsistensi, gunakan AuthService jika memungkinkan
//       // Di sini saya gunakan http post seperti kode asli, tapi sesuaikan dengan submitAttendance jika perlu

//       // Untuk menggunakan AuthService, pastikan AuthService diimpor
//       // final authService = AuthService();
//       // final result = await authService.submitAttendance(qrData, location);
//       // if (result['success'] == true) {
//       //   setState(() => message = result['message']);
//       //   Navigator.pop(context, true); // Pop dengan true jika sukses
//       // } else {
//       //   setState(() => message = result['message']);
//       // }

//       // Jika tetap menggunakan http post seperti kode asli:
//       // Kirim ke backend
//       final url = Uri.parse("http://192.168.1.6:3000/attendance/scan");
//       final res = await http.post(
//         url,
//         headers: {
//           "Content-Type": "application/json",
//           "Authorization": "Bearer ${widget.token}",
//         },
//         body: jsonEncode({
//           "userId": widget.userId,
//           "location": location,
//           "qrToken": qrData,
//         }),
//       );

//       if (res.statusCode == 200) {
//         final data = jsonDecode(res.body);
//         setState(() => message = data["msg"] ?? "Presensi berhasil!");
//         // await fetchTodayAttendance(); // 🔥 langsung update jam masuk/pulang

//         // Pop dengan true untuk menandai sukses
//         Navigator.pop(context, true);
//       } else {
//         final data = jsonDecode(res.body);
//         setState(() => message = data["msg"] ?? "Gagal melakukan presensi");
//       }
//     } catch (e) {
//       setState(() => message = "Terjadi kesalahan: $e");
//     } finally {
//       setState(() => isLoading = false);
//       await Future.delayed(const Duration(seconds: 3));
//       controller?.resumeCamera();

//       // // Jika gagal, resume camera tanpa pop
//       // if (message.contains("berhasil")) {
//       //   // Sudah pop di atas
//       // } else {
//       //   await Future.delayed(const Duration(seconds: 3));
//       //   controller?.resumeCamera();
//       // }
//     }
//   }

//   @override
//   void dispose() {
//     controller?.dispose();
//     super.dispose();
//   }

//   @override
//   Widget build(BuildContext context) {
//     return Scaffold(
//       backgroundColor: Colors.blue[50],
//       appBar: AppBar(
//         title: const Text("Scan QR Presensi BUKAN INI YAA"),
//         backgroundColor: const Color(0xFF6F34FA),
//       ),
//       body: Column(
//         mainAxisAlignment: MainAxisAlignment.center,
//         children: [
//           Expanded(
//             flex: 4,
//             child: Padding(
//               padding: const EdgeInsets.all(16),
//               child: QRView(
//                 key: qrKey,
//                 onQRViewCreated: (ctrl) {
//                   controller = ctrl;
//                   ctrl.scannedDataStream.listen((scanData) {
//                     ctrl.pauseCamera();
//                     _handleScan(scanData.code ?? "");
//                   });
//                 },
//               ),
//             ),
//           ),
//           Expanded(
//             flex: 2,
//             child: Column(
//               mainAxisAlignment: MainAxisAlignment.center,
//               children: [
//                 if (isLoading)
//                   const CircularProgressIndicator(color: Colors.blue),
//                 const SizedBox(height: 12),
//                 if (message.isNotEmpty)
//                   Container(
//                     margin: const EdgeInsets.symmetric(horizontal: 20),
//                     padding: const EdgeInsets.all(12),
//                     decoration: BoxDecoration(
//                       color: message.contains("berhasil")
//                           ? Colors.green[100]
//                           : Colors.red[100],
//                       borderRadius: BorderRadius.circular(12),
//                     ),
//                     child: Text(
//                       message,
//                       textAlign: TextAlign.center,
//                       style: TextStyle(
//                         color: message.contains("berhasil")
//                             ? Colors.green[800]
//                             : Colors.red[800],
//                         fontWeight: FontWeight.w500,
//                       ),
//                     ),
//                   ),
//                 const SizedBox(height: 12),
//                 ElevatedButton.icon(
//                   icon: const Icon(Icons.arrow_back),
//                   label: const Text("Kembali"),
//                   style: ElevatedButton.styleFrom(
//                     backgroundColor: Colors.blue[700],
//                     foregroundColor: Colors.white,
//                     shape: RoundedRectangleBorder(
//                       borderRadius: BorderRadius.circular(10),
//                     ),
//                     padding: const EdgeInsets.symmetric(
//                         horizontal: 40, vertical: 14),
//                   ),
//                   onPressed: () => Navigator.pop(context),
//                 ),
//               ],
//             ),
//           ),
//         ],
//       ),
//     );
//   }
// }


//   // Future<void> fetchTodayAttendance() async {
//   //   try {
//   //     final url = Uri.parse(
//   //         "http://192.168.1.6:3000/attendances/user/${widget.userId}");
//   //     final res = await http.get(
//   //       url,
//   //       headers: {
//   //         "Content-Type": "application/json",
//   //         "Authorization": "Bearer ${widget.token}",
//   //       },
//   //     );

//   //     if (res.statusCode == 200) {
//   //       final List data = jsonDecode(res.body);
//   //       final todayStr = DateFormat('yyyy-MM-dd').format(DateTime.now());
//   //       final todayRecord = data.firstWhere(
//   //         (e) => e['date'] == todayStr,
//   //         orElse: () => null,
//   //       );

//   //       if (todayRecord != null) {
//   //         setState(() {
//   //           checkInTime = todayRecord['checkIn'] ?? '';
//   //           checkOutTime = todayRecord['checkOut'] ?? '';
//   //         });
//   //       }
//   //     }
//   //   } catch (e) {
//   //     print("Error fetching today's attendance: $e");
//   //   }
//   // }
