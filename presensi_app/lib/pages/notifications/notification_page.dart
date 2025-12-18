import 'dart:math';

import 'package:flutter/material.dart';
import '../../services/auth_service.dart';
import '../../models/user_activity.dart';
import 'package:intl/intl.dart';

class NotificationItem {
  final String title;
  final String description;
  final String date;
  final String time;
  final IconData icon;
  final Color iconColor;
  final Color iconBackgroundColor;
  final bool hasIndicator;

  NotificationItem({
    required this.title,
    required this.description,
    required this.date,
    required this.time,
    required this.icon,
    required this.iconColor,
    required this.iconBackgroundColor,
    this.hasIndicator = false,
  });
}

NotificationItem convertActivityToNotification(UserActivity a) {
  IconData icon;
  Color color;
  String title;

  switch (a.type) {
    case "shift_submission":
      icon = Icons.send;
      color = Colors.blue;
      title = "Pengajuan Pertukaran Shift";
      break;
    case "shift_approved":
      icon = Icons.check_circle;
      color = Colors.green;
      title = "Pengajuan Pertukaran Shift Disetujui";
      break;
    case "shift_rejected":
      icon = Icons.cancel;
      color = Colors.red;
      title = "Pengajuan Pertukaran Shift Ditolak";
      break;
    case "checkin_success":
      icon = Icons.check;
      color = Colors.green;
      title = "Check-In Presensi Berhasil";
      break;
    case "checkin_late":
      icon = Icons.warning_amber;
      color = Colors.orange;
      title = "Check-In Presensi Terlambat";
      break;
    case "checkin_missed":
      icon = Icons.error_outline;
      color = Colors.red;
      title = "Tidak Melakukan Check-In";
      break;
    case "checkout_success":
      icon = Icons.check;
      color = Colors.green;
      title = "Check-Out Presensi Berhasil";
      break;
    case "checkout_missed":
      icon = Icons.error_outline;
      color = Colors.orange;
      title = "Tidak Melakukan Check-Out";
      break;
    default:
      title = a.type;
      icon = Icons.info;
      color = Colors.grey;
  }

  // final date = a.createdAt.split("T")[0];
  // final time = a.createdAt.split("T")[1].substring(0, 5);
  // final DateTime dt = DateTime.parse(a.createdAt);
  // final dt = DateFormat("yyyy-MM-dd HH:mm:").parse(a.createdAt);
  // final DateTime dt =
  //     DateFormat("yyyy-MM-dd HH:mm:ss").parse(a.createdAt, false);

  final dt = DateTime.parse(a.createdAt).toLocal();
  final String day = DateFormat('EEEE', 'id_ID').format(dt);
  final String formattedDate = DateFormat('dd MMMM yyyy', 'id_ID').format(dt);
  final String date = "$day, $formattedDate";
  final String time = DateFormat('HH:mm').format(dt);
  print("waktu sekarang: $dt");

  return NotificationItem(
    // title: a.type,
    title: title,
    description: a.description,
    date: date,
    time: time,
    icon: icon,
    iconColor: color,
    iconBackgroundColor: color.withOpacity(0.1),
    hasIndicator: true,
  );
}

class NotificationPage extends StatefulWidget {
  const NotificationPage({super.key});

  @override
  _NotificationPageState createState() => _NotificationPageState();
}

class _NotificationPageState extends State<NotificationPage> {
  // List<NotificationItem> notifications = shiftNotifications;
  List<NotificationItem> notifications = [];
  List<UserActivity> activities = [];
  bool loading = true;

  @override
  void initState() {
    super.initState();
    _loadActivities();
  }

  Future<void> _loadActivities() async {
    try {
      final activities = await AuthService().fetchUserActivities();

      setState(() {
        notifications =
            activities.map((a) => convertActivityToNotification(a)).toList();
        loading = false;
      });
    } catch (e) {
      print("Error load notifikasi: $e");
      setState(() => loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (loading) {
      return Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    return Scaffold(
      body: notifications.isEmpty
          ? const Center(child: Text("Tidak ada notifikasi"))
          : ListView.builder(
              itemCount: notifications.length,
              padding: const EdgeInsets.symmetric(vertical: 12.0),
              itemBuilder: (context, index) {
                final item = notifications[index];
                return NotificationCard(
                  item: item,
                  isFirst: index == 0,
                  isLast: index == notifications.length - 1,
                );
              },
            ),
    );
  }
}

class NotificationCard extends StatelessWidget {
  final NotificationItem item;
  final bool isFirst;
  final bool isLast;

  const NotificationCard({
    required this.item,
    required this.isFirst,
    required this.isLast,
    super.key,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 6.0),
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Timeline & Icon
            SizedBox(
              width: 50,
              child: Column(
                children: [
                  // Garis atas
                  Container(
                    width: 2,
                    height: isFirst ? 0 : 20,
                    color: item.iconColor.withOpacity(0.7),
                  ),
                  // Circle Icon
                  CircleAvatar(
                    radius: 20,
                    backgroundColor: item.iconBackgroundColor,
                    child: Icon(
                      item.icon,
                      color: item.iconColor,
                      size: 22,
                    ),
                  ),
                  // Garis bawah
                  Container(
                    width: 2,
                    height: isLast ? 0 : 20,
                    color: item.iconColor.withOpacity(0.7),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 12),
            // Konten Notifikasi
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Judul dan indikator
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          item.title,
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 15,
                          ),
                        ),
                      ),
                      // BUAT DI TA
                      //   if (item.hasIndicator)
                      //     Container(
                      //       width: 10,
                      //       height: 10,
                      //       decoration: BoxDecoration(
                      //         color: Colors.blue,
                      //         borderRadius: BorderRadius.circular(5),
                      //       ),
                      //     ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  // Deskripsi
                  Text(
                    item.description,
                    style: const TextStyle(
                      fontSize: 13,
                      color: Colors.black87,
                      height: 1.4,
                    ),
                  ),
                  const SizedBox(height: 8),
                  // Tanggal & waktu
                  Text(
                    '${item.date} • ${item.time}',
                    style: TextStyle(
                      fontSize: 12,
                      color: Colors.grey.shade600,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}


// final List<NotificationItem> shiftNotifications = [
//   NotificationItem(
//     title: 'Berhasil Mengirim Pengajuan Pertukaran Shift',
//     description:
//         'Pengajuan pertukaran shift Anda berhasil dikirim dan menunggu persetujuan.',
//     date: '21 Nov 2025',
//     time: '09:00',
//     icon: Icons.send,
//     iconColor: Colors.blue,
//     iconBackgroundColor: Colors.blue.withOpacity(0.1),
//     hasIndicator: true,
//   ),
//   NotificationItem(
//     title: 'Pengajuan Pertukaran Shift Disetujui',
//     description: 'Pengajuan pertukaran shift Anda telah disetujui oleh atasan.',
//     date: '21 Nov 2025',
//     time: '10:30',
//     icon: Icons.check_circle,
//     iconColor: Colors.green,
//     iconBackgroundColor: Colors.green.withOpacity(0.1),
//     hasIndicator: true,
//   ),
//   NotificationItem(
//     title: 'Pengajuan Pertukaran Shift Ditolak',
//     description:
//         'Pengajuan pertukaran shift Anda ditolak. Silakan coba ajukan lagi atau hubungi atasan.',
//     date: '21 Nov 2025',
//     time: '11:00',
//     icon: Icons.cancel,
//     iconColor: Colors.red,
//     iconBackgroundColor: Colors.red.withOpacity(0.1),
//     hasIndicator: true,
//   ),
//   NotificationItem(
//     title: 'Check In Presensi Berhasil (Tidak Terlambat)',
//     description: 'Anda berhasil melakukan check in tepat waktu.',
//     date: '21 Nov 2025',
//     time: '08:00',
//     icon: Icons.check,
//     iconColor: Colors.green,
//     iconBackgroundColor: Colors.green.withOpacity(0.1),
//     hasIndicator: false,
//   ),
//   NotificationItem(
//     title: 'Check In Presensi Terlambat',
//     description: 'Anda terlambat melakukan check in 15 menit dari jadwal.',
//     date: '21 Nov 2025',
//     time: '08:15',
//     icon: Icons.warning_amber,
//     iconColor: Colors.amber.shade800,
//     iconBackgroundColor: Colors.amber.withOpacity(0.1),
//     hasIndicator: false,
//   ),
//   NotificationItem(
//     title: 'Tidak Melakukan Check In',
//     description:
//         'Anda belum melakukan check in pada waktu masuk. Harap segera lakukan.',
//     date: '21 Nov 2025',
//     time: '0:30',
//     icon: Icons.error_outline,
//     iconColor: Colors.red,
//     iconBackgroundColor: Colors.red.withOpacity(0.1),
//     hasIndicator: true,
//   ),
//   NotificationItem(
//     title: 'Tidak Melakukan Check Out',
//     description: 'Anda belum melakukan check out hingga akhir jam kerja.',
//     date: '21 Nov 2025',
//     time: '17:30',
//     icon: Icons.error_outline,
//     iconColor: Colors.red,
//     iconBackgroundColor: Colors.red.withOpacity(0.1),
//     hasIndicator: true,
//   ),
// ];
  // Future<void> _loadActivities() async {
  //   try {
  //     final activities = await AuthService().fetchUserActivities();
  //     setState(() {
  //       notifications =
  //           activities.map((a) => convertActivityToNotification(a)).toList();
  //       loading = false;
  //     });
  //   } catch (e) {
  //     print("Error load notifikasi: $e");
  //     setState(() => loading = false);
  //   }
  // }
// return Scaffold(
//       body: notifications.isEmpty
//           ? const Center(child: Text("Tidak ada notifikasi..."))
//           : ListView.builder(
//               itemCount: notifications.length,
//               padding: const EdgeInsets.symmetric(vertical: 12.0),
//               itemBuilder: (context, index) {
//                 final item = notifications[index];
//                 // return Card(
//                 //   margin:
//                 //       const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
//                 //   child: ListTile(
//                 //     leading: CircleAvatar(
//                 //       backgroundColor: item.iconBackgroundColor,
//                 //       child: Icon(item.icon, color: item.iconColor),
//                 //     ),
//                 //     title: Text(item.title),
//                 //     subtitle: Text(item.description),
//                 //     trailing: Column(
//                 //       mainAxisAlignment: MainAxisAlignment.center,
//                 //       children: [
//                 //         Text(item.date),
//                 //         Text(item.time),
//                 //       ],
//                 //     ),
//                 //   ),
//                 // );
//                 return NotificationCard(
//                   item: item,
//                   isFirst: index == 0,
//                   isLast: index == notifications.length - 1,
//                 );
//               },
//             ),
//     );
//   body: notifications.isEmpty
//       ? const Center(child: Text("Tidak ada notifikasi"))
//       : ListView.builder(
//           // itemCount: shiftNotifications.length,
//           itemCount: notifications.length,
//           padding: const EdgeInsets.symmetric(vertical: 12.0),
//           itemBuilder: (context, index) {
//             // final item = shiftNotifications[index];
//             final item = notifications[index];
//             return NotificationCard(
//               item: item,
//               isFirst: index == 0,
//               //   isLast: index == shiftNotifications.length - 1,
//               isLast: index == notifications.length - 1,
//             );
//           },
//         ),
// );

// LIAT DETAIL NOTIFIKASI
// return
// InkWell(
//   onTap: () {
//     // Navigasi ke halaman detail
//     Navigator.push(
//       context,
//       MaterialPageRoute(
//         builder: (_) => NotificationDetailPage(notification: item),
//       ),
//     );
//   },
//   borderRadius: BorderRadius.circular(12),
//   child:
//     Card(
//   margin: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 6.0),
//   elevation: 2,
//   shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
//   child: Padding(
//     padding: const EdgeInsets.all(16.0),
//     child: Row(
//       crossAxisAlignment: CrossAxisAlignment.start,
//       children: [
//         // Timeline & Icon
//         SizedBox(
//           width: 50,
//           child: Column(
//             children: [
//               // Garis atas
//               Container(
//                 width: 2,
//                 height: isFirst ? 0 : 12,
//                 color: item.iconColor.withOpacity(0.7),
//               ),
//               // Circle Icon
//               CircleAvatar(
//                 radius: 20,
//                 backgroundColor: item.iconBackgroundColor,
//                 child: Icon(
//                   item.icon,
//                   color: item.iconColor,
//                   size: 22,
//                 ),
//               ),
//               // Garis bawah
//               Container(
//                 width: 2,
//                 height: isLast ? 0 : 12,
//                 color: item.iconColor.withOpacity(0.7),
//               ),
//             ],
//           ),
//         ),
//         const SizedBox(width: 12),
//         // Konten Notifikasi
//         Expanded(
//           child: Column(
//             crossAxisAlignment: CrossAxisAlignment.start,
//             children: [
//               // Judul dan indikator
//               Row(
//                 mainAxisAlignment: MainAxisAlignment.spaceBetween,
//                 children: [
//                   Expanded(
//                     child: Text(
//                       item.title,
//                       style: const TextStyle(
//                         fontWeight: FontWeight.bold,
//                         fontSize: 15,
//                       ),
//                     ),
//                   ),
//                   if (item.hasIndicator)
//                     Container(
//                       width: 10,
//                       height: 10,
//                       decoration: BoxDecoration(
//                         color: Colors.blue,
//                         borderRadius: BorderRadius.circular(5),
//                       ),
//                     ),
//                 ],
//               ),
//               const SizedBox(height: 6),
//               // Deskripsi
//               Text(
//                 item.description,
//                 style: const TextStyle(
//                   fontSize: 13,
//                   color: Colors.black87,
//                   height: 1.4,
//                 ),
//               ),
//               const SizedBox(height: 8),
//               // Tanggal & waktu
//               Text(
//                 '${item.date} • ${item.time}',
//                 style: TextStyle(
//                   fontSize: 12,
//                   color: Colors.grey.shade600,
//                 ),
//               ),
//             ],
//           ),
//         ),
//       ],
//     ),
//   ),
// );
// );
// }
