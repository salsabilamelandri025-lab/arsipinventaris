type StatusBadgeProps = {
  label: string;
  variant?: "kategori" | "status" | "kondisi" | "pdf";
};

export function StatusBadge({ label, variant = "kategori" }: StatusBadgeProps) {
  let cls = "badge-blue";

  if (variant === "status") {
    cls = label === "Aktif" ? "badge-green" : "badge-red";
  } else if (variant === "kondisi") {
    cls =
      label === "Baik"
        ? "badge-cyan"
        : label === "Rusak Ringan"
        ? "badge-orange"
        : "badge-red";
  } else if (variant === "pdf") {
    cls = label === "Tersedia" ? "badge-green" : "badge-gray";
  }

  return <span className={`badge ${cls}`}>{label}</span>;
}
