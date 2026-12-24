
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  FileCheck2,
  FolderKanban,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";
import { StatCard } from "../components/StatCard";
import { StatusBadge } from "../components/StatusBadge";
import { fetchArsipList } from "../services/arsipService";
import type { ArsipData } from "../types/arsip";

export function Dashboard() {
  const [items, setItems] = useState<ArsipData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [tanggalHariIni, setTanggalHariIni] = useState(() =>
    new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    }).format(new Date())
  );

  // Memperbarui tanggal secara otomatis
  useEffect(() => {
    const updateTanggal = () => {
      const tanggal = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      }).format(new Date());

      setTanggalHariIni(tanggal);
    };

    updateTanggal();

    const interval = window.setInterval(updateTanggal, 60000);

    return () => window.clearInterval(interval);
  }, []);

  // Mengambil data arsip
  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchArsipList();
        setItems(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Gagal memuat statistik."
        );
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  // Menghitung statistik arsip
  const stats = useMemo(() => {
    const total = items.length;
    const aktif = items.filter(
      (i) => (i.status_arsip || "Aktif") === "Aktif"
    ).length;

    const rusak = items.filter(
      (i) => (i.kondisi_fisik || "Baik") !== "Baik"
    ).length;

    const pdf = items.filter((i) => Boolean(i.file_pdf)).length;

    const kategoriSet = new Set(items.map((i) => i.kategori));
    const lokasiSet = new Set(items.map((i) => i.lokasi));

    const byKategori = new Map<string, number>();
    const byLokasi = new Map<string, number>();

    for (const item of items) {
      byKategori.set(
        item.kategori,
        (byKategori.get(item.kategori) || 0) + 1
      );

      byLokasi.set(
        item.lokasi,
        (byLokasi.get(item.lokasi) || 0) + 1
      );
    }

    return {
      total,
      aktif,
      tidakAktif: total - aktif,
      rusak,
      pdf,
      belumPdf: total - pdf,
      jumlahKategori: kategoriSet.size,
      jumlahLokasi: lokasiSet.size,
      kategoriRows: Array.from(byKategori.entries()).sort(
        (a, b) => b[1] - a[1]
      ),
      lokasiRows: Array.from(byLokasi.entries()).sort(
        (a, b) => b[1] - a[1]
      ),
    };
  }, [items]);

  return (
    <div>
      {/* TANGGAL HARI INI */}
      <div className="tanggal-dashboard">
        <span className="tanggal-icon">📅</span>
        <span>{tanggalHariIni}</span>
      </div>

      {loading ? (
        <div className="loading-center">
          Memuat dashboard inventaris...
        </div>
      ) : error ? (
        <div className="alert-error">{error}</div>
      ) : (
        <>
          {/* STATISTIK */}
          <div className="stats-grid">
            <StatCard
              label="Total Arsip"
              value={stats.total}
              hint={`${stats.tidakAktif} tidak aktif`}
              icon={<Archive size={22} />}
              tone="blue"
            />

            <StatCard
              label="Arsip Aktif"
              value={stats.aktif}
              icon={<CheckCircle2 size={22} />}
              tone="green"
            />

            <StatCard
              label="Memiliki PDF"
              value={stats.pdf}
              hint={`${stats.belumPdf} belum ada PDF`}
              icon={<FileCheck2 size={22} />}
              tone="cyan"
            />

            <StatCard
              label="Perlu Perhatian"
              value={stats.rusak}
              hint="Kondisi rusak ringan/berat"
              icon={<AlertTriangle size={22} />}
              tone="orange"
            />

            <StatCard
              label="Kategori"
              value={stats.jumlahKategori}
              icon={<FolderKanban size={22} />}
              tone="blue"
            />

            <StatCard
              label="Lokasi / Lemari"
              value={stats.jumlahLokasi}
              icon={<MapPin size={22} />}
              tone="cyan"
            />
          </div>

          {/* DISTRIBUSI KATEGORI DAN LOKASI */}
          <div className="grid-2">
            <div className="panel">
              <h3 className="panel-title">
                Distribusi per Kategori
              </h3>

              {stats.kategoriRows.length === 0 ? (
                <p className="muted">Belum ada data arsip.</p>
              ) : (
                stats.kategoriRows.map(([name, count]) => (
                  <div className="bar-row" key={name}>
                    <div className="bar-label">
                      <span>{name}</span>
                      <strong>{count} arsip</strong>
                    </div>

                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${Math.max(
                            4,
                            Math.round(
                              (count / Math.max(stats.total, 1)) * 100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="panel">
              <h3 className="panel-title">
                Distribusi per Lokasi / Lemari
              </h3>

              {stats.lokasiRows.length === 0 ? (
                <p className="muted">Belum ada data lokasi.</p>
              ) : (
                stats.lokasiRows.map(([name, count]) => (
                  <div className="bar-row" key={name}>
                    <div className="bar-label">
                      <span>{name}</span>
                      <strong>{count} arsip</strong>
                    </div>

                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${Math.max(
                            4,
                            Math.round(
                              (count / Math.max(stats.total, 1)) * 100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* TABEL ARSIP TERBARU */}
          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title" style={{ margin: 0 }}>
                Arsip Inventaris Terbaru
              </h3>

              <Link to="/arsip" className="btn btn-primary">
                Kelola Semua Arsip
              </Link>
            </div>

            {items.length === 0 ? (
              <p className="muted">
                Belum ada arsip yang tercatat.
              </p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Kode</th>
                      <th>Judul</th>
                      <th>Kategori</th>
                      <th>Lokasi & Rak</th>
                      <th>Kondisi</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {items.slice(0, 6).map((item) => (
                      <tr key={item.id}>
                        <td className="mono-code">
                          <Link
                            to={`/arsip/${encodeURIComponent(item.id)}`}
                          >
                            {item.id}
                          </Link>
                        </td>

                        <td>{item.judul}</td>

                        <td>
                          <StatusBadge
                            label={item.kategori}
                            variant="kategori"
                          />
                        </td>

                        <td>
                          {item.lokasi}{" "}
                          {item.nomor_rak
                            ? `• ${item.nomor_rak}`
                            : ""}
                        </td>

                        <td>
                          <StatusBadge
                            label={item.kondisi_fisik || "Baik"}
                            variant="kondisi"
                          />
                        </td>

                        <td>
                          <StatusBadge
                            label={item.status_arsip || "Aktif"}
                            variant="status"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
