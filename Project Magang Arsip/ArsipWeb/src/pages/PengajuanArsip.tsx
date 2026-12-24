import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Clock3,
  Eye,
  FileText,
  ListChecks,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { StatCard } from "../components/StatCard";
import { createPdfSignedUrl } from "../services/pdfService";
import {
  fetchPengajuanArsip,
  putuskanPengajuanArsip,
} from "../services/pengajuanArsipService";
import type { PengajuanArsipData, PengajuanArsipStatus } from "../types/arsip";

const statusOptions: Array<"Semua" | PengajuanArsipStatus> = [
  "Semua",
  "Menunggu Persetujuan",
  "Disetujui",
  "Ditolak",
];

const formatDate = (value: string | null) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value: string | null) => {
  if (!value) return "-";
  return new Date(value).toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const statusClass = (status: PengajuanArsipStatus) => {
  if (status === "Disetujui") return "submission-status submission-approved";
  if (status === "Ditolak") return "submission-status submission-rejected";
  return "submission-status submission-pending";
};

export function PengajuanArsip() {
  const [items, setItems] = useState<PengajuanArsipData[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [pdfError, setPdfError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [status, setStatus] = useState<"Semua" | PengajuanArsipStatus>("Semua");
  const [selected, setSelected] = useState<PengajuanArsipData | null>(null);
  const [catatan, setCatatan] = useState("");

  const loadData = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setError("");
    try {
      setItems(await fetchPengajuanArsip());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Gagal memuat pengajuan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(items.map((item) => item.kategori).filter(Boolean)))],
    [items]
  );

  const counts = useMemo(() => ({
    total: items.length,
    pending: items.filter((item) => item.status === "Menunggu Persetujuan").length,
    approved: items.filter((item) => item.status === "Disetujui").length,
    rejected: items.filter((item) => item.status === "Ditolak").length,
  }), [items]);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return items.filter((item) => {
      const matchesSearch = !query || [
        item.mahasiswa_nama,
        item.mahasiswa_email || "",
        item.judul,
      ].some((value) => value.toLocaleLowerCase("id-ID").includes(query));
      return matchesSearch &&
        (kategori === "Semua" || item.kategori === kategori) &&
        (status === "Semua" || item.status === status);
    });
  }, [items, search, kategori, status]);

  const openDetail = (item: PengajuanArsipData) => {
    setSelected(item);
    setCatatan(item.catatan_admin || "");
    setError("");
    setPdfError("");
    setMessage("");
  };

  const openPdf = async (item: PengajuanArsipData, download = false) => {
    setError("");
    setPdfError("");
    const pdfWindow = window.open("about:blank", "_blank");
    try {
      const url = await createPdfSignedUrl(item.file_pdf, download);
      if (!pdfWindow) throw new Error("Browser memblokir jendela PDF. Izinkan pop-up lalu coba lagi.");
      pdfWindow.opener = null;
      pdfWindow.location.href = url;
    } catch (pdfError) {
      pdfWindow?.close();
      const message = pdfError instanceof Error ? pdfError.message : "Gagal membuka PDF.";
      setPdfError(message);
      setError(message);
    }
  };

  const decide = async (decision: "Disetujui" | "Ditolak") => {
    if (!selected || processing) return;
    if (decision === "Ditolak" && !catatan.trim()) {
      setError("Alasan penolakan wajib diisi.");
      return;
    }
    const confirmation = decision === "Disetujui"
      ? `Setujui pengajuan “${selected.judul}”? Data akan ditambahkan ke arsip utama.`
      : `Tolak pengajuan “${selected.judul}”? Alasan penolakan akan terlihat oleh mahasiswa.`;
    if (!window.confirm(confirmation)) return;

    setProcessing(true);
    setError("");
    setMessage("");
    try {
      await putuskanPengajuanArsip(selected.id, decision, catatan);
      setMessage(decision === "Disetujui"
        ? "Pengajuan disetujui dan berhasil dimasukkan ke data arsip."
        : "Pengajuan ditolak. Catatan keputusan telah disimpan.");
      setSelected(null);
      setCatatan("");
      await loadData(false);
    } catch (decisionError) {
      setError(decisionError instanceof Error ? decisionError.message : "Keputusan gagal diproses.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="submission-page">
      <section className="submission-stats" aria-label="Ringkasan pengajuan">
        <StatCard label="Total Pengajuan" value={counts.total} icon={<ListChecks size={21} />} tone="blue" />
        <StatCard label="Menunggu Persetujuan" value={counts.pending} icon={<Clock3 size={21} />} tone="orange" />
        <StatCard label="Disetujui" value={counts.approved} icon={<Check size={21} />} tone="green" />
        <StatCard label="Ditolak" value={counts.rejected} icon={<X size={21} />} tone="red" />
      </section>

      {error ? <div className="alert-error" role="alert">{error}</div> : null}
      {message ? <div className="alert-success" role="status">{message}</div> : null}

      <section className="panel submission-list-panel">
        <div className="submission-heading">
          <div>
            <h2>Pengajuan Mahasiswa</h2>
            <p className="muted">{filtered.length} dari {items.length} pengajuan</p>
          </div>
          <button className="btn btn-secondary" onClick={() => void loadData()} disabled={loading}>
            <RefreshCw size={16} />
            <span>Muat Ulang</span>
          </button>
        </div>

        <div className="toolbar submission-toolbar">
          <label className="submission-search">
            <Search size={17} aria-hidden="true" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama mahasiswa atau judul arsip" />
          </label>
          <select aria-label="Filter kategori" value={kategori} onChange={(event) => setKategori(event.target.value)}>
            {categories.map((value) => <option key={value} value={value}>{value === "Semua" ? "Semua kategori" : value}</option>)}
          </select>
          <select aria-label="Filter status" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
            {statusOptions.map((value) => <option key={value} value={value}>{value === "Semua" ? "Semua status" : value}</option>)}
          </select>
        </div>

        {loading ? <div className="loading-center">Memuat pengajuan...</div> : filtered.length === 0 ? (
          <div className="empty-state">Belum ada pengajuan yang sesuai dengan pencarian atau filter.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table submission-table">
              <thead><tr>
                <th>ID Pengajuan</th><th>Mahasiswa</th><th>Judul Arsip</th><th>Kategori</th>
                <th>Lokasi / Rak</th><th>Tanggal</th><th>Status</th><th>Aksi</th>
              </tr></thead>
              <tbody>{filtered.map((item) => (
                <tr key={item.id}>
                  <td><span className="mono-code">{item.id.slice(0, 8)}</span></td>
                  <td><div className="cell-title">{item.mahasiswa_nama || "Mahasiswa"}</div><div className="cell-sub">{item.mahasiswa_email || item.mahasiswa_id}</div></td>
                  <td className="cell-title">{item.judul}</td>
                  <td>{item.kategori}</td>
                  <td>{item.lokasi}<div className="cell-sub">{item.nomor_rak || "Rak belum dicantumkan"}</div></td>
                  <td>{formatDate(item.created_at)}</td>
                  <td><span className={statusClass(item.status)}>{item.status}</span></td>
                  <td><div className="table-actions submission-actions">
                    <button className="btn btn-outline" title="Lihat detail" onClick={() => openDetail(item)}><Eye size={15} /><span>Detail</span></button>
                    <button className="btn btn-secondary" title="Buka PDF" onClick={() => void openPdf(item)}><FileText size={15} /><span>PDF</span></button>
                  </div></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>

      {selected ? (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !processing) setSelected(null); }}>
          <section className="modal-card submission-modal" role="dialog" aria-modal="true" aria-labelledby="submission-detail-title">
            <div className="modal-header">
              <div><h2 id="submission-detail-title">Detail Pengajuan</h2><span className={statusClass(selected.status)}>{selected.status}</span></div>
              <button className="btn btn-icon btn-outline" aria-label="Tutup detail" onClick={() => setSelected(null)} disabled={processing}><X size={18} /></button>
            </div>
            <div className="submission-detail-grid">
              <Detail label="Nama mahasiswa" value={selected.mahasiswa_nama || "-"} />
              <Detail label="Email" value={selected.mahasiswa_email || "-"} />
              <Detail label="Judul arsip" value={selected.judul} />
              <Detail label="Kategori" value={selected.kategori} />
              <Detail label="Lokasi penyimpanan" value={selected.lokasi} />
              <Detail label="Nomor rak" value={selected.nomor_rak || "-"} />
              <Detail label="Nomor dokumen" value={selected.nomor_dokumen || "-"} />
              <Detail label="Tanggal dokumen" value={formatDate(selected.tanggal_dokumen)} />
              <Detail label="Tanggal pengajuan" value={formatDateTime(selected.created_at)} />
              <Detail label="Deskripsi" value={selected.deskripsi || "-"} wide />
            </div>
            <div className="submission-document-row">
              <span><FileText size={18} /> Dokumen PDF terlampir</span>
              <div className="submission-document-actions">
                <button className="btn btn-primary" onClick={() => void openPdf(selected)}><Eye size={15} /><span>Lihat PDF</span></button>
                <button className="btn btn-secondary" onClick={() => void openPdf(selected, true)}><FileText size={15} /><span>Unduh PDF</span></button>
              </div>
            </div>
            {pdfError ? <div className="alert-error" role="alert">{pdfError}</div> : null}
            {selected.status === "Menunggu Persetujuan" ? (
              <div className="submission-decision">
                <label htmlFor="admin-note">Catatan Admin <span className="muted">(wajib untuk penolakan)</span></label>
                <textarea id="admin-note" value={catatan} onChange={(event) => setCatatan(event.target.value)} rows={3} placeholder="Tulis catatan atau alasan penolakan" disabled={processing} />
                <div className="modal-footer">
                  <button className="btn btn-danger" disabled={processing} onClick={() => void decide("Ditolak")}><X size={16} /><span>Tolak</span></button>
                  <button className="btn btn-success" disabled={processing} onClick={() => void decide("Disetujui")}><Check size={16} /><span>{processing ? "Memproses..." : "Setujui"}</span></button>
                </div>
              </div>
            ) : (
              <div className="submission-history">
                <h3>Riwayat Keputusan</h3>
                <Detail label="Catatan Admin" value={selected.catatan_admin || "Tidak ada catatan."} />
                <Detail label="Waktu keputusan" value={formatDateTime(selected.decided_at)} />
                <Detail label="ID Admin" value={selected.decided_by || "-"} />
                {selected.arsip_id ? <Detail label="ID Arsip utama" value={selected.arsip_id} /> : null}
              </div>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}

function Detail({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return <div className={`submission-detail ${wide ? "submission-detail-wide" : ""}`}><span>{label}</span><strong>{value}</strong></div>;
}
