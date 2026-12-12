import { useStockHistory } from "../../hooks/useInventory";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { ErrorText, Pager, EmptyRow, EditorHeader } from "../../components/shared/AdminUI";

export function StockHistory() {
  const { id } = useParams();
  const [movementPage, setMovementPage] = useState(1);
  const movements = useStockHistory({ id, page: movementPage });
  return (
    <div className="container-fluid px-3 px-xl-5 pb-5 operations-page">
      <EditorHeader
        title="STOCK HISTORY"
        description={id ? `Stock movements for variant #${id}` : "All stock movements"}
        back={id ? `/admin/inventory/${id}/edit` : "/admin/inventory"}
      />
      <ErrorText message={movements.error} />
      {movements.loading && (
        <div className="text-center py-4">
          <span className="spinner-border text-secondary" />
        </div>
      )}
      <div className="table-responsive">
        <table className="table operations-table small">
          <thead className="text-secondary">
            <tr>
              <th className="fw-normal text-uppercase text-secondary">Date</th>
              <th className="fw-normal text-uppercase text-secondary">Product / variant</th>
              <th className="fw-normal text-uppercase text-secondary">Before</th>
              <th className="fw-normal text-uppercase text-secondary">After</th>
              <th className="fw-normal text-uppercase text-secondary">Reason</th>
              <th className="fw-normal text-uppercase text-secondary">Admin ID</th>
            </tr>
          </thead>
          <tbody>
            {!movements.loading && !movements.error && movements.data.length === 0 && (
              <EmptyRow columns={6} message="No stock movements recorded yet." />
            )}
            {movements.data.map((m) => (
              <tr key={m.id}>
                <td>{new Date(m.created_at).toLocaleString()}</td>
                <td>
                  {m.product_name ?? (id ? "Variant" : "Deleted product")} / #{m.variant_id ?? id} {m.size} {m.color}
                </td>
                <td>{m.before_stock}</td>
                <td>{m.after_stock}</td>
                <td>{m.reason}</td>
                <td>{m.admin_id ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!id && <Pager page={movementPage} setPage={setMovementPage} more={movements.data.length === 100} />}
    </div>
  );
}
