import { useAudit } from "../../hooks/useAdministrator";
import { useState } from "react";
import { ErrorText, EmptyRow, Pager } from "../shared/AdminUI";

export function ActivityLog() {
  const [page, setPage] = useState(1);
  const r = useAudit(page);
  return (
    <>
      <ErrorText message={r.error} />
      {r.loading ? (
        <div className="bg-white text-center py-5 mb-3">
          <div className="spinner-border text-secondary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : r.error ? null : (
        <>
          <div className="table-responsive">
            <table className="table operations-table small">
              <thead className="text-secondary">
                <tr>
                  <th className="fw-normal text-uppercase text-secondary">Date</th>
                  <th className="fw-normal text-uppercase text-secondary">Administrator</th>
                  <th className="fw-normal text-uppercase text-secondary">Action</th>
                  <th className="fw-normal text-uppercase text-secondary">Resource</th>
                  <th className="fw-normal text-uppercase text-secondary">Status</th>
                </tr>
              </thead>
              <tbody>
                {!r.error && r.data.length === 0 && (
                  <EmptyRow columns={5} message="No administrator activity recorded yet." />
                )}
                {r.data.map((a) => (
                  <tr key={a.id}>
                    <td>{new Date(a.created_at).toLocaleString()}</td>
                    <td>{a.name ?? a.admin_id}</td>
                    <td>{a.method}</td>
                    <td>{a.path}</td>
                    <td>{a.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pager page={page} setPage={setPage} more={r.data.length === 100} />
        </>
      )}
    </>
  );
}
