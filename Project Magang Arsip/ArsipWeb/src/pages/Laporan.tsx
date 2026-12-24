import { useEffect, useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { KONDISI_OPTIONS, STATUS_OPTIONS } from "../constants/config";
import { fetchArsipList } from "../services/arsipService";
import type { ArsipData } from "../types/arsip";
import { exportArsipToCsv, formatTanggalIndo } from "../utils/format";

export function Laporan() {
  const [items, setItems] = useState<ArsipData[]>([]);
  const [kategori, setKategori] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [kondisi, setKondisi] = useState("Semua");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchArsipList();
        setItems(data);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(items.map((i) => i.kategori)))],
    [items]
  );

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const okKat = kategori === "Semua" || item.kategori === kategori;
      const okStatus = status === "Semua" || (item.status_arsip || "Aktif") === status;
      const okKondisi =
        kondisi === "Semua" || (item.kondisi_fisik || "Baik") === kondisi;
      return okKat && okStatus && okKondisi;
    });
  }, [items, kategori, status, kondisi]);

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h3 className="panel-title" style={{ margin: 0 }}>
            Laporan Rekap Pengarsipan Inventaris
          </h3>
          <p className="muted" style={{ margin: "4px 0 0 0" }}>
            Dicetak pada: {formatTanggalIndo(new Date().toISOString())} • Total:{" "}
            {filtered.length} arsip
          </p>
        </div>

        <div className="navbar-actions no-print">
          <button
            className="btn btn-success"
            onClick={() => exportArsipToCsv(filtered)}
            disabled={filtered.length === 0}
          >
            <Download size={16} />
            <span>Export CSV / Excel</span>
          </button>
          <button className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={16} />
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>

      <div className="toolbar no-print">
        <select value={kategori} onChange={(e) => setKategori(e.target.value)}>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              Kategori: {cat}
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
        <div className="loading-center">Menyiapkan data laporan...</div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Kode</th>
                <th>Judul Arsip</th>
                <th>Kategori</th>
                <th>Lokasi</th>
                <th>Rak</th>
                <th>Tgl Masuk</th>
                <th>Status</th>
                <th>Kondisi</th>
                <th>PDF</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, idx) => (
                <tr key={item.id}>
                  <td>{idx + 1}</td>
                  <td className="mono-code">{item.id}</td>
                  <td>{item.judul}</td>
                  <td>{item.kategori}</td>
                  <td>{item.lokasi}</td>
                  <td>{item.nomor_rak || "-"}</td>
                  <td>{formatTanggalIndo(item.tanggal_masuk)}</td>
                  <td>{item.status_arsip || "Aktif"}</td>
                  <td>{item.kondisi_fisik || "Baik"}</td>
                  <td>{item.file_pdf ? "Tersedia" : "Belum Ada"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
