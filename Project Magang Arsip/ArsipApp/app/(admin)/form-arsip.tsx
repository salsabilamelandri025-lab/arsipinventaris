
import { useEffect, useMemo, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";

import { WebShell } from "@/components/WebShell";
import { Colors } from "@/constants/colors";
import {
  KONDISI_FISIK_OPTIONS,
  STATUS_ARSIP_OPTIONS,
  TIKET_STATUS_OPTIONS,
  APP_CONFIG,
} from "@/constants/config";
import {
  createArsip,
  fetchArsipById,
  fetchArsipList,
  updateArsip,
} from "@/services/arsipService";
import { supabase } from "@/services/supabase";
import type { TiketStatus } from "@/types/arsip";
import { showAlert } from "@/utils/alerts";

const BATAS_PDF = 10 * 1024 * 1024;

const KATEGORI_DEFAULT = [
  "Akademik",
  "Administrasi",
  "Keuangan",
  "Kerja Praktik",
  "Kemahasiswaan",
  "Surat",
  "Umum",
  "Lainnya",
];

const LOKASI_DEFAULT = [
  "Lemari A",
  "Lemari B",
  "Lemari C",
  "Lemari D",
  "Ruang Arsip",
];

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const parseDate = (value: string) => {
  if (!value) return new Date();

  const parts = value.slice(0, 10).split("-").map(Number);

  if (parts.length !== 3 || parts.some((part) => !part)) {
    return new Date();
  }

  return new Date(parts[0], parts[1] - 1, parts[2]);
};

const monthNames = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export default function FormArsipScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;

  const params = useLocalSearchParams<{ id?: string }>();
  const editId = typeof params.id === "string" ? params.id : "";
  const isEdit = Boolean(editId);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [kode, setKode] = useState("");
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [nomorDokumen, setNomorDokumen] = useState("");
  const [tanggalDokumen, setTanggalDokumen] = useState("");
  const [tanggalDiterima, setTanggalDiterima] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [nomorRak, setNomorRak] = useState("");
  const [tanggalMasuk, setTanggalMasuk] = useState(
    formatDate(new Date())
  );

  const [statusArsip, setStatusArsip] = useState("Aktif");
  const [kondisiFisik, setKondisiFisik] = useState("Baik");
  const [statusTiket, setStatusTiket] =
    useState<TiketStatus>("DIAJUKAN");

  const [kategoriOptions, setKategoriOptions] =
    useState(KATEGORI_DEFAULT);
  const [lokasiOptions, setLokasiOptions] =
    useState(LOKASI_DEFAULT);

  const [dropdownAktif, setDropdownAktif] =
    useState<"kategori" | "lokasi" | null>(null);

  const [calendarAktif, setCalendarAktif] =
    useState<"dokumen" | "masuk" | null>(null);

  const [calendarMonth, setCalendarMonth] =
    useState(new Date());

  const [pdfFile, setPdfFile] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);

  const [existingPdf, setExistingPdf] = useState("");

  // Memuat pilihan kategori dan lokasi dari data arsip sebelumnya.
  useEffect(() => {
    const loadOptions = async () => {
      try {
        const data = await fetchArsipList();

        const categories = Array.from(
          new Set([
            ...KATEGORI_DEFAULT,
            ...data.map((item) => item.kategori).filter(Boolean),
          ])
        );

        const locations = Array.from(
          new Set([
            ...LOKASI_DEFAULT,
            ...data.map((item) => item.lokasi).filter(Boolean),
          ])
        );

        setKategoriOptions(categories);
        setLokasiOptions(locations);
      } catch {
        // Pilihan standar tetap tersedia jika data gagal dimuat.
      }
    };

    void loadOptions();
  }, []);

  // Memuat data lama ketika halaman digunakan untuk edit arsip.
  useEffect(() => {
    if (!isEdit) {
      setTanggalMasuk(formatDate(new Date()));
      setLoading(false);
      return;
    }

    const loadDetail = async () => {
      try {
        const data = await fetchArsipById(editId);

        if (!data) {
          showAlert(
            "Tidak Ditemukan",
            "Data arsip tidak ditemukan."
          );
          router.back();
          return;
        }

        setKode(data.id);
        setJudul(data.judul);
        setKategori(data.kategori);
        setLokasi(data.lokasi);
        setNomorDokumen(data.nomor_dokumen || "");
        setTanggalDokumen(data.tanggal_dokumen || "");
        setTanggalDiterima(data.tanggal_diterima || "");
        setDeskripsi(data.deskripsi || "");
        setNomorRak(data.nomor_rak || "");
        setTanggalMasuk(
          data.tanggal_masuk || formatDate(new Date())
        );
        setStatusArsip(data.status_arsip || "Aktif");
        setKondisiFisik(data.kondisi_fisik || "Baik");
        setStatusTiket(data.status_tiket || "DIAJUKAN");
        setExistingPdf(data.file_pdf || "");
      } catch (error) {
        showAlert(
          "Gagal",
          error instanceof Error
            ? error.message
            : "Gagal memuat data arsip."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadDetail();
  }, [editId, isEdit]);

  // Membuat susunan tanggal kalender.
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    return [
      ...Array(firstDay).fill(null),
      ...Array.from(
        { length: totalDays },
        (_, index) => index + 1
      ),
    ];
  }, [calendarMonth]);

  const openCalendar = (target: "dokumen" | "masuk") => {
    const currentValue =
      target === "dokumen" ? tanggalDokumen : tanggalMasuk;

    setCalendarMonth(parseDate(currentValue));
    setCalendarAktif(target);
  };

  const chooseDate = (day: number) => {
    const selected = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      day
    );

    const value = formatDate(selected);

    if (calendarAktif === "dokumen") {
      setTanggalDokumen(value);
    }

    if (calendarAktif === "masuk") {
      setTanggalMasuk(value);
    }

    setCalendarAktif(null);
  };

  // Memilih dokumen PDF dengan batas ukuran maksimal 10 MB.
  const pilihPdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const file = result.assets[0];

      if (file.size !== undefined && file.size > BATAS_PDF) {
        showAlert(
          "Ukuran File Terlalu Besar",
          "Ukuran PDF maksimal 10 MB. Silakan pilih file yang lebih kecil."
        );
        return;
      }

      if (!file.name.toLowerCase().endsWith(".pdf")) {
        showAlert(
          "Format File Tidak Sesuai",
          "Dokumen yang dapat diunggah hanya file PDF."
        );
        return;
      }

      setPdfFile(file);

      showAlert(
        "Berhasil",
        `Dokumen ${file.name} siap diunggah.`
      );
    } catch (error) {
      showAlert(
        "Gagal Memilih Dokumen",
        error instanceof Error
          ? error.message
          : "Tidak dapat memilih file PDF."
      );
    }
  };

  // Mengunggah PDF ke Supabase Storage.
  const uploadPdf = async (archiveId: string) => {
    if (!pdfFile) return;

    const safeName = pdfFile.name.replace(
      /[^a-zA-Z0-9._-]/g,
      "_"
    );

    const filePath =
      `${archiveId}/${Date.now()}-${safeName}`;

    const response = await fetch(pdfFile.uri);

    if (!response.ok) {
      throw new Error("File PDF tidak dapat dibaca.");
    }

    const fileBlob = await response.blob();

    const { error: uploadError } = await supabase.storage
      .from(APP_CONFIG.pdfBucket)
      .upload(filePath, fileBlob, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { error: updateError } = await supabase
      .from("arsip")
      .update({ file_pdf: filePath })
      .eq("id", archiveId);

    if (updateError) {
      await supabase.storage
        .from(APP_CONFIG.pdfBucket)
        .remove([filePath]);

      throw updateError;
    }

    // Menghapus PDF lama setelah PDF baru berhasil disimpan.
    if (existingPdf && existingPdf !== filePath) {
      await supabase.storage
        .from(APP_CONFIG.pdfBucket)
        .remove([existingPdf]);
    }

    setExistingPdf(filePath);
    setPdfFile(null);
  };

  // Menyimpan data arsip baru atau perubahan arsip.
  const handleSubmit = async () => {
    if (
      !kode.trim() ||
      !judul.trim() ||
      !kategori.trim() ||
      !lokasi.trim()
    ) {
      showAlert(
        "Peringatan",
        "Kode arsip, judul, kategori, dan lokasi wajib diisi."
      );
      return;
    }

    setSaving(true);

    try {
      const payload = {
        id: kode.trim(),
        judul: judul.trim(),
        kategori: kategori.trim(),
        lokasi: lokasi.trim(),
        nomor_dokumen: nomorDokumen.trim() || null,
        tanggal_dokumen: tanggalDokumen || null,
        tanggal_diterima: tanggalDiterima.trim() || null,
        deskripsi: deskripsi.trim() || null,
        nomor_rak: nomorRak.trim() || null,
        tanggal_masuk:
          tanggalMasuk || formatDate(new Date()),
        status_arsip: statusArsip,
        kondisi_fisik: kondisiFisik,
        status_tiket: statusTiket,
      };

      if (isEdit) {
        await updateArsip(editId, payload);
      } else {
        await createArsip(payload);
      }

      if (pdfFile) {
        try {
          await uploadPdf(kode.trim());
        } catch (pdfError) {
          showAlert(
            "Arsip Tersimpan, PDF Gagal Diunggah",
            pdfError instanceof Error
              ? pdfError.message
              : "Periksa koneksi dan kebijakan Storage Supabase."
          );

          router.replace("/(admin)/arsip");
          return;
        }
      }

      showAlert(
        "Berhasil",
        isEdit
          ? "Data arsip berhasil diperbarui."
          : "Data arsip berhasil ditambahkan."
      );

      router.replace("/(admin)/arsip");
    } catch (error) {
      showAlert(
        "Gagal Menyimpan",
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan data."
      );
    } finally {
      setSaving(false);
    }
  };

  const renderDropdown = (
    title: string,
    options: string[],
    selected: string,
    onSelect: (value: string) => void
  ) => (
    <Modal
      visible={dropdownAktif !== null}
      transparent
      animationType="fade"
      onRequestClose={() => setDropdownAktif(null)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>{title}</Text>

          <ScrollView style={{ maxHeight: 350 }}>
            {options.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.dropdownOption,
                  selected === item &&
                    styles.dropdownOptionActive,
                ]}
                onPress={() => {
                  onSelect(item);
                  setDropdownAktif(null);
                }}
              >
                <Text
                  style={[
                    styles.dropdownOptionText,
                    selected === item &&
                      styles.dropdownOptionTextActive,
                  ]}
                >
                  {item}
                </Text>

                {selected === item && (
                  <Text style={styles.checkMark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity
            style={styles.modalClose}
            onPress={() => setDropdownAktif(null)}
          >
            <Text style={styles.modalCloseText}>Tutup</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <WebShell
      title={
        isEdit
          ? `Edit Arsip (${editId})`
          : "Tambah Arsip Baru"
      }
      roleHint="Admin"
      headerRight={
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.backBtnText}>Kembali</Text>
        </TouchableOpacity>
      }
    >
      {loading ? (
        <ActivityIndicator
          size="large"
          color={Colors.primary}
          style={{ marginTop: 40 }}
        />
      ) : (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Informasi Utama Arsip
          </Text>

          <View style={[styles.grid, isWide && styles.gridTwo]}>
            <View style={isWide ? styles.col : undefined}>
              <Text style={styles.label}>Kode Arsip *</Text>

              <TextInput
                style={styles.input}
                placeholder="Contoh: ARS-2024-009"
                placeholderTextColor={Colors.textMuted}
                value={kode}
                onChangeText={setKode}
                autoCapitalize="characters"
                editable={!isEdit}
              />
            </View>

            <View style={isWide ? styles.col : undefined}>
              <Text style={styles.label}>
                Judul / Nama Dokumen *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Masukkan judul arsip"
                placeholderTextColor={Colors.textMuted}
                value={judul}
                onChangeText={setJudul}
              />
            </View>
          </View>

          <View style={[styles.grid, isWide && styles.gridTwo]}>
            <View style={isWide ? styles.col : undefined}>
              <Text style={styles.label}>Kategori *</Text>

              <TouchableOpacity
                style={styles.selectInput}
                onPress={() => setDropdownAktif("kategori")}
              >
                <Text
                  style={
                    kategori ? styles.selectText : styles.placeholder
                  }
                >
                  {kategori || "Pilih kategori arsip"}
                </Text>

                <Text style={styles.chevron}>⌄</Text>
              </TouchableOpacity>
            </View>

            <View style={isWide ? styles.col : undefined}>
              <Text style={styles.label}>
                Lokasi Penyimpanan *
              </Text>

              <TouchableOpacity
                style={styles.selectInput}
                onPress={() => setDropdownAktif("lokasi")}
              >
                <Text
                  style={
                    lokasi ? styles.selectText : styles.placeholder
                  }
                >
                  {lokasi || "Pilih lokasi penyimpanan"}
                </Text>

                <Text style={styles.chevron}>⌄</Text>
              </TouchableOpacity>
            </View>
          </View>

          {dropdownAktif === "kategori" &&
            renderDropdown(
              "Pilih Kategori Arsip",
              kategoriOptions,
              kategori,
              setKategori
            )}

          {dropdownAktif === "lokasi" &&
            renderDropdown(
              "Pilih Lokasi Penyimpanan",
              lokasiOptions,
              lokasi,
              setLokasi
            )}

          <Text style={styles.sectionTitle}>
            Detail Dokumen & Fisik
          </Text>

          <View style={[styles.grid, isWide && styles.gridTwo]}>
            <View style={isWide ? styles.col : undefined}>
              <Text style={styles.label}>Nomor Dokumen</Text>

              <TextInput
                style={styles.input}
                placeholder="Masukkan nomor dokumen"
                placeholderTextColor={Colors.textMuted}
                value={nomorDokumen}
                onChangeText={setNomorDokumen}
              />
            </View>

            <View style={isWide ? styles.col : undefined}>
              <Text style={styles.label}>Nomor Rak</Text>

              <TextInput
                style={styles.input}
                placeholder="Contoh: Rak A-01"
                placeholderTextColor={Colors.textMuted}
                value={nomorRak}
                onChangeText={setNomorRak}
              />
            </View>
          </View>

          <View style={[styles.grid, isWide && styles.gridTwo]}>
            <View style={isWide ? styles.col : undefined}>
              <Text style={styles.label}>Tanggal Dokumen</Text>

              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => openCalendar("dokumen")}
              >
                <Text
                  style={
                    tanggalDokumen
                      ? styles.selectText
                      : styles.placeholder
                  }
                >
                  {tanggalDokumen || "Pilih tanggal dokumen"}
                </Text>

                <Text style={styles.calendarIcon}>▦</Text>
              </TouchableOpacity>
            </View>

            <View style={isWide ? styles.col : undefined}>
              <Text style={styles.label}>
                Tanggal Masuk Arsip
              </Text>

              <View style={styles.dateInput}>
                <Text style={styles.selectText}>
                  {tanggalMasuk}
                </Text>

                <Text style={styles.calendarIcon}>✓</Text>
              </View>

              <Text style={styles.helperText}>
                Otomatis terisi tanggal hari ini. Pada edit,
                tanggal lama tetap dipertahankan.
              </Text>
            </View>
          </View>

          <Text style={styles.label}>Tanggal Diterima</Text>

          <TextInput
            style={styles.input}
            placeholder="Contoh: 2026-12-23 (opsional)"
            placeholderTextColor={Colors.textMuted}
            value={tanggalDiterima}
            onChangeText={setTanggalDiterima}
          />

          <Text style={styles.label}>File Dokumen PDF</Text>

          <TouchableOpacity
            style={styles.uploadBox}
            onPress={() => void pilihPdf()}
          >
            <Text style={styles.uploadIcon}>⇧</Text>

            <Text style={styles.uploadTitle}>
              {pdfFile
                ? "PDF baru dipilih"
                : "Pilih dokumen PDF"}
            </Text>

            <Text style={styles.uploadSubtitle}>
              Tekan untuk memilih file PDF, maksimal 10 MB
            </Text>

            {pdfFile && (
              <Text style={styles.fileName}>
                {pdfFile.name}
              </Text>
            )}

            {!pdfFile && existingPdf !== "" && (
              <Text style={styles.fileName}>
                PDF sudah tersimpan
              </Text>
            )}
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>
            Status dan Kondisi Arsip
          </Text>

          <Text style={styles.label}>Status Arsip</Text>

          <View style={styles.optionRow}>
            {STATUS_ARSIP_OPTIONS.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.option,
                  statusArsip === item && styles.optionActive,
                ]}
                onPress={() => setStatusArsip(item)}
              >
                <Text
                  style={[
                    styles.optionText,
                    statusArsip === item &&
                      styles.optionTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Kondisi Fisik</Text>

          <View style={styles.optionRow}>
            {KONDISI_FISIK_OPTIONS.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.option,
                  kondisiFisik === item && styles.optionActive,
                ]}
                onPress={() => setKondisiFisik(item)}
              >
                <Text
                  style={[
                    styles.optionText,
                    kondisiFisik === item &&
                      styles.optionTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>
            Status Tiket Terkait
          </Text>

          <View style={styles.optionRow}>
            {TIKET_STATUS_OPTIONS.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.option,
                  statusTiket === item && styles.optionActive,
                ]}
                onPress={() => setStatusTiket(item)}
              >
                <Text
                  style={[
                    styles.optionText,
                    statusTiket === item &&
                      styles.optionTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Deskripsi Arsip</Text>

          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Tuliskan keterangan tambahan arsip..."
            placeholderTextColor={Colors.textMuted}
            value={deskripsi}
            onChangeText={setDeskripsi}
            multiline
            textAlignVertical="top"
          />

          <View style={styles.submitRow}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => router.back()}
              disabled={saving}
            >
              <Text style={styles.cancelText}>Batal</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.submitButton}
              onPress={() => void handleSubmit()}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.submitText}>
                  {isEdit
                    ? "Simpan Perubahan"
                    : "Simpan Arsip Baru"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Kalender tanggal dokumen */}
      <Modal
        visible={calendarAktif !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setCalendarAktif(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.calendarCard}>
            <Text style={styles.modalTitle}>
              Pilih Tanggal
            </Text>

            <View style={styles.monthHeader}>
              <TouchableOpacity
                style={styles.monthButton}
                onPress={() =>
                  setCalendarMonth(
                    new Date(
                      calendarMonth.getFullYear(),
                      calendarMonth.getMonth() - 1,
                      1
                    )
                  )
                }
              >
                <Text style={styles.monthButtonText}>‹</Text>
              </TouchableOpacity>

              <Text style={styles.monthTitle}>
                {monthNames[calendarMonth.getMonth()]}{" "}
                {calendarMonth.getFullYear()}
              </Text>

              <TouchableOpacity
                style={styles.monthButton}
                onPress={() =>
                  setCalendarMonth(
                    new Date(
                      calendarMonth.getFullYear(),
                      calendarMonth.getMonth() + 1,
                      1
                    )
                  )
                }
              >
                <Text style={styles.monthButtonText}>›</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.calendarGrid}>
              {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map(
                (day) => (
                  <View key={day} style={styles.calendarCell}>
                    <Text style={styles.weekdayText}>{day}</Text>
                  </View>
                )
              )}

              {calendarDays.map((day, index) => (
                <View
                  key={`${day ?? "empty"}-${index}`}
                  style={styles.calendarCell}
                >
                  {day ? (
                    <TouchableOpacity
                      style={styles.dayButton}
                      onPress={() => chooseDate(day)}
                    >
                      <Text style={styles.dayText}>{day}</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.dayButton} />
                  )}
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setCalendarAktif(null)}
            >
              <Text style={styles.modalCloseText}>Batal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </WebShell>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 14,
    backgroundColor: Colors.surface,
  },
  backBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.text,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: Colors.primary,
    marginTop: 12,
    marginBottom: 14,
  },
  grid: {
    gap: 0,
  },
  gridTwo: {
    flexDirection: "row",
    gap: 16,
  },
  col: {
    flex: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 13,
    marginBottom: 14,
    fontSize: 14,
    color: Colors.text,
  },
  selectInput: {
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    minHeight: 44,
    paddingHorizontal: 13,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectText: {
    fontSize: 14,
    color: Colors.text,
  },
  placeholder: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  chevron: {
    color: Colors.textSecondary,
    fontSize: 20,
  },
  dateInput: {
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    minHeight: 44,
    paddingHorizontal: 13,
    marginBottom: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  calendarIcon: {
    fontSize: 18,
    color: Colors.primary,
  },
  helperText: {
    fontSize: 11,
    color: Colors.textMuted,
    marginBottom: 14,
    lineHeight: 16,
  },
  textArea: {
    minHeight: 92,
  },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  option: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 14,
    backgroundColor: Colors.surfaceMuted,
  },
  optionActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  optionText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  optionTextActive: {
    color: Colors.white,
  },
  uploadBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: Colors.primary,
    borderRadius: 12,
    backgroundColor: Colors.surfaceMuted,
    padding: 18,
    alignItems: "center",
    marginBottom: 16,
  },
  uploadIcon: {
    fontSize: 27,
    color: Colors.primary,
    marginBottom: 5,
  },
  uploadTitle: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "800",
  },
  uploadSubtitle: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 5,
    textAlign: "center",
  },
  fileName: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 9,
    textAlign: "center",
  },
  submitRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 10,
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: Colors.surface,
  },
  cancelText: {
    fontWeight: "600",
    color: Colors.textSecondary,
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    alignItems: "center",
  },
  submitText: {
    color: Colors.white,
    fontWeight: "700",
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: 15,
    textAlign: "center",
  },
  dropdownOption: {
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownOptionActive: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: 8,
  },
  dropdownOptionText: {
    fontSize: 14,
    color: Colors.text,
  },
  dropdownOptionTextActive: {
    color: Colors.primary,
    fontWeight: "800",
  },
  checkMark: {
    color: Colors.primary,
    fontWeight: "900",
  },
  modalClose: {
    marginTop: 15,
    padding: 12,
    borderRadius: 9,
    alignItems: "center",
    backgroundColor: Colors.primary,
  },
  modalCloseText: {
    color: Colors.white,
    fontWeight: "700",
  },
  calendarCard: {
    width: "100%",
    maxWidth: 390,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  monthButton: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: Colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  monthButtonText: {
    color: Colors.primary,
    fontSize: 25,
    fontWeight: "700",
  },
  monthTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: Colors.text,
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  calendarCell: {
    width: "14.2857%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 3,
  },
  weekdayText: {
    fontSize: 11,
    fontWeight: "800",
    color: Colors.textSecondary,
  },
  dayButton: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    fontSize: 13,
    color: Colors.text,
  },
});
