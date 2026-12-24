
import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { KONDISI_OPTIONS, STATUS_OPTIONS } from "../constants/config";
import type { ArsipData } from "../types/arsip";

type ArsipFormModalProps = {
  open: boolean;
  editingItem: ArsipData | null;
  onClose: () => void;
  onSubmit: (payload: ArsipData, originalId?: string) => Promise<void>;
};

// Pilihan disamakan dengan Mobile
const KATEGORI_OPTIONS = [
  "Akademik",
  "Administrasi",
  "Keuangan",
  "Kerja Praktik",
  "Kemahasiswaan",
  "Surat",
  "Umum",
  "Lainnya",
];

const LOKASI_OPTIONS = [
  "Lemari A",
  "Lemari B",
  "Lemari C",
  "Lemari D",
  "Ruang Arsip",
];

const RAK_OPTIONS = [
  "Rak 01",
  "Rak 02",
  "Rak 03",
  "Rak 04",
  "Rak 05",
];

// Tetap tampilkan nilai lama jika belum ada di daftar pilihan
function getOptions(options: string[], currentValue: string) {
  if (currentValue && !options.includes(currentValue)) {
    return [...options, currentValue];
  }

  return options;
}

export function ArsipFormModal({
  open,
  editingItem,
  onClose,
  onSubmit,
}: ArsipFormModalProps) {
  const [id, setId] = useState("");
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [nomorRak, setNomorRak] = useState("");
  const [nomorDokumen, setNomorDokumen] = useState("");
  const [tanggalDokumen, setTanggalDokumen] = useState("");
  const [tanggalDiterima, setTanggalDiterima] = useState("");
  const [tanggalMasuk, setTanggalMasuk] = useState("");
  const [statusArsip, setStatusArsip] = useState("Aktif");
  const [kondisiFisik, setKondisiFisik] = useState("Baik");
  const [deskripsi, setDeskripsi] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setError("");

    if (editingItem) {
      setId(editingItem.id);
      setJudul(editingItem.judul);
      setKategori(editingItem.kategori);
      setLokasi(editingItem.lokasi);
      setNomorRak(editingItem.nomor_rak || "");
      setNomorDokumen(editingItem.nomor_dokumen || "");
      setTanggalDokumen(editingItem.tanggal_dokumen || "");
      setTanggalDiterima(editingItem.tanggal_diterima || "");
      setTanggalMasuk(editingItem.tanggal_masuk || "");
      setStatusArsip(editingItem.status_arsip || "Aktif");
      setKondisiFisik(editingItem.kondisi_fisik || "Baik");
      setDeskripsi(editingItem.deskripsi || "");
    } else {
      setId("");
      setJudul("");
      setKategori("");
      setLokasi("");
      setNomorRak("");
      setNomorDokumen("");
      setTanggalDokumen("");
      setTanggalDiterima("");
      setTanggalMasuk("");
      setStatusArsip("Aktif");
      setKondisiFisik("Baik");
      setDeskripsi("");
    }
  }, [open, editingItem]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (
      !id.trim() ||
      !judul.trim() ||
      !kategori.trim() ||
      !lokasi.trim()
    ) {
      setError("Kode arsip, judul, kategori, dan lokasi wajib diisi.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSubmit(
        {
          id: id.trim(),
          judul: judul.trim(),
          kategori: kategori.trim(),
          lokasi: lokasi.trim(),
          nomor_rak: nomorRak.trim() || null,
          nomor_dokumen: nomorDokumen.trim() || null,
          tanggal_dokumen: tanggalDokumen || null,
          tanggal_diterima: tanggalDiterima || null,
          tanggal_masuk: tanggalMasuk || null,
          status_arsip: statusArsip,
          kondisi_fisik: kondisiFisik,
          deskripsi: deskripsi.trim() || null,
        },
        editingItem?.id
      );

      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan data."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h2>
            {editingItem
              ? "Edit Arsip Inventaris"
              : "Tambah Arsip Inventaris"}
          </h2>

          <button
            className="icon-btn"
            onClick={onClose}
            aria-label="Tutup"
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="modal-body"
        >
          {error ? <div className="alert-error">{error}</div> : null}

          <div className="form-grid">
            <label className="form-field">
              <span>Kode Arsip *</span>
              <input
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="Contoh: ARS004"
                required
              />
            </label>

            <label className="form-field">
              <span>Kategori *</span>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                required
              >
                <option value="">Pilih Kategori</option>
                {getOptions(KATEGORI_OPTIONS, kategori).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field full-span">
              <span>Judul / Nama Arsip *</span>
              <input
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Masukkan judul arsip inventaris"
                required
              />
            </label>

            <label className="form-field">
              <span>Lokasi / Lemari *</span>
              <select
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value)}
                required
              >
                <option value="">Pilih Lokasi / Lemari</option>
                {getOptions(LOKASI_OPTIONS, lokasi).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Nomor Rak</span>
              <select
                value={nomorRak}
                onChange={(e) => setNomorRak(e.target.value)}
              >
                <option value="">Pilih Nomor Rak</option>
                {getOptions(RAK_OPTIONS, nomorRak).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Nomor Dokumen</span>
              <input
                value={nomorDokumen}
                onChange={(e) => setNomorDokumen(e.target.value)}
                placeholder="Contoh: 001/INV/2026"
              />
            </label>

            <label className="form-field">
              <span>Tanggal Dokumen</span>
              <input
                type="date"
                value={tanggalDokumen}
                onChange={(e) => setTanggalDokumen(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Tanggal Diterima</span>
              <input
                type="date"
                value={tanggalDiterima}
                onChange={(e) => setTanggalDiterima(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Tanggal Masuk Arsip</span>
              <input
                type="date"
                value={tanggalMasuk}
                onChange={(e) => setTanggalMasuk(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Status Arsip</span>
              <select
                value={statusArsip}
                onChange={(e) => setStatusArsip(e.target.value)}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Kondisi Fisik</span>
              <select
                value={kondisiFisik}
                onChange={(e) => setKondisiFisik(e.target.value)}
              >
                {KONDISI_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field full-span">
              <span>Deskripsi Arsip</span>
              <textarea
                rows={3}
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Keterangan tambahan mengenai arsip inventaris..."
              />
            </label>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Batal
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving
                ? "Menyimpan..."
                : editingItem
                  ? "Simpan Perubahan"
                  : "Simpan Arsip"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
