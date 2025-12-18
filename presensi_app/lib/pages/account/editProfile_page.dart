import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

// pages
import '../../services/auth_service.dart';

class EditableProfile {
  final int id;
  final String firstName;
  final String middleName;
  final String lastName;
  final String nip;
  final String position;
  final String profession;
  final String department; // position.division.department.name
  final String email;
  final String phone;
  final String joinDate;
  final String workShift;
  final String employmentType;

  EditableProfile({
    required this.id,
    required this.firstName,
    required this.middleName,
    required this.lastName,
    required this.nip,
    required this.position,
    required this.profession,
    required this.department,
    required this.email,
    required this.phone,
    required this.joinDate,
    required this.workShift,
    required this.employmentType,
  });

  String get fullName =>
      // [firstName, middleName, lastName].where((s) => s.isNotEmpty).join(' ');
      [middleName].where((s) => s.isNotEmpty).join(' ');

  String formatIndonesianDate(String dateString) {
    try {
      final date = DateTime.parse(dateString);
      return DateFormat('d MMMM yyyy', 'id_ID').format(date);
    } catch (e) {
      return dateString;
    }
  }
}

class EditProfilePage extends StatefulWidget {
  final EditableProfile profile;

  const EditProfilePage({super.key, required this.profile});

  @override
  State<EditProfilePage> createState() => _EditProfilePageState();
}

class _EditProfilePageState extends State<EditProfilePage> {
  final AuthService authService = AuthService();
  // late TextEditingController _fullNameController;
  late TextEditingController _firstNameController;
  late TextEditingController _middleNameController;
  late TextEditingController _lastNameController;
  late TextEditingController _emailController;
  late TextEditingController _phoneController;
  late TextEditingController _departmentController;
  late TextEditingController _positionController;
  late TextEditingController _professionController;
  late TextEditingController _joinDateController;
  late TextEditingController _passwordController;

  bool _isEditing = false;
  final _formKey = GlobalKey<FormState>();

  @override
  void initState() {
    super.initState();
    // _fullNameController =
    //     TextEditingController(text: widget.profile.middleName);
    _firstNameController =
        TextEditingController(text: widget.profile.firstName);
    _middleNameController =
        TextEditingController(text: widget.profile.middleName);
    _lastNameController = TextEditingController(text: widget.profile.lastName);

    _emailController = TextEditingController(text: widget.profile.email);
    _phoneController = TextEditingController(text: widget.profile.phone);
    _departmentController =
        TextEditingController(text: widget.profile.department);
    _positionController = TextEditingController(text: widget.profile.position);
    _professionController =
        TextEditingController(text: widget.profile.profession);
    _joinDateController = TextEditingController(text: widget.profile.joinDate);
    _passwordController = TextEditingController();
  }

  @override
  void dispose() {
    // _fullNameController.dispose();
    _firstNameController.dispose();
    _middleNameController.dispose();
    _lastNameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _departmentController.dispose();
    _positionController.dispose();
    _professionController.dispose();
    _joinDateController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  void _toggleEditMode() {
    if (_isEditing) {
      if (_formKey.currentState?.validate() ?? false) {
        _saveChanges();
      }
    } else {
      setState(() => _isEditing = true);
    }
  }

  Future<void> _saveChanges() async {
    // final success = await authService.updateProfile(
    final success = await authService.updateUser(
      // userId: widget.profile.nip as int, // pastikan userId tersedia
      // userId: int.tryParse(widget.profile.nip) ?? 0,
      userId: widget.profile.id, // ✔ pakai id numerik dari backend

      // fullName: _fullNameController.text,
      firstName: _firstNameController.text.trim(),
      middleName: _middleNameController.text.trim(),
      lastName: _lastNameController.text.trim(),
      email: _emailController.text,
      phone: _phoneController.text,
      newPassword:
          _passwordController.text.isNotEmpty ? _passwordController.text : null,
    );

    if (success['success']) {
      setState(() => _isEditing = false);
      ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Profil berhasil diperbarui!')));
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Gagal memperbarui profil')));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.grey.shade100,
      appBar: AppBar(
        title: const Text('Edit Profil'),
        backgroundColor: Color(0xFF6F34FA),
        foregroundColor: Colors.white,
        elevation: 0.5,
        // centerTitle: true,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.pop(context),
        ),
        // BUTTON EDIT PROFILE
        actions: [
          TextButton(
            onPressed: _toggleEditMode,
            child: Text(
              _isEditing ? 'Simpan' : 'Edit',
              style: TextStyle(
                color: _isEditing ? Colors.red : Colors.yellow,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(vertical: 20, horizontal: 20),
        child: Form(
          key: _formKey,
          child: Column(
            children: [
              _buildPhotoSection(),
              const SizedBox(height: 20),
              _buildField('Nama Lengkap', _middleNameController,
                  enabled: _isEditing),
              const SizedBox(height: 15),
              _buildField('Email', _emailController, enabled: _isEditing),
              const SizedBox(height: 15),
              _buildField('Nomor Telepon', _phoneController,
                  enabled: _isEditing, isNumeric: true),
              const SizedBox(height: 15),
              _buildField('Departemen', _departmentController, enabled: false),
              const SizedBox(height: 15),
              _buildField('Jabatan', _positionController, enabled: false),
              const SizedBox(height: 15),
              _buildField('Profesi', _professionController, enabled: false),
              // const SizedBox(height: 15),
              // _buildField('Bergabung Sejak', _joinDateController,
              //     enabled: false),
              const SizedBox(height: 15),
              _buildField(
                "Bergabung Sejak",
                TextEditingController(
                  text: widget.profile
                      .formatIndonesianDate(widget.profile.joinDate),
                ),
                enabled: false,
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildField(String label, TextEditingController controller,
      {bool enabled = false, bool isNumeric = false}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label,
            style: TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w500,
                color: Colors.grey.shade700)),
        const SizedBox(height: 5),
        TextFormField(
          controller: controller,
          enabled: enabled,
          keyboardType: isNumeric ? TextInputType.phone : TextInputType.text,
          decoration: InputDecoration(
            filled: true,
            fillColor: enabled ? Colors.white : Colors.grey.shade200,
            contentPadding:
                const EdgeInsets.symmetric(vertical: 12, horizontal: 15),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(8),
              borderSide: BorderSide.none,
            ),
          ),
          validator: (value) {
            if (enabled && (value == null || value.isEmpty)) {
              return 'Kolom $label wajib diisi.';
            }
            return null;
          },
        ),
      ],
    );
  }

  Widget _buildPhotoSection() {
    return Center(
      child: Stack(
        children: [
          const CircleAvatar(
            radius: 50,
            // backgroundImage: AssetImage('assets/gender1.jpg'),
            backgroundColor: Colors.grey,
            child: Icon(
              Icons.person,
              size: 65,
              color: Colors.white,
            ),
          ),
          Positioned(
            bottom: 0,
            right: 0,
            child: 
            GestureDetector(
              onTap: _isEditing
                  ? () {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                            content:
                                Text('Membuka galeri untuk mengubah foto')),
                      );
                    }
                  : null,
              child: Container(
                padding: const EdgeInsets.all(4),
                decoration: BoxDecoration(
                  color: Colors.blueAccent,
                  shape: BoxShape.circle,
                  border: Border.all(color: Colors.white, width: 2),
                ),
                child:
                    const Icon(Icons.camera_alt, color: Colors.white, size: 18),
              ),
            ),
          ),
        ],
      ),
    );
  }
}


// import 'package:flutter/material.dart';

// // Definisi Model Dummy untuk data profil yang bisa diubah
// class EditableProfile {
//   String fullName;
//   String email;
//   String phone;
//   String dob;
//   String address;
//   String emergencyName;
//   String emergencyPhone;

//   EditableProfile({
//     required this.fullName,
//     required this.email,
//     required this.phone,
//     required this.dob,
//     required this.address,
//     required this.emergencyName,
//     required this.emergencyPhone,
//   });
// }

// // Data Dummy
// final dummyEditableProfile = EditableProfile(
//   fullName: "Ahmad Rizki",
//   email: "ahmad.rizki@company.com",
//   phone: "081234567890",
//   dob: "15/05/1995",
//   address: "Jl. Sudirman No. 123, Jakarta Pusat",
//   emergencyName: "Siti Rizki",
//   emergencyPhone: "081987654321",
// );

// class EditProfilePage extends StatefulWidget {
//   const EditProfilePage({super.key});

//   @override
//   State<EditProfilePage> createState() => _EditProfilePageState();
// }

// class _EditProfilePageState extends State<EditProfilePage> {
//   // Gunakan data dummy untuk inisialisasi controller
//   late EditableProfile _profileData;
//   late TextEditingController _fullNameController;
//   late TextEditingController _emailController;
//   late TextEditingController _phoneController;
//   late TextEditingController _dobController;
//   late TextEditingController _addressController;
//   late TextEditingController _emergencyNameController;
//   late TextEditingController _emergencyPhoneController;

//   bool _isEditing = false; // Status apakah form sedang di mode edit
//   final GlobalKey<FormState> _formKey = GlobalKey<FormState>();

//   @override
//   void initState() {
//     super.initState();
//     // Kloning data dummy agar perubahan tidak langsung memengaruhi data sumber
//     _profileData = dummyEditableProfile;

//     _fullNameController = TextEditingController(text: _profileData.fullName);
//     _emailController = TextEditingController(text: _profileData.email);
//     _phoneController = TextEditingController(text: _profileData.phone);
//     _dobController = TextEditingController(text: _profileData.dob);
//     _addressController = TextEditingController(text: _profileData.address);
//     _emergencyNameController =
//         TextEditingController(text: _profileData.emergencyName);
//     _emergencyPhoneController =
//         TextEditingController(text: _profileData.emergencyPhone);
//   }

//   @override
//   void dispose() {
//     _fullNameController.dispose();
//     _emailController.dispose();
//     _phoneController.dispose();
//     _dobController.dispose();
//     _addressController.dispose();
//     _emergencyNameController.dispose();
//     _emergencyPhoneController.dispose();
//     super.dispose();
//   }

//   // Aksi saat tombol Edit/Simpan diklik
//   void _toggleEditMode() {
//     if (_isEditing) {
//       if (_formKey.currentState?.validate() ?? false) {
//         // Lakukan aksi simpan ke API di sini
//         _saveChanges();
//       }
//     } else {
//       setState(() {
//         _isEditing = true;
//       });
//     }
//   }

//   void _saveChanges() {
//     // Simulasi menyimpan data
//     _profileData.fullName = _fullNameController.text;
//     _profileData.phone = _phoneController.text;
//     _profileData.address = _addressController.text;
//     _profileData.emergencyName = _emergencyNameController.text;
//     _profileData.emergencyPhone = _emergencyPhoneController.text;

//     setState(() {
//       _isEditing = false;
//     });

//     ScaffoldMessenger.of(context).showSnackBar(
//       const SnackBar(content: Text('Perubahan profil berhasil disimpan!')),
//     );
//   }

//   @override
//   Widget build(BuildContext context) {
//     return Scaffold(
//       backgroundColor: Colors.grey.shade100,
//       appBar: AppBar(
//         title: const Text('Edit Profil'),
//         backgroundColor: Colors.white,
//         foregroundColor: Colors.black,
//         elevation: 0.5,
//         centerTitle: true,
//         leading: IconButton(
//           icon: const Icon(Icons.arrow_back),
//           onPressed: () => Navigator.pop(context),
//         ),
//         actions: [
//           TextButton(
//             onPressed: _toggleEditMode,
//             child: Text(
//               _isEditing ? 'Simpan' : 'Edit',
//               style: TextStyle(
//                 color: _isEditing ? Colors.green : Colors.blueAccent,
//                 fontWeight: FontWeight.bold,
//               ),
//             ),
//           ),
//         ],
//       ),
//       body: SingleChildScrollView(
//         padding: const EdgeInsets.symmetric(vertical: 20.0),
//         child: Form(
//           key: _formKey,
//           child: Column(
//             children: [
//               // 1. Bagian Foto Profil
//               _buildPhotoSection(context),
//               const SizedBox(height: 30),

//               // 2. Bagian Informasi Pribadi
//               _buildSection(
//                 context,
//                 title: 'Informasi Pribadi',
//                 children: [
//                   _buildProfileField('Nama Lengkap', _fullNameController,
//                       isEnabled: _isEditing),
//                   _buildProfileField('Email', _emailController,
//                       isEnabled: false), // Email biasanya tidak bisa diubah
//                   _buildProfileField('Nomor Telepon', _phoneController,
//                       isEnabled: _isEditing, isNumeric: true),
//                   _buildProfileField('Tanggal Lahir', _dobController,
//                       isEnabled: false), // DOB biasanya tidak bisa diubah
//                   _buildProfileField('Alamat', _addressController,
//                       isEnabled: _isEditing, maxLines: 3),
//                 ],
//               ),
//               const SizedBox(height: 30),

//               // 3. Bagian Kontak Darurat
//               _buildSection(
//                 context,
//                 title: 'Kontak Darurat',
//                 children: [
//                   _buildProfileField(
//                       'Nama Kontak Darurat', _emergencyNameController,
//                       isEnabled: _isEditing),
//                   _buildProfileField(
//                       'Nomor Kontak Darurat', _emergencyPhoneController,
//                       isEnabled: _isEditing, isNumeric: true),
//                 ],
//               ),
//               const SizedBox(height: 40),
//             ],
//           ),
//         ),
//       ),
//     );
//   }

//   // Widget Foto Profil
//   Widget _buildPhotoSection(BuildContext context) {
//     return Center(
//       child: Column(
//         children: [
//           Stack(
//             children: [
//               const CircleAvatar(
//                 radius: 50,
//                 backgroundImage: AssetImage('assets/88.png'),
//                 backgroundColor: Colors.grey,
//               ),
//               Positioned(
//                 bottom: 0,
//                 right: 0,
//                 child: GestureDetector(
//                   onTap: _isEditing
//                       ? () {
//                           // TODO: Panggil Image Picker untuk mengubah foto
//                           ScaffoldMessenger.of(context).showSnackBar(
//                             const SnackBar(
//                                 content:
//                                     Text('Membuka galeri untuk mengubah foto')),
//                           );
//                         }
//                       : null,
//                   child: Container(
//                     padding: const EdgeInsets.all(4),
//                     decoration: BoxDecoration(
//                       color: Colors.blueAccent,
//                       shape: BoxShape.circle,
//                       border: Border.all(color: Colors.white, width: 2),
//                     ),
//                     child: const Icon(Icons.camera_alt,
//                         color: Colors.white, size: 18),
//                   ),
//                 ),
//               ),
//             ],
//           ),
//           const SizedBox(height: 8),
//           Text(
//             'Tap untuk mengubah foto profil',
//             style: TextStyle(color: Colors.grey.shade600, fontSize: 13),
//           ),
//         ],
//       ),
//     );
//   }

//   // Widget Pembungkus Bagian (Informasi Pribadi / Kontak Darurat)
//   Widget _buildSection(BuildContext context,
//       {required String title, required List<Widget> children}) {
//     return Padding(
//       padding: const EdgeInsets.symmetric(horizontal: 20.0),
//       child: Column(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           Row(
//             mainAxisAlignment: MainAxisAlignment.spaceBetween,
//             children: [
//               Text(
//                 title,
//                 style:
//                     const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
//               ),
//               // Tombol Edit di sini dihilangkan karena sudah ada di AppBar
//               // GestureDetector(
//               //   onTap: _toggleEditMode,
//               //   child: Text(
//               //     _isEditing ? 'Simpan' : 'Edit',
//               //     style: TextStyle(color: Colors.blueAccent, fontWeight: FontWeight.bold),
//               //   ),
//               // ),
//             ],
//           ),
//           const SizedBox(height: 15),
//           ...children,
//         ],
//       ),
//     );
//   }

//   // Widget Input Field Reusable
//   Widget _buildProfileField(String label, TextEditingController controller,
//       {bool isEnabled = false, bool isNumeric = false, int maxLines = 1}) {
//     return Padding(
//       padding: const EdgeInsets.only(bottom: 20.0),
//       child: Column(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           Text(
//             label,
//             style: TextStyle(
//                 fontSize: 15,
//                 color: Colors.grey.shade700,
//                 fontWeight: FontWeight.w500),
//           ),
//           const SizedBox(height: 5),
//           TextFormField(
//             controller: controller,
//             enabled: isEnabled,
//             maxLines: maxLines,
//             keyboardType: isNumeric ? TextInputType.phone : TextInputType.text,
//             style: TextStyle(
//               color: isEnabled ? Colors.black : Colors.grey.shade800,
//               fontWeight: FontWeight.w600,
//             ),
//             decoration: InputDecoration(
//               filled: true,
//               fillColor: isEnabled ? Colors.white : Colors.grey.shade200,
//               contentPadding:
//                   const EdgeInsets.symmetric(vertical: 12, horizontal: 15),
//               border: OutlineInputBorder(
//                 borderRadius: BorderRadius.circular(8),
//                 borderSide: BorderSide.none,
//               ),
//               enabledBorder: OutlineInputBorder(
//                 borderRadius: BorderRadius.circular(8),
//                 borderSide: BorderSide.none,
//               ),
//               disabledBorder: OutlineInputBorder(
//                 borderRadius: BorderRadius.circular(8),
//                 borderSide: BorderSide.none,
//               ),
//             ),
//             validator: (value) {
//               if (isEnabled && (value == null || value.isEmpty)) {
//                 return 'Kolom $label wajib diisi.';
//               }
//               return null;
//             },
//           ),
//         ],
//       ),
//     );
//   }
// }
