import { useStaff } from "../../hooks/useAdministrator";
import { Link } from "react-router-dom";
import { ErrorText, humanize } from "../shared/AdminUI";

export function StaffTable() {
  const r = useStaff();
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
          <div className="d-flex justify-content-end mb-4">
            <Link className="btn btn-dark btn-sm rounded-0 px-3 py-2" to="/admin/settings/staff/create">
              <i className="bi bi-plus-lg me-2" />
              ADD STAFF MEMBER
            </Link>
          </div>
          <div className="table-responsive">
            <table className="table operations-table small">
              <thead className="text-secondary">
                <tr>
                  <th className="fw-normal text-uppercase text-secondary">Name</th>
                  <th className="fw-normal text-uppercase text-secondary">Email</th>
                  <th className="fw-normal text-uppercase text-secondary">Role</th>
                  <th className="fw-normal text-uppercase text-secondary">Status</th>
                  <th className="fw-normal text-uppercase text-secondary text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {r.data.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.email}</td>
                    <td>{humanize(s.permission)}</td>
                    <td>{s.enabled ? "Active" : "Disabled"}</td>
                    <td className="text-end">
                      {s.permission !== "owner" && (
                        <Link
                          className="btn btn-outline-dark btn-sm rounded-0"
                          to={`/admin/settings/staff/${s.id}/edit`}
                        >
                          <i className="bi bi-pencil me-1" />
                          EDIT
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
