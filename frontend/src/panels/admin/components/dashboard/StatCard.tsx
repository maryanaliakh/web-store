import type { StatCardProps } from "../../store/dashboard/types.ts";

export function StatCard({ title, value, icon, description }: StatCardProps) {
  return (
    <div className="d-flex justify-content-between align-items-start gap-2 h-100 small ">
      <div className="d-flex flex-column">
        <small className=" mb-4 pb-1 pt-2">{title}</small>

        <h3 className="fw-bold mb-2">{value}</h3>

        {description && <small>{description}</small>}
      </div>

      <i className={`bi ${icon} fs-5`} style={{ color: "black" }}></i>
    </div>
  );
}
