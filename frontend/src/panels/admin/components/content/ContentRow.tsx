import { useNavigate } from "react-router-dom";
import type { ContentRow as ContentItem } from "../../api/content";
import { humanize } from "../shared/AdminUI";

export function ContentRow({ x }: { x: ContentItem }) {
  const navigate = useNavigate();

  return (
    <tr>
      <td>{humanize(x.kind)}</td>
      <td>{x.slug}</td>
      <td>{(x.kind === "seo" ? x.seo_title || x.title : x.title) || "—"}</td>

      <td>
        <span
          className={`operations-status border px-2 py-2 small fw-semibold d-inline-block ${
            x.enabled ? "border-success text-success" : "border-secondary text-secondary"
          }`}
        >
          {x.enabled ? "Published" : "Hidden"}
        </span>
      </td>

      <td>{["banner", "block", "footer"].includes(x.kind) ? x.sort_order : "—"}</td>

      <td className="text-end">
        <div className="d-flex justify-content-end align-items-center gap-2">
          <button
            type="button"
            className="btn btn-link text-dark p-1"
            title="Edit"
            aria-label="Edit content"
            onClick={() => navigate(`/admin/content/${x.id}/edit`)}
          >
            <i className="bi bi-pencil-square" />
          </button>

          {!["block", "seo"].includes(x.kind) && (
            <button
              type="button"
              className="btn btn-link text-danger border-0 shadow-none p-1"
              title="Delete"
              aria-label="Delete content"
              onClick={() => navigate(`/admin/content/${x.id}/delete`)}
            >
              <i className="bi bi-trash" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
