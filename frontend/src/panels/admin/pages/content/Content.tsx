import { ContentRow } from "../../components/content/ContentRow";
import { useContent } from "../../hooks/useContent";
import { useNavigate } from "react-router-dom";
import { ErrorText, EmptyRow } from "../../components/shared/AdminUI";

export function Content() {
  const navigate = useNavigate();
  const result = useContent();
  return (
    <div className="container-fluid px-3 px-xl-5 pb-5 operations-page">
      <div className="operations-heading">
        <div>
          <h5 className="fw-semibold mb-1">CONTENT</h5>
          <p className="small text-secondary mb-0">Manage storefront sections, pages and links.</p>
        </div>
        <button className="btn btn-dark btn-sm rounded-0 px-3 py-2" onClick={() => navigate("/admin/content/create")}>
          <i className="bi bi-plus-lg me-2" />
          ADD CONTENT
        </button>
      </div>
      <ErrorText message={result.error} />
      <div className="table-responsive">
        <table className="table operations-table small">
          <thead className="text-secondary">
            <tr>
              <th className="fw-normal text-uppercase text-secondary">Type</th>
              <th className="fw-normal text-uppercase text-secondary">Identifier</th>
              <th className="fw-normal text-uppercase text-secondary">Title</th>
              <th className="fw-normal text-uppercase text-secondary">Status</th>
              <th className="fw-normal text-uppercase text-secondary">Position</th>
              <th className="fw-normal text-uppercase text-secondary text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {!result.loading && !result.error && result.data.length === 0 && (
              <EmptyRow columns={6} message="No content added yet." />
            )}
            {result.data.map((x) => (
              <ContentRow key={x.id} x={x} />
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
    </div>
  );
}
