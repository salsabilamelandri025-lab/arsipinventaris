
import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { ArsipFormModal } from "../components/ArsipFormModal";
import { ArsipTable } from "../components/ArsipTable";
import { KONDISI_OPTIONS, STATUS_OPTIONS } from "../constants/config";
import {
  createArsip,
  deleteArsip,
  fetchArsipList,
  updateArsip,
} from "../services/arsipService";
import type { ArsipData } from "../types/arsip";

export function DataArsip() {
  const [items, setItems] = useState<ArsipData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [lokasi, setLokasi] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [kondisi, setKondisi] = useState("Semua");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ArsipData | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchArsipList();
      setItems(data);
    } catch (err) {
      console.error("Gagal memuat data:", err);
      setError(
        err instanceof Error ? err.message : "Gagal memuat data arsip."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(items.map((i) => i.kategori)))],
    [items]
  );

  const locations = useMemo(
    () => ["Semua", ...Array.from(new Set(items.map((i) => i.lokasi)))],
    [items]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();

    return items.filter((item) => {
      const matchSearch =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.judul.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q) ||
        item.lokasi.toLowerCase().includes(q) ||
        (item.nomor_dokumen || "").toLowerCase().includes(q) ||
        (item.nomor_rak || "").toLowerCase().includes(q);

      const matchKategori =
        kategori === "Semua" || item.kategori === kategori;

      const matchLokasi = lokasi === "Semua" || item.lokasi === lokasi;

      const matchStatus =
        status === "Semua" || (item.status_arsip || "Aktif") === status;

      const matchKondisi =
        kondisi === "Semua" || (item.kondisi_fisik || "Baik") === kondisi;

      return (
        matchSearch &&
        matchKategori &&
        matchLokasi &&
        matchStatus &&
        matchKondisi
      );
    });
  }, [items, search, kategori, lokasi, status, kondisi]);

  const handleSave = async (
    payload: ArsipData,
    originalId?: string
  ) => {
    if (saving) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (originalId) {
        await updateArsip(originalId, payload);
        setMessage(`Data arsip ${payload.id} berhasil diperbarui.`);
      } else {
        await createArsip(payload);
        setMessage(`Data arsip ${payload.id} berhasil ditambahkan.`);
      }

      setModalOpen(false);
      setEditingItem(null);

      await loadData();
    } catch (err) {
      console.error("ERROR SIMPAN ARSIP:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan data arsip. Silakan coba kembali."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ArsipData) => {
    if (
      !window.confirm(
        `Yakin ingin menghapus arsip ${item.id} (${item.judul})?`
      )
    ) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await deleteArsip(item);
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      setMessage(`Arsip ${item.id} berhasil dihapus.`);
    } catch (err) {
      console.error("ERROR HAPUS ARSIP:", err);

      setError(
        err instanceof Error ? err.message : "Gagal menghapus arsip."
      );
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h3 className="panel-title" style={{ margin: 0 }}>
            Manajemen Data Arsip Inventaris
          </h3>

          <p className="muted" style={{ margin: "4px 0 0 0" }}>
            Menampilkan {filtered.length} dari {items.length} arsip
          </p>
        </div>

        <button
          className="btn btn-primary"
          disabled={saving}
          onClick={() => {
            setEditingItem(null);
            setError("");
            setMessage("");
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          <span>Tambah Arsip</span>
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {message && <div className="alert-success">{message}</div>}

      <div className="toolbar">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari kode, judul, nomor dokumen, atau nomor rak..."
        />

        <select value={kategori} onChange={(e) => setKategori(e.target.value)}>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              Kategori: {cat}
            </option>
          ))}
        </select>

        <select value={lokasi} onChange={(e) => setLokasi(e.target.value)}>
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              Lokasi: {loc}
            </option>
          ))}
        </select>

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="Semua">Status: Semua</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <select value={kondisi} onChange={(e) => setKondisi(e.target.value)}>
          <option value="Semua">Kondisi: Semua</option>
          {KONDISI_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="loading-center">Memuat data arsip...</div>
      ) : (
        <ArsipTable
          items={filtered}
          onEdit={(item) => {
            setEditingItem(item);
            setModalOpen(true);
          }}
          onDelete={(item) => void handleDelete(item)}
        />
      )}

      <ArsipFormModal
        open={modalOpen}
        editingItem={editingItem}
        onClose={() => {
          if (!saving) {
            setModalOpen(false);
            setEditingItem(null);
          }
        }}
        onSubmit={handleSave}
      />
    </div>
  );
}
