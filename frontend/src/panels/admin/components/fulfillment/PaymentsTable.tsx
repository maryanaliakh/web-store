import { useState } from "react";
import { Link } from "react-router-dom";
import { usePayments } from "../../hooks/useFulfillment";
import { ErrorText, Pager, EmptyRow, humanize } from "../shared/AdminUI";

export function PaymentsTable() {
  const [page, setPage] = useState(1);
  const result = usePayments(page);
  return (
    <>
      <ErrorText message={result.error} />
      <p className="text-secondary small">
        Test payments are simulated. Live payments require confirmation from a payment provider.
      </p>
      <div className="table-responsive">
        <table className="table operations-table small">
          <thead className="text-secondary">
            <tr>
              <th className="fw-normal text-uppercase text-secondary">Order</th>
              <th className="fw-normal text-uppercase text-secondary">Method</th>
              <th className="fw-normal text-uppercase text-secondary">Status</th>
              <th className="fw-normal text-uppercase text-secondary">Total</th>
              <th className="fw-normal text-uppercase text-secondary">Transaction</th>
            </tr>
          </thead>
          <tbody>
            {!result.loading && !result.error && result.data.length === 0 && (
              <EmptyRow columns={5} message="No payments found." />
            )}
            {result.data.map((x) => (
              <tr key={x.id}>
                <td>
                  <Link className="text-dark fw-semibold text-decoration-none" to={`/admin/orders/${x.order_id}`}>
                    #{x.order_id}
                  </Link>
                </td>
                <td>{x.method}</td>
                <td>
                  <span
                    className={`operations-status border px-2 py-2 small fw-semibold d-inline-block ${["approved", "received", "succeeded"].includes(x.status) ? "border-success text-success" : ["rejected", "failed"].includes(x.status) ? "border-danger text-danger" : "border-secondary text-secondary"}`}
                  >
                    {humanize(x.status)}
                  </span>
                </td>
                <td>{Number(x.orders.total).toFixed(2)}</td>
                <td>
                  {x.transaction_id?.startsWith("TEST-") ? `${x.transaction_id} (test)` : (x.transaction_id ?? "—")}
                </td>
              </tr>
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
      <Pager page={page} setPage={setPage} more={result.data.length === 50} />
    </>
  );
}
