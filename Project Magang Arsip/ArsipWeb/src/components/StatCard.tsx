import type { ReactNode } from "react";

type StatCardProps = {
  label: string;
  value: number;
  hint?: string;
  icon: ReactNode;
  tone?: "blue" | "green" | "orange" | "red" | "cyan";
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "blue",
}: StatCardProps) {
  return (
    <div className="stat-card">
      <div className={`stat-icon tone-${tone}`}>{icon}</div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {hint ? <div className="stat-hint">{hint}</div> : null}
      </div>
    </div>
  );
}
