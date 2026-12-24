import { useEffect, useState } from "react";
import { ArrowLeft, Pencil } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { ArsipFormModal } from "../components/ArsipFormModal";
import { PdfManager } from "../components/PdfManager";
import { StatusBadge } from "../components/StatusBadge";
import { fetchArsipById, updateArsip } from "../services/arsipService";
import type { ArsipData } from "../types/arsip";
import { formatTanggalIndo } from "../utils/format";

export function DetailArsip() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<ArsipData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      try {
        const data = await fetchArsipById(decodeURIComponent(id));
        setItem(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat detail.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id]);

  if (loading) return <div className="loading-center">Memuat detail arsip...</div>;
  if (error) return <div className="alert-error">{error}</div>;
  if (!item) {
    return (
      <div className="panel">
        <p>Data arsip tidak ditemukan.</p>
        <Link to="/arsip" className="btn btn-secondary">
          Kembali ke Data Arsip
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="panel-header">
        <Link to="/arsip" className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Kembali ke Data Arsip</span>
        </Link>
        <button className="btn btn-primary" onClick={() => setEditOpen(true)}>
          <Pencil size={16} />
          <span>Edit Metadata</span>
        </button>
      </div>

      <div className="panel">
        <div className="mono-code">{item.id}</div>
        <h2 style={{ margin: "6px 0 12px 0", color: "var(--primary-dark)" }}>
          {item.judul}
        </h2>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
          <StatusBadge label={item.kategori} variant="kategori" />
          <StatusBadge label={item.status_arsip || "Aktif"} variant="status" />
          <StatusBadge label={item.kondisi_fisik || "Baik"} variant="kondisi" />
        </div>

        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label">Lokasi / Lemari</div>
            <div className="detail-value">{item.lokasi}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Nomor Rak</div>
            <div className="detail-value">{item.nomor_rak || "-"}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Nomor Dokumen</div>
            <div className="detail-value">{item.nomor_dokumen || "-"}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Tanggal Dokumen</div>
            <div className="detail-value">{formatTanggalIndo(item.tanggal_dokumen)}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Tanggal Diterima</div>
            <div className="detail-value">{formatTanggalIndo(item.tanggal_diterima)}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Tanggal Masuk Arsip</div>
            <div className="detail-value">{formatTanggalIndo(item.tanggal_masuk)}</div>
          </div>
        </div>

        <div style={{ marginTop: "16px" }}>
          <div className="detail-label">Deskripsi Arsip</div>
          <p style={{ marginTop: "4px" }}>{item.deskripsi || "-"}</p>
        </div>
      </div>

      <PdfManager
        item={item}
        onUpdated={(newPath) =>
          setItem((prev) => (prev ? { ...prev, file_pdf: newPath } : prev))
        }
      />

      <ArsipFormModal
        open={editOpen}
        editingItem={item}
        onClose={() => setEditOpen(false)}
        onSubmit={async (payload, originalId) => {
          const updated = await updateArsip(originalId || item.id, payload);
          setItem(updated);
        }}
      />
    </div>
  );
}
