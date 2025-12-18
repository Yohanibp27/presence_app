import React, { useState } from "react";
import "../../style/LeaveRequestForm.css";

const LeavaRequestForm = () => {
  const [show, setShow] = useState(false);

  const [form, setForm] = useState({
    positionId: "",
    leaveTypeId: "",
    leaveSubtypeId: "",
    startDate: "",
    endDate: "",
    note: "",
  });

  const toggle = () => setShow(!show);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      status: "pending_manager",
    };

    console.log("Payload ke backend:", payload);
    toggle();
  };

  return (
    // <>
    //   <button className="button is-info" onClick={toggle}>
    //     Ajukan Izin
    //   </button>

    //   {show && (
    //     <div className="add-leave-request-container">
    //       <h3 className="add-leave-request-header">Pengajuan Izin</h3>
    //       <button className="modal-close" onClick={toggle}>
    //         ✖
    //       </button>
    //       <form onSubmit={handleSubmit}>
    //         <div className="form-group">
    //           <div className="row">
    //             <div className="col">
    //               <label>Nama Karyawan *</label>
    //               <input
    //                 type="text"
    //                 name="nama"
    //                 value={form.nama}
    //                 onChange={handleChange}
    //                 required
    //               />
    //             </div>
    //             <div className="col">
    //               <label>Posisi *</label>
    //               <select
    //                 name="departemen"
    //                 value={form.departemen}
    //                 onChange={handleChange}
    //                 required
    //               >
    //                 <option value="">Pilih Posisi</option>
    //                 <option value="HRD">HRD</option>
    //                 <option value="Keuangan">Keuangan</option>
    //                 <option value="Operasional">Operasional</option>
    //               </select>
    //             </div>
    //           </div>

    //           <div className="row">
    //             <div className="col">
    //               <label>Jenis Izin *</label>
    //               <select
    //                 name="jenisIzin"
    //                 value={form.jenisIzin}
    //                 onChange={handleChange}
    //                 required
    //               >
    //                 <option value="">Pilih Jenis</option>
    //                 <option value="Sakit">Sakit</option>
    //                 <option value="Cuti">Cuti</option>
    //                 <option value="Izin Pribadi">Izin Pribadi</option>
    //               </select>
    //             </div>
    //             <div className="col">
    //               <label>Nomor Telepon *</label>
    //               <input
    //                 type="tel"
    //                 name="noTelepon"
    //                 value={form.noTelepon}
    //                 onChange={handleChange}
    //                 required
    //               />
    //             </div>
    //           </div>

    //           <div className="row">
    //             <div className="col">
    //               <label>Tanggal Mulai *</label>
    //               <input
    //                 type="date"
    //                 name="tanggalMulai"
    //                 value={form.tanggalMulai}
    //                 onChange={handleChange}
    //                 required
    //               />
    //             </div>
    //             <div className="col">
    //               <label>Tanggal Selesai *</label>
    //               <input
    //                 type="date"
    //                 name="tanggalSelesai"
    //                 value={form.tanggalSelesai}
    //                 onChange={handleChange}
    //                 required
    //               />
    //             </div>
    //           </div>

    //           <label>Kontak Darurat</label>
    //           <input
    //             type="text"
    //             name="kontakDarurat"
    //             value={form.kontakDarurat}
    //             onChange={handleChange}
    //           />

    //           <label>Alasan / Keterangan *</label>
    //           <textarea
    //             name="alasan"
    //             maxLength={500}
    //             value={form.alasan}
    //             onChange={handleChange}
    //             required
    //           />
    //           <small>{form.alasan.length}/500 karakter</small>
    //         </div>

    //         <div className="modal-footer">
    //           <button type="button" className="btn-secondary" onClick={toggle}>
    //             Batal
    //           </button>
    //           <button type="submit" className="btn-primary">
    //             Kirim Pengajuan
    //           </button>
    //         </div>
    //       </form>
    //     </div>
    //   )}
    // </>
    <>
      <button className="button is-info" onClick={toggle}>
        Ajukan Izin
      </button>

      {show && (
        <div className="add-leave-request-container">
          <h3 className="add-leave-request-header">Pengajuan Izin</h3>
          <button className="modal-close" onClick={toggle}>
            ✖
          </button>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <div className="row">
                <div className="col">
                  <label>Posisi *</label>
                  <select
                    name="positionId"
                    value={form.positionId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Pilih Posisi</option>
                    <option value="1">HRD</option>
                    <option value="2">Keuangan</option>
                    <option value="3">Operasional</option>
                  </select>
                </div>

                <div className="col">
                  <label>Jenis Pengajuan *</label>
                  <select
                    name="leaveTypeId"
                    value={form.leaveTypeId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Pilih Jenis Pengajuan</option>
                    <option value="1">Cuti</option>
                    <option value="2">Izin</option>
                    <option value="3">Dinas Luar</option>
                  </select>
                </div>

                <div className="col">
                  <label>Jenis Izin *</label>
                  <select
                    name="leaveTypeId"
                    value={form.leaveTypeId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Pilih Jenis Izin</option>
                    <option value="1">Cuti</option>
                    <option value="2">Izin</option>
                    <option value="3">Dinas Luar</option>
                  </select>
                </div>
              </div>

              <div className="row">
                <div className="col">
                  <label>Tanggal Mulai *</label>
                  <input
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col">
                  <label>Tanggal Selesai *</label>
                  <input
                    type="date"
                    name="endDate"
                    value={form.endDate}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <label>Keterangan / Alasan *</label>
              <textarea
                name="note"
                maxLength={500}
                value={form.note}
                onChange={handleChange}
                required
              />
              <small>{form.note.length}/500 karakter</small>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={toggle}>
                Batal
              </button>
              <button type="submit" className="btn-primary">
                Kirim Pengajuan
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default LeavaRequestForm;

// import React, { useState } from "react";
// import {
//   Button,
//   Modal,
//   ModalHeader,
//   ModalBody,
//   ModalFooter,
//   Form,
//   FormGroup,
//   Label,
//   Input,
//   Row,
//   Col,
// } from "reactstrap";

// const LeavaRequestForm = () => {
//   const [modal, setModal] = useState(false);
//   const toggle = () => setModal(!modal);

//   const [form, setForm] = useState({
//     nama: "",
//     departemen: "",
//     jenisIzin: "",
//     noTelepon: "",
//     tanggalMulai: "",
//     tanggalSelesai: "",
//     kontakDarurat: "",
//     alasan: "",
//   });

//   const handleChange = (e) => {
//     setForm({
//       ...form,
//       [e.target.name]: e.target.value,
//     });
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     console.log("Data Pengajuan:", form);
//     toggle();
//   };

//   return (
//     <div className="p-4">
//       <button type="button" color="primary" onClick={toggle}>
//         Ajukan Izin
//       </button>

//       <Modal isOpen={modal} toggle={toggle} size="lg" centered>
//         <ModalHeader toggle={toggle}>Pengajuan Izin</ModalHeader>
//         <Form onSubmit={handleSubmit}>
//           <ModalBody>
//             <Row>
//               <Col md={6}>
//                 <FormGroup>
//                   <Label>Nama Karyawan *</Label>
//                   <Input
//                     type="text"
//                     name="nama"
//                     placeholder="Masukkan nama karyawan"
//                     value={form.nama}
//                     onChange={handleChange}
//                     required
//                   />
//                 </FormGroup>
//               </Col>
//               <Col md={6}>
//                 <FormGroup>
//                   <Label>Departemen *</Label>
//                   <Input
//                     type="select"
//                     name="departemen"
//                     value={form.departemen}
//                     onChange={handleChange}
//                     required
//                   >
//                     <option value="">Pilih Departemen</option>
//                     <option value="HRD">HRD</option>
//                     <option value="Keuangan">Keuangan</option>
//                     <option value="Operasional">Operasional</option>
//                   </Input>
//                 </FormGroup>
//               </Col>
//             </Row>

//             <Row>
//               <Col md={6}>
//                 <FormGroup>
//                   <Label>Jenis Izin *</Label>
//                   <Input
//                     type="select"
//                     name="jenisIzin"
//                     value={form.jenisIzin}
//                     onChange={handleChange}
//                     required
//                   >
//                     <option value="">Pilih Jenis</option>
//                     <option value="Sakit">Sakit</option>
//                     <option value="Cuti">Cuti</option>
//                     <option value="Izin Pribadi">Izin Pribadi</option>
//                   </Input>
//                 </FormGroup>
//               </Col>
//               <Col md={6}>
//                 <FormGroup>
//                   <Label>Nomor Telepon *</Label>
//                   <Input
//                     type="tel"
//                     name="noTelepon"
//                     placeholder="Contoh: 081234567890"
//                     value={form.noTelepon}
//                     onChange={handleChange}
//                     required
//                   />
//                 </FormGroup>
//               </Col>
//             </Row>

//             <Row>
//               <Col md={6}>
//                 <FormGroup>
//                   <Label>Tanggal Mulai *</Label>
//                   <Input
//                     type="date"
//                     name="tanggalMulai"
//                     value={form.tanggalMulai}
//                     onChange={handleChange}
//                     required
//                   />
//                 </FormGroup>
//               </Col>
//               <Col md={6}>
//                 <FormGroup>
//                   <Label>Tanggal Selesai *</Label>
//                   <Input
//                     type="date"
//                     name="tanggalSelesai"
//                     value={form.tanggalSelesai}
//                     onChange={handleChange}
//                     required
//                   />
//                 </FormGroup>
//               </Col>
//             </Row>

//             <FormGroup>
//               <Label>Kontak Darurat</Label>
//               <Input
//                 type="text"
//                 name="kontakDarurat"
//                 placeholder="Nama dan nomor telepon kontak darurat"
//                 value={form.kontakDarurat}
//                 onChange={handleChange}
//               />
//             </FormGroup>

//             <FormGroup>
//               <Label>Alasan/Keterangan *</Label>
//               <Input
//                 type="textarea"
//                 name="alasan"
//                 placeholder="Jelaskan alasan izin Anda..."
//                 maxLength={500}
//                 value={form.alasan}
//                 onChange={handleChange}
//                 required
//               />
//               <small className="text-muted">
//                 {form.alasan.length}/500 karakter
//               </small>
//             </FormGroup>
//           </ModalBody>

//           <ModalFooter>
//             <Button color="secondary" onClick={toggle}>
//               Batal
//             </Button>
//             <Button color="primary" type="submit">
//               Kirim Pengajuan
//             </Button>
//           </ModalFooter>
//         </Form>
//       </Modal>
//     </div>
//   );
// };

// export default LeavaRequestForm;
