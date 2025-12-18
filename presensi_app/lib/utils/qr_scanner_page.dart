// FITUR CAMERA SCANNER
import 'package:flutter/material.dart';
import 'package:qr_code_scanner/qr_code_scanner.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:intl/intl.dart';
import 'package:geolocator/geolocator.dart';
import '../services/auth_service.dart';

class QrScannerPage extends StatefulWidget {
  const QrScannerPage({Key? key}) : super(key: key);

  @override
  State<QrScannerPage> createState() => _QrScannerPageState();
}

class _QrScannerPageState extends State<QrScannerPage> {
  final GlobalKey qrKey = GlobalKey(debugLabel: 'QR');
  QRViewController? controller;
  bool scanned = false;
  bool isLoading = false;
  final storage = const FlutterSecureStorage();
  final authService = AuthService();

  @override
  void dispose() {
    controller?.dispose();
    super.dispose();
  }

  Future<String?> _getCurrentLocation() async {
    bool serviceEnabled;
    LocationPermission permission;

    // Cek service GPS
    serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) {
      return null; // GPS mati
    }

    permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
      if (permission == LocationPermission.denied) {
        return null; // izin ditolak
      }
    }

    if (permission == LocationPermission.deniedForever) {
      return null; // izin ditolak permanen
    }

    Position position = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high);
    return '${position.latitude},${position.longitude}';
  }

  // tanpa panggil auth service
  // Future<void> _submitAttendance(String qrData) async {
  //   try {
  //     setState(() => isLoading = true);
  //     print("🔹 QR scanned: $qrData");
  //     // Ambil token
  //     final token = await storage.read(key: 'token');
  //     if (token == null) {
  //       ScaffoldMessenger.of(context).showSnackBar(
  //         const SnackBar(
  //             content: Text('Token tidak ditemukan, silakan login ulang')),
  //       );
  //       return;
  //     }
  //     // QR berisi userId
  //     final uri = Uri.tryParse(qrData);
  //     final userId = uri?.queryParameters['userId'];
  //     if (userId == null) {
  //       ScaffoldMessenger.of(context).showSnackBar(
  //         const SnackBar(content: Text('QR Code tidak valid')),
  //       );
  //       return;
  //     }
  //     // Ambil lokasi
  //     String? location = await _getCurrentLocation();
  //     if (location == null) {
  //       location = 'Unknown';
  //     }
  //     // Cek apakah sudah pernah presensi hari ini
  //     final now = DateTime.now();
  //     final today = DateFormat('yyyy-MM-dd').format(now);
  //     // Ambil daftar presensi dari backend
  //     final historyResponse = await http.get(
  //       Uri.parse('http://192.168.1.4:3000/attendances/user/$userId'),
  //       headers: {'Authorization': 'Bearer $token'},
  //     );
  //     bool alreadyCheckedIn = false;
  //     if (historyResponse.statusCode == 200) {
  //       final List<dynamic> data = jsonDecode(historyResponse.body);
  //       // Cek apakah ada presensi di tanggal hari ini
  //       alreadyCheckedIn = data
  //           .any((item) => item['date'] == today && item['checkIn'] != null);
  //     }
  //     // Siapkan body request
  //     Map<String, dynamic> body = {
  //       'userId': userId,
  //     };
  //     if (alreadyCheckedIn) {
  //       // Kalau sudah presensi masuk → berarti ini presensi pulang
  //       body['checkOutLocation'] = location;
  //     } else {
  //       // Kalau belum → berarti ini presensi masuk
  //       body['checkInLocation'] = location;
  //     }
  //     // Kirim ke backend
  //     final response = await http.post(
  //       Uri.parse('http://192.168.1.4:3000/attendances'),
  //       headers: {
  //         'Authorization': 'Bearer $token',
  //         'Content-Type': 'application/json',
  //       },
  //       body: jsonEncode(body),
  //     );
  //     // // Kirim ke backend (tanpa date/checkIn karena backend sudah handle otomatis)
  //     // final response = await http.post(
  //     //   Uri.parse('http://192.168.1.4:3000/attendances'),
  //     //   headers: {
  //     //     'Authorization': 'Bearer $token',
  //     //     'Content-Type': 'application/json',
  //     //   },
  //     //   body: jsonEncode({
  //     //     'userId': userId,
  //     //     'checkInLocation': location,
  //     //   }),
  //     // );
  //     print("Status code: ${response.statusCode}");
  //     print("Isi response body: ${response.body}");
  //     final responseData = jsonDecode(response.body);
  //     // Tampilkan hasil dari backend
  //     if (response.statusCode == 201 || response.statusCode == 200) {
  //       ScaffoldMessenger.of(context).showSnackBar(
  //         SnackBar(
  //             content: Text(responseData['message'] ?? 'Presensi berhasil')),
  //       );
  //     } else {
  //       ScaffoldMessenger.of(context).showSnackBar(
  //         SnackBar(
  //             content:
  //                 Text(responseData['message'] ?? 'Gagal melakukan presensi')),
  //       );
  //     }
  //   } catch (e) {
  //     ScaffoldMessenger.of(context).showSnackBar(
  //       SnackBar(content: Text('Error: $e')),
  //     );
  //   } finally {
  //     setState(() => isLoading = false);
  //     // controller?.resumeCamera();
  //     await controller?.pauseCamera();
  //     controller?.dispose();
  //     if (mounted) Navigator.pop(context);
  //     scanned = false; // reset supaya bisa scan lagi jika mau
  //   }
  // }
  // panggil auth service
  // Future<void> _submitAttendance(String qrData) async {
  //   setState(() => isLoading = true);
  //   // Ambil lokasi real
  //   final location = await _getCurrentLocation() ?? "Lokasi tidak ditemukan";
  //   final result = await authService.submitAttendance(qrData, location);
  //   ScaffoldMessenger.of(context).showSnackBar(
  //     SnackBar(content: Text(result['message'] ?? '')),
  //   );
  //   setState(() => isLoading = false);
  //   await controller?.pauseCamera();
  //   controller?.dispose();
  //   // if (mounted) Navigator.pop(context, true);
  //   if (mounted) {
  //     Navigator.pop(context, {
  //       'success': result['success'] ?? true,
  //       'checkInTime': DateFormat('HH:mm').format(DateTime.now()),
  //       'checkOutTime': DateFormat('HH:mm').format(DateTime.now()),
  //     });
  //   }
  // }

  // panggil auth service
  Future<void> _submitAttendance(String qrData) async {
    setState(() => isLoading = true);
    // Ambil lokasi real
    final location = await _getCurrentLocation() ?? "Lokasi tidak ditemukan";

    // Ambil data user untuk employmentType dan shiftAssignments
    final profileData = await authService.getProfile();
    String employmentType = "";
    List<dynamic> shiftAssignments = [];
    if (profileData != null && profileData['data'] != null) {
      final userData = profileData['data'];
      employmentType = userData['employmentType'] ?? "";
      shiftAssignments = userData['shiftAssignments'] ?? [];
    }

    final result = await authService.submitAttendance(
        qrData, location, employmentType, shiftAssignments);

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(result['message'] ?? '')),
    );

    setState(() => isLoading = false);
    await controller?.pauseCamera();
    controller?.dispose();
    // if (mounted) Navigator.pop(context, true);
    if (mounted) {
      Navigator.pop(context, {
        'success': result['success'] ?? true,
        'checkInTime': DateFormat('HH:mm').format(DateTime.now()),
        'checkOutTime': DateFormat('HH:mm').format(DateTime.now()),
      });
    }
  }

  // KETIKA USER TIDAK MELAKUKAN PRESENSI DAN SUDAH MELEWATI JAM KERJA/SHIFTNYA MAKA TOMBOL PRESENSI DISABLE KARNA MENANDAKAN PRESENSI HARI INI SUDAH SELESAI WALAUPUN STATUSNYA TIDAK MELAKUKAN ATAU HADIR

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Scan QR Presensi'),
        backgroundColor: const Color(0xFF6F34FA),
      ),
      body: Stack(
        children: [
          QRView(
            key: qrKey,
            onQRViewCreated: (ctrl) {
              controller = ctrl;
              ctrl.scannedDataStream.listen((scanData) {
                if (!scanned) {
                  scanned = true; // hanya sekali scan
                  _submitAttendance(scanData.code ?? '');
                }
              });
            },
            overlay: QrScannerOverlayShape(
              borderColor: Colors.purple,
              borderRadius: 10,
              borderLength: 30,
              borderWidth: 10,
              cutOutSize: 250,
            ),
          ),
          if (isLoading)
            Container(
              color: Colors.black54,
              child: const Center(
                child: CircularProgressIndicator(color: Colors.white),
              ),
            ),
        ],
      ),
    );
  }
}
