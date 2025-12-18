import 'dart:convert';
import 'package:dio/dio.dart';
import 'package:http/http.dart' as http;
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:intl/intl.dart';
import '../models/user_activity.dart';

final dio = Dio();

class AuthService {
  final storage = const FlutterSecureStorage();
  final String localIp = "http://192.168.1.7:3000"; // ip laptop
  final String emulatorIp = "http://10.0.2.2:3000"; // ip emulators
  final String baseUrl =
      "http://192.168.1.7:3000"; // untuk emulator Android ganti localhost

  // Login
  Future<Map<String, dynamic>> login(String nip, String password) async {
    final response = await http.post(
      Uri.parse("$baseUrl/login"),
      headers: {"Content-Type": "application/json"},
      body: jsonEncode({"nip": nip, "password": password, "device": "mobile"}),
    );
    print("STATUS: ${response.statusCode}");
    print("BODY: ${response.body}");

    final data = jsonDecode(response.body);

    if (response.statusCode == 200) {
      await storage.write(key: "token", value: data["accessToken"]);
      await storage.write(key: "status", value: data["user"]["status"]);
      await storage.write(key: "limited", value: data["limited"].toString());
      await storage.write(
          key: "nip", value: data["user"]["nip"]); // simpan nip juga
      return {
        "success": true,
        "status": data["user"]["status"],
        "limited": data["limited"],
        "message": data["message"]
      };
    } else {
      // untuk status 403, 400, 404, dll
      return {
        "success": false,
        "message": data["message"] ?? "Login gagal",
      };
    }
  }

  Future<String?> getStoredNip() async {
    return await storage.read(key: 'nip');
  }

  Future<String?> getUserRole() async {
    // return await storage.read(key: 'status'); // admin/supervisor/tenaga_medis
    String? user = await storage.read(key: 'user');
    if (user == null) return null;

    final data = jsonDecode(user);
    return data['roleId'];
  }

  // Stay Logged In
  Future<Map<String, dynamic>> stayLoggedIn(String token) async {
    final response = await http.get(
      Uri.parse("$baseUrl/stay"),
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer $token",
      },
    );

    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      throw Exception("Sesi tidak valid: ${response.body}");
    }
  }

  // Get profile (endpoint pakai middleware verifyToken)
  Future<Map<String, dynamic>?> getProfile() async {
    String? token = await storage.read(key: "token");
    if (token == null) {
      print("PROFILE FAIL: No token stored.");
      return null;
    }

    try {
      final response = await http.get(
        Uri.parse("$baseUrl/stay"),
        headers: {
          "Authorization": "Bearer $token",
          "Content-Type": "application/json"
        },
      );
      print("PROFILE RESPONSE STATUS: ${response.statusCode}");
      if (response.statusCode != 200) {
        print("PROFILE FAIL BODY: ${response.body}");
      }

      if (response.statusCode == 200) {
        return jsonDecode(response.body);
      } else {
        return null;
      }
    } catch (e) {
      print("PROFILE ERROR: $e");
      return null;
    }
  }

  // FORGOT PASSWORD
  Future<void> forgotPassword(String email) async {
    final response = await dio.post(
      '$baseUrl/forgot-password',
      data: {'email': email},
    );

    if (response.statusCode != 200) {
      throw Exception(response.data['message'] ?? 'Gagal mengirim email reset');
    }
  }

  // RESET PASSWORD (KIRIM LINK KE EMAIL)
  Future<void> resetPassword(String token, String newPassword) async {
    final response = await dio.post(
      '$baseUrl/reset-password',
      data: {
        'token': token,
        'password': newPassword,
      },
    );

    if (response.statusCode != 200) {
      throw Exception(response.data['message'] ?? 'Gagal reset password');
    }
  }

  // LOGOUT
  Future<void> logout() async {
    // Tambahkan panggilan API logout jika server membutuhkannya
    // try {
    //   await http.delete(Uri.parse("$baseUrl/logout"), headers: {
    //     "Authorization": "Bearer ${await storage.read(key: "token")}"
    //   });
    // } catch (_) {}
    await storage.delete(key: "token");
  }

  // SCAN QR CODE PRESENSI
  Future<Map<String, dynamic>> submitAttendance(String qrData, String location,
      String employmentType, List<dynamic> shiftAssignments) async {
    try {
      print("🔹 QR scanned: $qrData");
      print("📍 Location: $location");

      final token = await storage.read(key: 'token');
      if (token == null) {
        return {
          "success": false,
          "message": "Token tidak ditemukan, silakan login ulang"
        };
      }
      // Ambil userId dari QR
      final uri = Uri.tryParse(qrData);
      final userId = uri?.queryParameters['userId'];
      if (userId == null) {
        return {"success": false, "message": "QR Code tidak valid"};
      }

      final now = DateTime.now();
      final today = DateFormat('yyyy-MM-dd').format(now);
      print("TANGGAL HARI INI: $today");

      // Validasi untuk user Shift: Cek apakah ada shift hari ini
      if (employmentType == "Shift") {
        if (shiftAssignments.isEmpty) {
          return {
            "success": false,
            "message": "Tidak ada jadwal shift yang tersedia"
          };
        }
        bool hasShiftToday =
            shiftAssignments.any((shift) => shift['date'] == today);
        if (!hasShiftToday) {
          return {
            "success": false,
            "message": "Tidak ada jadwal shift hari ini"
          };
        }
      }

      // Cek apakah sudah presensi hari ini
      final historyResponse = await http.get(
        Uri.parse('$baseUrl/attendances/user/$userId'),
        headers: {'Authorization': 'Bearer $token'},
      );

      bool alreadyCheckedIn = false;
      if (historyResponse.statusCode == 200) {
        final List<dynamic> data = jsonDecode(historyResponse.body);
        // alreadyCheckedIn = data
        //     .any((item) => item['date'] == today && item['checkIn'] != null);

        // FIX: cek IN + belum OUT
        alreadyCheckedIn = data.any((item) =>
            item['date'] == today &&
            item['checkIn'] != null &&
            item['checkOut'] == null);
      }

      // Body request
      Map<String, dynamic> body = {'userId': userId};

      if (alreadyCheckedIn) {
        print("📍 Sudah check-in sebelumnya → check-out sekarang");
        body['checkOutLocation'] = location;
      } else {
        print("📍 Belum check-in hari ini → check-in sekarang");
        body['checkInLocation'] = location;
      }

      // Kirim ke backend
      final response = await http.post(
        Uri.parse('$baseUrl/attendances'),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
        body: jsonEncode(body),
      );

      print("📡 STATUS: ${response.statusCode}");
      print("📦 BODY: ${response.body}");
      print("📅 alreadyCheckedIn = $alreadyCheckedIn");
      print("📦 BODY TERKIRIM: $body");

      final responseData = jsonDecode(response.body);

      if (response.statusCode == 200 || response.statusCode == 201) {
        return {
          "success": true,
          "message": responseData['message'] ?? 'Presensi berhasil',
        };
      } else {
        return {
          "success": false,
          "message": responseData['message'] ?? 'Gagal melakukan presensi',
        };
      }
    } catch (e) {
      print("Error presensi: $e");
      return {"success": false, "message": "Terjadi kesalahan: $e"};
    }
  }

  // Future<Map<String, dynamic>> submitAttendance(
  //   String qrData,
  //   String location,
  //   String employmentType,
  //   List<dynamic> shiftAssignments,
  // ) async {
  //   try {
  //     print("🔹 QR scanned: $qrData");
  //     print("📍 Location: $location");
  //     final token = await storage.read(key: 'token');
  //     if (token == null) {
  //       return {
  //         "success": false,
  //         "message": "Token tidak ditemukan, silakan login ulang"
  //       };
  //     }
  //     final uri = Uri.tryParse(qrData);
  //     final userId = uri?.queryParameters['userId'];
  //     if (userId == null) {
  //       return {"success": false, "message": "QR Code tidak valid"};
  //     }
  //     // Gunakan waktu server-like (WIB) supaya konsisten dengan backend
  //     final now = DateTime.now().toUtc().add(const Duration(hours: 7));
  //     final today = DateFormat('yyyy-MM-dd').format(now);
  //     print("DEBUG local today (WIB): $today");
  //     // Validasi untuk user Shift: Cek apakah ada shift hari ini
  //     if (employmentType == "Shift") {
  //       if (shiftAssignments.isEmpty) {
  //         return {
  //           "success": false,
  //           "message": "Tidak ada jadwal shift yang tersedia"
  //         };
  //       }
  //       bool hasShiftToday = shiftAssignments
  //           .any((shift) => (shift['date']?.toString() ?? '') == today);
  //       if (!hasShiftToday) {
  //         return {
  //           "success": false,
  //           "message": "Tidak ada jadwal shift hari ini"
  //         };
  //       }
  //     }
  //     // Ambil history presensi user
  //     final historyResponse = await http.get(
  //       Uri.parse('$baseUrl/attendances/user/$userId'),
  //       headers: {'Authorization': 'Bearer $token'},
  //     );
  //     bool alreadyCheckedIn = false;
  //     if (historyResponse.statusCode == 200) {
  //       final dynamic parsed = jsonDecode(historyResponse.body);
  //       // parsed mungkin berupa List atau Map{'data': [...]}
  //       List<dynamic> dataList = [];
  //       if (parsed is List) {
  //         dataList = parsed;
  //       } else if (parsed is Map && parsed.containsKey('data')) {
  //         dataList = parsed['data'] as List<dynamic>;
  //       } else {
  //         // unexpected format - log dan fallback ke []
  //         print(
  //             "WARN: format historyResponse tidak terduga: ${historyResponse.body}");
  //         dataList = [];
  //       }
  //       print("DEBUG - attendance history raw: $dataList");
  //       // Robust check: parse tanggal dari setiap item menjadi yyyy-MM-dd lalu bandingkan,
  //       // dan pastikan checkIn != null && checkOut == null
  //       alreadyCheckedIn = dataList.any((item) {
  //         try {
  //           final rawDate = item['date']?.toString() ?? '';
  //           DateTime parsedDate;
  //           // coba parsing ISO; kalau gagal, coba substring tanggal
  //           if (rawDate.contains('T')) {
  //             parsedDate = DateTime.tryParse(rawDate)
  //                     ?.toUtc()
  //                     .add(const Duration(hours: 7)) ??
  //                 DateTime(1970);
  //           } else {
  //             // jika format 'YYYY-MM-DD'
  //             parsedDate = DateTime.tryParse(rawDate) ?? DateTime(1970);
  //           }
  //           final itemDateStr = DateFormat('yyyy-MM-dd').format(parsedDate);
  //           final hasCheckIn = item['checkIn'] != null &&
  //               item['checkIn'].toString().trim().isNotEmpty;
  //           final hasCheckOut = item['checkOut'] != null &&
  //               item['checkOut'].toString().trim().isNotEmpty;
  //           final match = itemDateStr == today && hasCheckIn && !hasCheckOut;
  //           if (match) {
  //             print("DEBUG - matched pending checkin item: $item");
  //           }
  //           return match;
  //         } catch (e) {
  //           print("DEBUG - failed to parse attendance item: $item -> $e");
  //           return false;
  //         }
  //       });
  //     } else {
  //       print(
  //           "WARN - failed to fetch history: ${historyResponse.statusCode} ${historyResponse.body}");
  //     }
  //     print("📅 alreadyCheckedIn = $alreadyCheckedIn");
  //     // Prepare body
  //     Map<String, dynamic> body = {'userId': userId};
  //     if (alreadyCheckedIn) {
  //       print("📍 Sudah check-in sebelumnya → akan mengirim checkOutLocation");
  //       body['checkOutLocation'] = location;
  //     } else {
  //       print("📍 Belum check-in hari ini → akan mengirim checkInLocation");
  //       body['checkInLocation'] = location;
  //     }
  //     // Kirim ke backend
  //     final response = await http.post(
  //       Uri.parse('$baseUrl/attendances'),
  //       headers: {
  //         'Authorization': 'Bearer $token',
  //         'Content-Type': 'application/json',
  //       },
  //       body: jsonEncode(body),
  //     );
  //     print("📡 STATUS: ${response.statusCode}");
  //     print("📦 BODY: ${response.body}");
  //     print("📦 BODY TERKIRIM: $body");
  //     final responseData = jsonDecode(response.body);
  //     if (response.statusCode == 200 || response.statusCode == 201) {
  //       return {
  //         "success": true,
  //         "message": responseData['message'] ?? 'Presensi berhasil',
  //       };
  //     } else {
  //       return {
  //         "success": false,
  //         "message": responseData['message'] ?? 'Gagal melakukan presensi',
  //       };
  //     }
  //   } catch (e) {
  //     print("Error presensi: $e");
  //     return {"success": false, "message": "Terjadi kesalahan: $e"};
  //   }
  // }

  // LIST PRESENSI
  Future<List<dynamic>> getMyAttendances(String nip) async {
    String? token = await storage.read(key: "token");
    if (token == null) {
      print("ATTENDANCE FAIL: No token stored.");
      return [];
    }

    try {
      final response = await http.get(
        // Uri.parse("$baseUrl/attendances/search?nip=$nip")
        Uri.parse("$baseUrl/attendances/search?q=$nip"),
        headers: {
          "Authorization": "Bearer $token",
          "Content-Type": "application/json"
        },
      );
      print("ATTENDANCE RESPONSE STATUS: ${response.statusCode}");
      print("ATTENDANCE RESPONSE BODY: ${response.body}");

      if (response.statusCode == 200) {
        final Map<String, dynamic> result = jsonDecode(response.body);
        return result['data'] ?? [];
      } else {
        print("Failed to fetch attendance: ${response.body}");
        return [];
      }
    } catch (e) {
      print("Error fetching attendance: $e");
      return [];
    }
  }

  //  AMBIL WORK SHIFT
  Future<List<dynamic>> getWorkSchedules() async {
    try {
      final token = await storage.read(key: 'token');
      final response = await http.get(
        Uri.parse('$baseUrl/workshifts'),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );

      if (response.statusCode == 200) {
        final jsonData = jsonDecode(response.body);
        return jsonData['data'];
      } else {
        print('Error fetching work schedules: ${response.statusCode}');
        return [];
      }
    } catch (e) {
      print('Exception fetching work schedules: $e');
      return [];
    }
  }

  // AMBIL SHIFT ASSIGMENT (user dengan type user = shift)
  Future<List<dynamic>> getShiftAssigments(int userId) async {
    try {
      final token = await storage.read(key: "token");
      final response =
          await http.get(Uri.parse('$baseUrl/shifts/user/$userId'), headers: {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
      });
      if (response.statusCode == 200) {
        final jsonData = jsonDecode(response.body);
        return jsonData['data'];
      } else {
        print("Error fetching shift assignments: ${response.statusCode}");
        return [];
      }
    } catch (e) {
      print("Error fetching shift assignments: $e");
      return [];
    }
  }

  // AMBIL DETAIL SHIFT ASSIGMENT
  Future<Map<String, dynamic>?> getShiftDetail(int shiftAssignmentId) async {
    try {
      final token = await storage.read(key: 'token');
      if (token == null) return null;

      final response = await http.get(
        Uri.parse('$baseUrl/shifts/user/$shiftAssignmentId'),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );

      if (response.statusCode == 200) {
        final jsonData = jsonDecode(response.body);
        return jsonData['data'];
      } else {
        print('Error getShiftDetail: ${response.statusCode}');
        return null;
      }
    } catch (e) {
      print('Exception getShiftDetail: $e');
      return null;
    }
  }

  // UBAH PROFIL & PASSWORD USER
  Future<Map<String, dynamic>> updateUser({
    required int userId,
    // String? fullName,
    String? firstName,
    String? middleName,
    String? lastName,
    String? phone,
    String? email,
    String? newPassword,
    String? currentPassword,
  }) async {
    final token = await storage.read(key: 'token');
    if (token == null) {
      return {'success': false, 'message': 'Token tidak ditemukan'};
    }

    // List<String> nameParts = fullName?.trim().split(' ') ?? [];
    // String firstName = nameParts.isNotEmpty ? nameParts[0] : '';
    // String middleName = nameParts.length > 2
    //     ? nameParts.sublist(1, nameParts.length - 1).join(' ')
    //     : '';
    // String lastName = nameParts.length > 1 ? nameParts.last : '';

    try {
      final response = await http.put(
        Uri.parse('$baseUrl/users/$userId'),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
        body: jsonEncode({
          // 'firstName': fullName?.split(' ').first ?? '',
          // 'middleName':
          //     fullName?.split(' ').length == 3 ? fullName!.split(' ')[1] : '',
          // 'lastName': fullName?.split(' ').last ?? '',
          // 'phone': phone,
          // if (newPassword != null) 'password': newPassword,

          'firstName': firstName,
          'middleName': middleName,
          'lastName': lastName,
          if (email != null) 'email': email,
          if (phone != null) 'phone': phone,
          if (newPassword != null) 'password': newPassword,
          if (currentPassword != null) 'currentPassword': currentPassword,
        }),
      );

      print('UPDATE PROFILE RESPONSE: ${response.statusCode}');
      print('BODY: ${response.body}');

      if (response.statusCode == 200) {
        return {'success': true, 'message': 'Profil berhasil diupdate'};
      } else {
        final error = jsonDecode(response.body);
        return {
          'success': false,
          'message': error['message'] ?? 'Gagal memperbarui profil'
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Terjadi kesalahan: $e'};
    }
  }

  // AMBIL DAFTAR SHIFT KARYAWAN LAIN DAN SHIFT DIRINYA YANG AKAN DITUKAR
  Future<List<dynamic>> getEmployeesForExchange(int shiftId) async {
    try {
      final token = await storage.read(key: "token");
      if (token == null) return [];

      final response = await http.get(
        Uri.parse(
            // "$baseUrl/shifts/exchange-options?shiftId=$shiftAssignmentId"
            "$baseUrl/shifts/exchange-options?shiftId=$shiftId"),
        headers: {
          "Authorization": "Bearer $token",
          "Content-Type": "application/json",
        },
      );

      print("EXCHANGE OPTIONS STATUS: ${response.statusCode}");
      print("EXCHANGE OPTIONS BODY: ${response.body}");

      if (response.statusCode == 200) {
        final jsonData = jsonDecode(response.body);
        return jsonData["data"] ?? [];
      } else {
        return [];
      }
    } catch (e) {
      print("Error getEmployeesForExchange: $e");
      return [];
    }
  }

  // AMBIL TOKEN
  Future<String?> getToken() async {
    return await storage.read(key: "token");
  }

  // SUBMIT PERMINTAAN TUKAR SHIFT
  Future<bool> submitExchangeRequest({
    required int requesterId,
    required int requestShiftId,
    required int partnerId,
    required int partnerShiftId,
    required String reason,
  }) async {
    try {
      final token = await getToken();
      if (token == null) return false;

      print("🔥 REQUEST BODY:");
      print({
        "requesterId": requesterId,
        "requesterShiftId": requestShiftId,
        "partnerId": partnerId,
        "partnerShiftId": partnerShiftId,
        "reason": reason,
      });

      final response = await http.post(
        Uri.parse("$baseUrl/shift-exchanges/request"),
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer $token",
        },
        body: jsonEncode({
          "requesterId": requesterId,
          "requesterShiftId": requestShiftId,
          "partnerId": partnerId,
          "partnerShiftId": partnerShiftId,
          "reason": reason,
        }),
      );

      if (response.statusCode == 200 || response.statusCode == 201) {
        return true;
      } else {
        print("Error submitExchange: ${response.body}");
        return false;
      }
    } catch (e) {
      print("Submit exchange error: $e");
      return false;
    }
  }

  // AMBIL AKTIFITAS USER
  Future<List<UserActivity>> fetchUserActivities() async {
    String? token = await storage.read(key: 'token');
    if (token == null) return [];

    final response = await http.get(
      Uri.parse('$baseUrl/activities/me/filtered'),
      headers: {
        "Authorization": "Bearer $token",
        "Content-Type": "application/json"
      },
    );

    if (response.statusCode == 200) {
      final jsonMap = jsonDecode(response.body) as Map<String, dynamic>;
      final List<dynamic> jsonList = jsonMap['data'] ?? [];

      return jsonList.map((j) => UserActivity.fromJson(j)).toList();
    }

    return [];
  }

  Future<int?> getUserId() async {
    String? user = await storage.read(key: 'user'); // atau dari profile API
    if (user == null) return null;

    final data = jsonDecode(user);
    return data['id'];
  }
}


  // Future<List<UserActivity>> fetchUserActivities() async {
  //   final token = await storage.read(key: "token");
  //   if (token == null) {
  //     throw Exception("Token tidak ditemukan");
  //   }
  //   final response = await http.get(
  //     Uri.parse('$baseUrl/activities/me'),
  //     headers: {"Authorization": "Bearer $token"},
  //   );
  //   if (response.statusCode != 200) {
  //     throw Exception("Failed to load activities: ${response.body}");
  //   }
  //   final jsonData = json.decode(response.body);
  //   final List list = jsonData['data'];
  //   return list.map((e) => UserActivity.fromJson(e)).toList();
  // }
  

  // List<UserActivity> filterByRole(List<UserActivity> activities, String? role) {
  //   if (role == null) return activities;
  //   // Admin & Supervisor tidak boleh melihat aktivitas pengajuan shift
  //   if (role == "Admin" || role == "Supervisor") {
  //     return activities.where((a) {
  //       return a.type != "shift_submission" &&
  //           a.type != "shift_approved" &&
  //           a.type != "shift_rejected";
  //     }).toList();
  //   }
  //   // Tenaga medis: tampilkan semua aktivitas
  //   return activities;
  // }

// SCAN QR CODE PRESENSI TANPA EMPLOYMENT SHIFT
  // Future<Map<String, dynamic>> submitAttendance(
  //     String qrData, String location) async {
  //   try {
  //     print("🔹 QR scanned: $qrData");
  //     print("📍 Location: $location");
  //     final token = await storage.read(key: 'token');
  //     if (token == null) {
  //       return {
  //         "success": false,
  //         "message": "Token tidak ditemukan, silakan login ulang"
  //       };
  //     }
  //     // Ambil userId dari QR
  //     final uri = Uri.tryParse(qrData);
  //     final userId = uri?.queryParameters['userId'];
  //     if (userId == null) {
  //       return {"success": false, "message": "QR Code tidak valid"};
  //     }
  //     final now = DateTime.now();
  //     final today = DateFormat('yyyy-MM-dd').format(now);
  //     // Cek apakah sudah presensi hari ini
  //     final historyResponse = await http.get(
  //       Uri.parse('$baseUrl/attendances/user/$userId'),
  //       headers: {'Authorization': 'Bearer $token'},
  //     );
  //     bool alreadyCheckedIn = false;
  //     if (historyResponse.statusCode == 200) {
  //       final List<dynamic> data = jsonDecode(historyResponse.body);
  //       alreadyCheckedIn = data
  //           .any((item) => item['date'] == today && item['checkIn'] != null);
  //     }
  //     // Body request
  //     Map<String, dynamic> body = {'userId': userId};
  //     if (alreadyCheckedIn) {
  //       body['checkOutLocation'] = location;
  //     } else {
  //       body['checkInLocation'] = location;
  //     }
  //     // Kirim ke backend
  //     final response = await http.post(
  //       Uri.parse('$baseUrl/attendances'),
  //       headers: {
  //         'Authorization': 'Bearer $token',
  //         'Content-Type': 'application/json',
  //       },
  //       body: jsonEncode(body),
  //     );
  //     print("📡 STATUS: ${response.statusCode}");
  //     print("📦 BODY: ${response.body}");
  //     final responseData = jsonDecode(response.body);
  //     if (response.statusCode == 200 || response.statusCode == 201) {
  //       return {
  //         "success": true,
  //         "message": responseData['message'] ?? 'Presensi berhasil',
  //       };
  //     } else {
  //       return {
  //         "success": false,
  //         "message": responseData['message'] ?? 'Gagal melakukan presensi',
  //       };
  //     }
  //   } catch (e) {
  //     print("Error presensi: $e");
  //     return {"success": false, "message": "Terjadi kesalahan: $e"};
  //   }
  // }


  // Future<bool> login(String nip, String password) async {
  //   final response = await http.post(
  //     Uri.parse("$baseUrl/login"),
  //     headers: {"Content-Type": "application/json"},
  //     body: jsonEncode({"nip": nip, "password": password, "device": "mobile"}),
  //   );
  //   print("STATUS: ${response.statusCode}");
  //   print("BODY: ${response.body}");
  //   // if (response.statusCode == 200) {
  //   //   final data = jsonDecode(response.body);
  //   //   String token = data['accessToken'];
  //   //   // await storage.write(key: "token", value: token);
  //   //   if (token != null) {
  //   //     await storage.write(key: "token", value: token);
  //   //     return true;
  //   //   }
  //   //   return false;
  //   // } else {
  //   //   return false;
  //   // }
  //   final data = jsonDecode(response.body);
  //   if (response.statusCode == 200) {
  //     // Simpan token dan status ke storage
  //     await storage.write(key: "token", value: data["accessToken"]);
  //     await storage.write(key: "status", value: data["user"]["status"]);
  //     await storage.write(
  //         key: "limited", value: data["limited"].toString()); // true/false
  //     return true;
  //   } else {
  //     print("Login gagal: ${data['message']}");
  //     return false;
  //   }
  // }
