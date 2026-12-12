import { InventoryFilters } from "../../components/inventory/InventoryFilters";
import { InventoryRow } from "../../components/inventory/InventoryRow";
import { useInventory } from "../../hooks/useInventory";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ErrorText, Pager, EmptyRow } from "../../components/shared/AdminUI";
export function Inventory() {
  const [q, setQ] = useState(""),
    [threshold, setThreshold] = useState(5),
    [low, setLow] = useState(false),
    [page, setPage] = useState(1);
  const result = useInventory({ q, threshold, low, page });
  return (
    <div className="container-fluid px-3 px-xl-5 pb-5 operations-page">
      <div className="operations-heading">
        <div>
          <h5 className="fw-semibold mb-1">INVENTORY</h5>
          <p className="small text-secondary mb-0">Manage stock by product, size and color.</p>
        </div>
        <Link className="btn btn-outline-dark rounded-0 btn-sm px-3 py-2" to="/admin/inventory/history">
          STOCK HISTORY
        </Link>
      </div>
      <ErrorText message={result.error} />
      <InventoryFilters
        q={q}
        low={low}
        threshold={threshold}
        setQ={setQ}
        setLow={setLow}
        setThreshold={setThreshold}
        setPage={setPage}
      />
      <div className="table-responsive">
        <table className="table operations-table small">
          <thead className="text-secondary">
            <tr>
              {["Product", "Size", "Color", "Stock", "Status", "Actions"].map((x) => (
                <th key={x} className={`fw-normal text-uppercase text-secondary${x === "Actions" ? " text-end" : ""}`}>
                  {x}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!result.loading && !result.error && result.data.rows.length === 0 && (
              <EmptyRow columns={6} message="No matching stock items." />
            )}
            {result.data.rows.map((v) => (
              <InventoryRow key={v.id} v={v} threshold={threshold} />
            ))}
          </tbody>
        </table>
      </div>
      {result.loading && (
        <div className="bg-white text-center py-5 mb-3">
          <div className="spinner-border text-secondary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}
      <Pager page={page} setPage={setPage} more={page * 50 < result.data.total} />
    </div>
  );
}
