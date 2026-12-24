import { Eye, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import type { ArsipData } from "../types/arsip";
import { StatusBadge } from "./StatusBadge";

type ArsipTableProps = {
  items: ArsipData[];
  onEdit: (item: ArsipData) => void;
  onDelete: (item: ArsipData) => void;
};

export function ArsipTable({ items, onEdit, onDelete }: ArsipTableProps) {
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <h3>Tidak ada data arsip inventaris</h3>
        <p>Tambahkan arsip baru atau sesuaikan filter pencarian Anda.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Kode</th>
            <th>Judul Arsip</th>
            <th>Kategori</th>
            <th>Lokasi & Rak</th>
            <th>Status</th>
            <th>Kondisi</th>
            <th>PDF</th>
            <th className="no-print">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td className="mono-code">{item.id}</td>
              <td>
                <div className="cell-title">{item.judul}</div>
                {item.nomor_dokumen ? (
                  <div className="cell-sub">No: {item.nomor_dokumen}</div>
                ) : null}
              </td>
              <td>
                <StatusBadge label={item.kategori} variant="kategori" />
              </td>
              <td>
                <div>{item.lokasi}</div>
                <div className="cell-sub">{item.nomor_rak || "Rak belum diisi"}</div>
              </td>
              <td>
                <StatusBadge
                  label={item.status_arsip || "Aktif"}
                  variant="status"
                />
              </td>
              <td>
                <StatusBadge
                  label={item.kondisi_fisik || "Baik"}
                  variant="kondisi"
                />
              </td>
              <td>
                <StatusBadge
                  label={item.file_pdf ? "Tersedia" : "Belum Ada"}
                  variant="pdf"
                />
              </td>
              <td className="no-print">
                <div className="table-actions">
                  <Link
                    to={`/arsip/${encodeURIComponent(item.id)}`}
                    className="icon-btn icon-blue"
                    title="Lihat Detail"
                  >
                    <Eye size={16} />
                  </Link>
                  <button
                    className="icon-btn icon-orange"
                    title="Edit"
                    onClick={() => onEdit(item)}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="icon-btn icon-red"
                    title="Hapus"
                    onClick={() => onDelete(item)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
