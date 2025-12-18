import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

class PengajuanIzinForm extends StatefulWidget {
  const PengajuanIzinForm({super.key});

  @override
  State<PengajuanIzinForm> createState() => _PengajuanIzinFormState();
}

class _PengajuanIzinFormState extends State<PengajuanIzinForm> {
  final _formKey = GlobalKey<FormState>();

  final TextEditingController _namaController = TextEditingController();
  final TextEditingController _teleponController = TextEditingController();
  final TextEditingController _kontakDaruratController =
      TextEditingController();
  final TextEditingController _alasanController = TextEditingController();
  final TextEditingController _tanggalMulaiController = TextEditingController();
  final TextEditingController _tanggalSelesaiController =
      TextEditingController();

  String? _departemen;
  String? _jenisIzin;

  Future<void> _pickDate(TextEditingController controller) async {
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: DateTime.now(),
      firstDate: DateTime(2020),
      lastDate: DateTime(2030),
    );
    if (picked != null) {
      setState(() {
        controller.text = DateFormat('dd/MM/yyyy').format(picked);
      });
    }
  }

  void _submitForm() {
    if (_formKey.currentState!.validate()) {
      // Simulasi pengiriman data
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Pengajuan berhasil dikirim!')),
      );
      Navigator.pop(context);
    }
  }

  @override
  Widget build(BuildContext context) {
    return ElevatedButton(
      child: const Text("Ajukan Izin"),
      onPressed: () {
        showDialog(
          context: context,
          builder: (context) => AlertDialog(
            title: const Text("Pengajuan Izin"),
            content: SingleChildScrollView(
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Nama Karyawan
                    TextFormField(
                      controller: _namaController,
                      decoration: const InputDecoration(
                        labelText: "Nama Karyawan *",
                        hintText: "Masukkan nama karyawan",
                      ),
                      validator: (value) =>
                          value!.isEmpty ? "Wajib diisi" : null,
                    ),
                    const SizedBox(height: 10),

                    // Departemen
                    DropdownButtonFormField<String>(
                      decoration: const InputDecoration(
                        labelText: "Departemen *",
                      ),
                      value: _departemen,
                      items: const [
                        DropdownMenuItem(value: "HRD", child: Text("HRD")),
                        DropdownMenuItem(
                            value: "Keuangan", child: Text("Keuangan")),
                        DropdownMenuItem(
                            value: "Operasional", child: Text("Operasional")),
                      ],
                      onChanged: (value) => setState(() => _departemen = value),
                      validator: (value) =>
                          value == null ? "Pilih departemen" : null,
                    ),
                    const SizedBox(height: 10),

                    // Jenis Izin
                    DropdownButtonFormField<String>(
                      decoration: const InputDecoration(
                        labelText: "Jenis Izin *",
                      ),
                      value: _jenisIzin,
                      items: const [
                        DropdownMenuItem(value: "Sakit", child: Text("Sakit")),
                        DropdownMenuItem(value: "Cuti", child: Text("Cuti")),
                        DropdownMenuItem(
                            value: "Izin Pribadi", child: Text("Izin Pribadi")),
                      ],
                      onChanged: (value) => setState(() => _jenisIzin = value),
                      validator: (value) =>
                          value == null ? "Pilih jenis izin" : null,
                    ),
                    const SizedBox(height: 10),

                    // Nomor Telepon
                    TextFormField(
                      controller: _teleponController,
                      decoration: const InputDecoration(
                        labelText: "Nomor Telepon *",
                        hintText: "Contoh: 081234567890",
                      ),
                      keyboardType: TextInputType.phone,
                      validator: (value) =>
                          value!.isEmpty ? "Wajib diisi" : null,
                    ),
                    const SizedBox(height: 10),

                    // Tanggal Mulai
                    TextFormField(
                      controller: _tanggalMulaiController,
                      readOnly: true,
                      decoration: const InputDecoration(
                        labelText: "Tanggal Mulai *",
                        suffixIcon: Icon(Icons.calendar_today),
                      ),
                      onTap: () => _pickDate(_tanggalMulaiController),
                      validator: (value) =>
                          value!.isEmpty ? "Pilih tanggal mulai" : null,
                    ),
                    const SizedBox(height: 10),

                    // Tanggal Selesai
                    TextFormField(
                      controller: _tanggalSelesaiController,
                      readOnly: true,
                      decoration: const InputDecoration(
                        labelText: "Tanggal Selesai *",
                        suffixIcon: Icon(Icons.calendar_today),
                      ),
                      onTap: () => _pickDate(_tanggalSelesaiController),
                      validator: (value) =>
                          value!.isEmpty ? "Pilih tanggal selesai" : null,
                    ),
                    const SizedBox(height: 10),

                    // Kontak Darurat
                    TextFormField(
                      controller: _kontakDaruratController,
                      decoration: const InputDecoration(
                        labelText: "Kontak Darurat",
                        hintText: "Nama dan nomor telepon kontak darurat",
                      ),
                    ),
                    const SizedBox(height: 10),

                    // Alasan
                    TextFormField(
                      controller: _alasanController,
                      decoration: const InputDecoration(
                        labelText: "Alasan/Keterangan *",
                        hintText: "Jelaskan alasan izin Anda...",
                        alignLabelWithHint: true,
                      ),
                      maxLines: 3,
                      maxLength: 500,
                      validator: (value) =>
                          value!.isEmpty ? "Wajib diisi" : null,
                    ),
                  ],
                ),
              ),
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(context),
                child: const Text("Batal"),
              ),
              ElevatedButton(
                onPressed: _submitForm,
                child: const Text("Kirim Pengajuan"),
              ),
            ],
          ),
        );
      },
    );
  }
}
