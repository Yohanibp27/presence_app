// TAMPILAN AKUN
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:presensi_app/pages/auth/login_page.dart';
import '../account/editProfile_page.dart';
import './changePassword_page.dart';
import '../../services/auth_service.dart';

class UserProfile {
  final int id;
  final String firstName;
  final String middleName;
  final String lastName;
  final String email;
  final String nip;
  final String phone;
  final String position;
  final String department;
  final String profession;
  final String joinDate;
  final String workShift;
  final String employmentType;
  // final String photoAsset;

  UserProfile({
    required this.id,
    required this.firstName,
    required this.middleName,
    required this.lastName,
    required this.email,
    required this.nip,
    required this.phone,
    required this.position,
    required this.department,
    required this.profession,
    required this.joinDate,
    required this.workShift,
    required this.employmentType,
    // this.photoAsset = 'assets/default_profile.jpg', // Ganti dengan aset Anda
  });

  String get fullName {
    final first = firstName.trim();
    final middle = middleName.trim();
    final last = lastName.trim();

    if (first.isEmpty && middle.isEmpty && last.isEmpty) return '-';

    // Pisahkan kata-kata middleName
    final middleParts = middle.split(' ').where((s) => s.isNotEmpty).toList();

    // Kalau middleName lebih dari 2 kata, singkat kata ke-3 dan seterusnya
    String formattedMiddle = '';
    if (middleParts.length <= 2) {
      formattedMiddle = middleParts.join(' ');
    } else {
      final firstTwo = middleParts.take(2).join(' ');
      final shortened =
          middleParts.skip(2).map((w) => w[0].toUpperCase()).join(' ');
      formattedMiddle = '$firstTwo $shortened';
    }

    // Gabungkan semua bagian
    final parts =
        [first, formattedMiddle].where((s) => s.isNotEmpty).join(' ').trim();

    return parts;
  }

  String formatIndonesianDate(String dateString) {
    try {
      final date = DateTime.parse(dateString);
      return DateFormat('d MMMM yyyy', 'id_ID')
          .format(date); // Format: 13 Oktober 2025
    } catch (e) {
      return dateString; // Jika gagal parsing, tampilkan original
    }
  }
}

class AccountPage extends StatefulWidget {
  final VoidCallback? onLogout;

  const AccountPage({super.key, this.onLogout});

  @override
  State<AccountPage> createState() => _AccountPageState();
}

class _AccountPageState extends State<AccountPage> {
  final AuthService authService = AuthService();
  late Future<UserProfile?> _profileFuture;

  @override
  void initState() {
    super.initState();
    _profileFuture = _loadProfile();
  }

  Future<UserProfile?> _loadProfile() async {
    final data = await authService.getProfile();
    print("PROFILE DATA: $data");

    if (data == null) return null;

    final profileData = data['data'] ?? data;

    final position = profileData['position'] ?? {};
    final division = position['division'] ?? {};
    final department = division['department'] ?? {};
    final profession = profileData['profession'] ?? {};
    final workShift = profileData['workShift'] ?? {};
    // final employmentType = profileData['employmentType'] ?? {};
    final employmentType = profileData['employmentType'];
    print("PROFESSION: $profession");

    return UserProfile(
      // id: profileData['id'],
      // id: profileData['id'] ?? 0,
      // id: (profileData['id'] is int) ? profileData['id'] : int.tryParse(profileData['id'].toString()) ?? 0,
      id: profileData['id'] != null ? profileData['id'] : 0,
      firstName: profileData['firstName'] ?? '',
      middleName: profileData['middleName'] ?? '',
      lastName: profileData['lastName'] ?? '',
      email: profileData['email'] ?? '-',
      nip: profileData['nip'] ?? '-',
      phone: profileData['phone'] ?? '-',
      position: position['name'] ?? '-',
      department: department['name'] ?? '-',
      profession: profession['name'] ?? '-',
      workShift: workShift['name'] ?? '-',
      // employmentType: employmentType['name'] ?? '-',
      employmentType: (employmentType is Map)
          ? (employmentType['name'] ?? '-')
          : (employmentType ?? '-'),
      joinDate: profileData['joinDate'] ?? '-',
    );
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<UserProfile?>(
      future: _profileFuture,
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Center(child: CircularProgressIndicator());
        }

        if (!snapshot.hasData) {
          return const Center(child: Text("Gagal memuat profil"));
        }

        final profile = snapshot.data!;
        return SingleChildScrollView(
          child: Column(
            children: [
              _buildProfileHeader(profile),
              _buildEmployeeDetails(profile),
              const SizedBox(height: 16),
              _buildSettingsMenu(context, profile),
              const SizedBox(height: 30),
            ],
          ),
        );
      },
    );
  }

  Widget _buildProfileHeader(UserProfile profile) {
    return Container(
      padding: const EdgeInsets.all(20),
      color: Colors.white,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              // Foto Profil
              const CircleAvatar(
                radius: 40,
                backgroundColor: Colors.grey,
                child: Icon(
                  Icons.person,
                  size: 45,
                  color: Colors.white,
                ),
              ),
              const SizedBox(width: 20),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    profile.fullName,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    profile.position,
                    style: TextStyle(
                      fontSize: 14,
                      color: Colors.grey.shade700,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    profile.email,
                    style: TextStyle(
                      fontSize: 14,
                      color: Colors.grey.shade500,
                    ),
                  ),
                ],
              ),
            ],
          ),
        ],
      ),
    );
  }

  // Widget untuk Detail Karyawan (ID, Departemen, Bergabung Sejak)
  Widget _buildEmployeeDetails(UserProfile profile) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 15),
      color: Colors.white,
      child: Column(
        children: [
          _buildDetailRow("NIP", profile.nip),
          const SizedBox(height: 15),
          _buildDetailRow("Departemen", profile.department),
          const SizedBox(height: 15),
          _buildDetailRow("Profesi", profile.profession),
          const SizedBox(height: 15),
          // _buildDetailRow("Bergabung Sejak", profile.joinDate,
          //     isHighlighted: true),
          // _buildDetailRow(
          //   "Bergabung Sejak",
          //   profile.formatIndonesianDate(profile.joinDate),
          //   isHighlighted: true,
          // ),
        ],
      ),
    );
  }

  // Helper Widget untuk setiap baris detail
  Widget _buildDetailRow(String label, String value,
      {bool isHighlighted = false}) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: TextStyle(
            fontSize: 14,
            color: Colors.grey.shade700,
          ),
        ),
        Text(
          value,
          style: TextStyle(
            fontSize: 14,
            fontWeight: isHighlighted ? FontWeight.bold : FontWeight.normal,
            color: isHighlighted ? Colors.black : Colors.black,
          ),
        ),
      ],
    );
  }

  // Widget untuk Daftar Menu Pengaturan
  Widget _buildSettingsMenu(BuildContext context, UserProfile profile) {
    return Container(
      margin: const EdgeInsets.all(16),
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
          _buildMenuItem(
            context,
            Icons.person_outline,
            "Edit Profil",
            "Lihat informasi pribadi",
            profile: profile,
          ),
          _buildDivider(),
          _buildMenuItem(
              context, Icons.lock_outline, "Ubah Password", "Keamanan akun"),
          _buildDivider(),
          // _buildMenuItem(context, Icons.notifications_none,
          //     "Pengaturan Notifikasi", "Atur preferensi notifikasi"),
          // _buildDivider(),
          // _buildMenuItem(context, Icons.description_outlined,
          //     "Laporan Presensi", "Download laporan bulanan"),
          // _buildDivider(),
          // _buildMenuItem(
          //     context, Icons.help_outline, "Bantuan & FAQ", "Pusat bantuan"),
          // _buildMenuItem(context, Icons.logout, "Logout", "Keluar dari akun"),
        ],
      ),
    );
  }

  // Helper Widget untuk setiap item menu
  Widget _buildMenuItem(
      BuildContext context, IconData icon, String title, String subtitle,
      {UserProfile? profile}) {
    VoidCallback? onTapAction;

    if (title == "Edit Profil") {
      onTapAction = () {
        if (profile != null) {
          final editableProfile = EditableProfile(
            id: profile.id,
            firstName: profile.firstName,
            middleName: profile.middleName,
            lastName: profile.lastName,
            email: profile.email,
            nip: profile.nip,
            phone: profile.phone,
            position: profile.position,
            department: profile.department,
            profession: profile.profession,
            workShift: profile.workShift,
            employmentType: profile.employmentType,
            joinDate: profile.joinDate,
          );
          print('Klik menu Lihat Profil, id: ${profile.id}');
          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (context) => EditProfilePage(profile: editableProfile),
            ),
          );
          print(
              'Navigasi ke EditProfilePage dengan profile: ${profile.fullName}');
        } else {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Profil tidak tersedia')),
          );
        }

        if (profile == 0) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Profil tidak memiliki ID valid')),
          );
          return;
        }
      };
    } else if (title == "Ubah Password") {
      onTapAction = () {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) => const ChangePasswordPage(),
          ),
        );
      };
      // } else if (title == "Logout") {
      //   onTapAction = () {
      //     Navigator.push(
      //       context,
      //       MaterialPageRoute(
      //         builder: (context) => const LoginPage(),
      //       ),
      //     );
      //     ScaffoldMessenger.of(context).showSnackBar(
      //       SnackBar(content: Text('Berhasil Logout!')),
      //     );
      //   };
    } else {
      onTapAction = () {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Anda mengklik $title')),
        );
      };
    }

    return ListTile(
      leading: Icon(icon, color: Colors.black87),
      title: Text(title, style: const TextStyle(fontWeight: FontWeight.w500)),
      subtitle: Text(subtitle, style: TextStyle(color: Colors.grey.shade600)),
      trailing: const Icon(Icons.chevron_right, color: Colors.grey),
      onTap: onTapAction,
    );
  }

  // Helper Widget untuk Divider
  Widget _buildDivider() {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16.0),
      child: Divider(height: 0, color: Colors.grey.shade200),
    );
  }
}  


// Navigator.push(
        //   context,
        //   MaterialPageRoute(
        //     builder: (context) => const EditProfilePage(profile: profile),
        //   ),
        // );
        // ScaffoldMessenger.of(context).showSnackBar(
        //   const SnackBar(content: Text('Navigasi Edit Profil')),
        // );
 // onTap: () {
      //   // TODO: Navigasi ke halaman terkait
      //   ScaffoldMessenger.of(context).showSnackBar(
      //     SnackBar(content: Text('Anda mengklik $title')),
      //   );
      // },