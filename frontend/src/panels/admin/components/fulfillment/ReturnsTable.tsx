import { useState } from "react";
import { Link } from "react-router-dom";
import { useReturns } from "../../hooks/useFulfillment";
import { ErrorText, Pager, EmptyRow, humanize } from "../shared/AdminUI";

export function ReturnsTable() {
  const [page, setPage] = useState(1);
  const result = useReturns(page);
  return (
    <>
      <ErrorText message={result.error} />

      <div className="table-responsive">
        <table className="table operations-table small">
          <thead className="text-secondary">
            <tr>
              <th className="fw-normal text-uppercase text-secondary">Order</th>
              <th className="fw-normal text-uppercase text-secondary">Reason</th>
              <th className="fw-normal text-uppercase text-secondary">Status</th>
              <th className="fw-normal text-uppercase text-secondary text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {!result.loading && !result.error && result.data.length === 0 && (
              <EmptyRow columns={4} message="No return requests yet." />
            )}
            {result.data.map((x) => (
              <tr key={x.id}>
                <td>
                  <Link className="text-dark fw-semibold text-decoration-none" to={`/admin/orders/${x.order_id}`}>
                    #{x.order_id}
                  </Link>
                </td>
                <td>{x.reason}</td>
                <td>
                  <span
                    className={`operations-status border px-2 py-2 small fw-semibold d-inline-block ${["approved", "received", "succeeded"].includes(x.status) ? "border-success text-success" : ["rejected", "failed"].includes(x.status) ? "border-danger text-danger" : "border-secondary text-secondary"}`}
                  >
                    {humanize(x.status)}
                  </span>
                </td>
                <td className="text-end">
                  <Link className="btn btn-outline-dark rounded-0 btn-sm" to={`/admin/fulfillment/returns/${x.id}`}>
                    VIEW RETURN
                  </Link>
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
