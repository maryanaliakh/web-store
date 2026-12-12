import "./admin-modules.css";
import { Link } from "react-router-dom";
export function ErrorText({ message }: { message: string }) {
  return message ? (
    <div className="alert alert-danger rounded-0 small" role="alert">
      {message}
    </div>
  ) : null;
}
export function EmptyRow({ columns, message }: { columns: number; message: string }) {
  return (
    <tr>
      <td colSpan={columns} className="operations-empty text-center">
        <i className="bi bi-inbox fs-2 d-block mb-2" />
        <span>{message}</span>
      </td>
    </tr>
  );
}
export function humanize(value: string) {
  return value.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase());
}
export function Pager({ page, setPage, more }: { page: number; setPage: (v: number) => void; more: boolean }) {
  if (page === 1 && !more) return null;
  return (
    <div className="d-flex justify-content-end align-items-center gap-3 mt-4">
      <span className="small text-secondary">Page {page}</span>
      <div className="d-flex gap-2">
        <button
          type="button"
          className="btn btn-outline-dark btn-sm rounded-0"
          aria-label="Previous page"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          <i className="bi bi-chevron-left" />
        </button>
        <button
          type="button"
          className="btn btn-outline-dark btn-sm rounded-0"
          aria-label="Next page"
          disabled={!more}
          onClick={() => setPage(page + 1)}
        >
          <i className="bi bi-chevron-right" />
        </button>
      </div>
    </div>
  );
}

export function EditorHeader({
  title,
  description,
  back,
  form,
  busy = false,
  saveLabel = "SAVE CHANGES",
}: {
  title: string;
  description?: string;
  back: string;
  form?: string;
  busy?: boolean;
  saveLabel?: string;
}) {
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h5 className="fw-semibold mt-3 mb-1">{title}</h5>
        {description && <span className="small text-secondary">{description}</span>}
      </div>
      <div className="d-flex flex-wrap gap-2">
        <Link to={back} className="btn btn-outline-dark rounded-0 px-4 py-2">
          <span className="small">{form ? "CANCEL" : "BACK"}</span>
        </Link>
        {form && (
          <button
            type="submit"
            form={form}
            disabled={busy}
            className="btn btn-dark rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"
          >
            <i className="bi bi-check-lg" />
            <span className="small">{busy ? "SAVING..." : saveLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
