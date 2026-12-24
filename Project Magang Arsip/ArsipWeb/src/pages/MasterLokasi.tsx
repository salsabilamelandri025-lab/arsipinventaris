import { useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  addKategoriMaster,
  addLokasiRakMaster,
  deleteKategoriMaster,
  deleteLokasiRakMaster,
  fetchKategoriMaster,
  fetchLokasiRakMaster,
} from "../services/masterService";
import type { KategoriMaster, LokasiRakMaster } from "../types/arsip";

export function MasterLokasi() {
  const [kategoriList, setKategoriList] = useState<KategoriMaster[]>([]);
  const [lokasiList, setLokasiList] = useState<LokasiRakMaster[]>([]);
  const [katFallback, setKatFallback] = useState(false);
  const [lokFallback, setLokFallback] = useState(false);
  const [error, setError] = useState("");

  const [katNama, setKatNama] = useState("");
  const [katKet, setKatKet] = useState("");

  const [lokNama, setLokNama] = useState("");
  const [rakNomor, setRakNomor] = useState("");
  const [rakKapasitas, setRakKapasitas] = useState("");
  const [rakKet, setRakKet] = useState("");

  const loadAll = async () => {
    try {
      const [kat, lok] = await Promise.all([
        fetchKategoriMaster(),
        fetchLokasiRakMaster(),
      ]);
      setKategoriList(kat.items);
      setKatFallback(kat.usingFallback);
      setLokasiList(lok.items);
      setLokFallback(lok.usingFallback);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat master data.");
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const handleAddKategori = async (e: FormEvent) => {
    e.preventDefault();
    if (!katNama.trim()) return;
    setError("");
    try {
      await addKategoriMaster(katNama, katKet);
      setKatNama("");
      setKatKet("");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambah kategori.");
    }
  };

  const handleAddLokasi = async (e: FormEvent) => {
    e.preventDefault();
    if (!lokNama.trim() || !rakNomor.trim()) return;
    setError("");
    try {
      await addLokasiRakMaster(
        lokNama,
        rakNomor,
        rakKapasitas ? Number(rakKapasitas) : null,
        rakKet
      );
      setLokNama("");
      setRakNomor("");
      setRakKapasitas("");
      setRakKet("");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambah lokasi/rak.");
    }
  };

  return (
    <div>
      {katFallback || lokFallback ? (
        <div className="alert-info">
          Tabel <code>kategori_master</code> atau <code>lokasi_rak</code> belum
          ditemukan di Supabase. Data saat ini ditampilkan otomatis dari tabel{" "}
          <code>arsip</code>. Jalankan <code>supabase/schema.sql</code> dan{" "}
          <code>supabase/policies.sql</code> untuk mengaktifkan penyimpanan master penuh.
        </div>
      ) : null}

      {error ? <div className="alert-error">{error}</div> : null}

      <div className="grid-2">
        <div className="panel">
          <h3 className="panel-title">Master Kategori Arsip</h3>

          {!katFallback ? (
            <form onSubmit={(e) => void handleAddKategori(e)} className="toolbar">
              <input
                value={katNama}
                onChange={(e) => setKatNama(e.target.value)}
                placeholder="Nama kategori baru"
                required
              />
              <input
                value={katKet}
                onChange={(e) => setKatKet(e.target.value)}
                placeholder="Keterangan singkat"
              />
              <button type="submit" className="btn btn-primary">
                <Plus size={16} />
                <span>Tambah</span>
              </button>
            </form>
          ) : null}

          <table className="data-table">
            <thead>
              <tr>
                <th>Kategori</th>
                <th>Keterangan</th>
                {!katFallback ? <th>Aksi</th> : null}
              </tr>
            </thead>
            <tbody>
              {kategoriList.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.nama}</strong>
                  </td>
                  <td className="muted">{row.keterangan || "-"}</td>
                  {!katFallback ? (
                    <td>
                      <button
                        className="icon-btn icon-red"
                        onClick={async () => {
                          await deleteKategoriMaster(row.id);
                          await loadAll();
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel">
          <h3 className="panel-title">Master Lokasi & Nomor Rak</h3>

          {!lokFallback ? (
            <form onSubmit={(e) => void handleAddLokasi(e)} className="form-grid" style={{ marginBottom: 14 }}>
              <label className="form-field">
                <span>Lokasi / Lemari</span>
                <input
                  value={lokNama}
                  onChange={(e) => setLokNama(e.target.value)}
                  placeholder="Lemari A"
                  required
                />
              </label>
              <label className="form-field">
                <span>Nomor Rak</span>
                <input
                  value={rakNomor}
                  onChange={(e) => setRakNomor(e.target.value)}
                  placeholder="Rak A-01"
                  required
                />
              </label>
              <label className="form-field">
                <span>Kapasitas (opsional)</span>
                <input
                  type="number"
                  value={rakKapasitas}
                  onChange={(e) => setRakKapasitas(e.target.value)}
                  placeholder="50"
                />
              </label>
              <label className="form-field">
                <span>Keterangan</span>
                <input
                  value={rakKet}
                  onChange={(e) => setRakKet(e.target.value)}
                  placeholder="Arsip aktif"
                />
              </label>
              <button type="submit" className="btn btn-primary full-span">
                <Plus size={16} />
                <span>Tambah Lokasi & Rak</span>
              </button>
            </form>
          ) : null}

          <table className="data-table">
            <thead>
              <tr>
                <th>Lokasi</th>
                <th>Nomor Rak</th>
                <th>Kapasitas</th>
                {!lokFallback ? <th>Aksi</th> : null}
              </tr>
            </thead>
            <tbody>
              {lokasiList.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.lokasi}</strong>
                  </td>
                  <td>{row.nomor_rak}</td>
                  <td>{row.kapasitas ?? "-"}</td>
                  {!lokFallback ? (
                    <td>
                      <button
                        className="icon-btn icon-red"
                        onClick={async () => {
                          await deleteLokasiRakMaster(row.id);
                          await loadAll();
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
