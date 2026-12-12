import { useNavigate } from "react-router-dom";
import type { Variant } from "../../api/inventory";
import { humanize } from "../shared/AdminUI";
export function InventoryRow({ v, threshold }: { v: Variant; threshold: number }) {
  const navigate = useNavigate();
  return (
    <tr>
      <td>{v.products.name}</td>
      <td>{v.size.toUpperCase()}</td>
      <td>{humanize(v.color)}</td>
      <td>{v.stock}</td>
      <td>
        <span
          className={`operations-status border px-2 py-2 small fw-semibold d-inline-block ${v.stock === 0 ? "border-danger text-danger" : v.stock <= threshold ? "border-warning text-warning-emphasis" : "border-success text-success"}`}
        >
          {v.stock === 0 ? "Out of stock" : v.stock <= threshold ? "Low stock" : "In stock"}
        </span>
      </td>
      <td className="text-end">
        <button className="btn btn-link text-dark p-1" onClick={() => navigate(`/admin/inventory/${v.id}/edit`)}>
          <i className="bi bi-pencil-square" />
        </button>
      </td>
    </tr>
  );
}
