import { useRef, useState } from "react";
import { Download, ExternalLink, Trash2, Upload } from "lucide-react";
import {
  createPdfSignedUrl,
  removePdfFromArsip,
  uploadPdfArsip,
} from "../services/pdfService";
import type { ArsipData } from "../types/arsip";

type PdfManagerProps = {
  item: ArsipData;
  onUpdated: (newPath: string | null) => void;
};

export function PdfManager({ item, onUpdated }: PdfManagerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleOpen = async (forDownload: boolean) => {
    if (!item.file_pdf) return;
    setBusy(true);
    setError("");
    try {
      const url = await createPdfSignedUrl(item.file_pdf, forDownload);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuka PDF.");
    } finally {
      setBusy(false);
    }
  };

  const handleUpload = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const path = await uploadPdfArsip(item.id, file);
      onUpdated(path);
      setMessage("Dokumen PDF berhasil diunggah.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF gagal diunggah.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleDelete = async () => {
    if (!item.file_pdf) return;
    if (!window.confirm("Yakin ingin menghapus file PDF ini?")) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await removePdfFromArsip(item.id, item.file_pdf);
      onUpdated(null);
      setMessage("Dokumen PDF berhasil dihapus.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF gagal dihapus.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel">
      <h3 className="panel-title">Manajemen Dokumen PDF</h3>
      <p className="muted">
        {item.file_pdf
          ? "Dokumen PDF tersedia. Maksimal ukuran file 10 MB."
          : "Belum ada dokumen PDF yang terunggah untuk arsip ini."}
      </p>

      {error ? <div className="alert-error">{error}</div> : null}
      {message ? <div className="alert-success">{message}</div> : null}

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        style={{ display: "none" }}
        onChange={(e) => void handleUpload(e.target.files?.[0])}
      />

      <div className="pdf-actions-row">
        {item.file_pdf ? (
          <>
            <button
              className="btn btn-primary"
              disabled={busy}
              onClick={() => void handleOpen(false)}
            >
              <ExternalLink size={16} />
              <span>Lihat PDF</span>
            </button>
            <button
              className="btn btn-success"
              disabled={busy}
              onClick={() => void handleOpen(true)}
            >
              <Download size={16} />
              <span>Download PDF</span>
            </button>
          </>
        ) : null}

        <button
          className="btn btn-secondary"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={16} />
          <span>{item.file_pdf ? "Ganti PDF" : "Upload PDF"}</span>
        </button>

        {item.file_pdf ? (
          <button
            className="btn btn-danger"
            disabled={busy}
            onClick={() => void handleDelete()}
          >
            <Trash2 size={16} />
            <span>Hapus PDF</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
