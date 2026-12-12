import { contentSavingSelector } from "../../selectors/content";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "../../store";
import { deleteContentThunk } from "../../thunks/content";
import { useContent } from "../../hooks/useContent";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ErrorText, EditorHeader } from "../../components/shared/AdminUI";

export function DeleteContent() {
  const dispatch = useDispatch<AppDispatch>();
  const busy = useSelector(contentSavingSelector);
  const { id } = useParams();
  const navigate = useNavigate(),
    r = useContent(),
    [error, setError] = useState("");
  const item = r.data.find((x) => String(x.id) === id && !["block", "seo"].includes(x.kind));
  return (
    <div className="container-fluid px-3 px-xl-5 pb-5 operations-page">
      <EditorHeader title="DELETE CONTENT" back="/admin/content" />
      <ErrorText message={error || r.error || (!r.loading && !item ? "Content not found or cannot be deleted." : "")} />
      {r.loading ? (
        <span className="spinner-border text-secondary" />
      ) : (
        item && (
          <section className="bg-white p-4">
            <h6 className="fw-semibold mb-4">CONFIRM DELETION</h6>
            <p className="small">Delete {item.title || item.slug}? This action cannot be undone.</p>
            <button
              className="btn btn-outline-danger rounded-0 px-4 py-2"
              disabled={busy}
              onClick={async () => {
                setError("");
                try {
                  await dispatch(deleteContentThunk(id!));
                  navigate("/admin/content");
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
            >
              DELETE CONTENT
            </button>
          </section>
        )
      )}
    </div>
  );
}
