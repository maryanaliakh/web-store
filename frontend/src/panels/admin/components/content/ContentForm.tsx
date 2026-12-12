import { contentSavingSelector } from "../../selectors/content";
import type { ContentRow } from "../../api/content";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "../../store";
import { saveContentThunk, uploadContentImageThunk } from "../../thunks/content";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ErrorText, humanize, EditorHeader } from "../shared/AdminUI";

export function ContentForm({ initial }: { initial: ContentRow }) {
  const dispatch = useDispatch<AppDispatch>();
  const busy = useSelector(contentSavingSelector);
  const navigate = useNavigate(),
    [draft, setDraft] = useState({
      ...initial,
      seo_title: initial.kind === "seo" ? initial.seo_title || initial.title : initial.seo_title,
      seo_description: initial.kind === "seo" ? initial.seo_description || initial.body : initial.seo_description,
    }),
    [error, setError] = useState("");
  const update = (field: keyof ContentRow, value: string | boolean | number) =>
    setDraft((d) => ({ ...d, [field]: value }));
  async function action(fn: () => Promise<unknown>) {
    setError("");
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <div className="container-fluid px-3 px-xl-5 pb-5 operations-page">
      <EditorHeader
        title={draft.id ? "EDIT CONTENT" : "ADD CONTENT"}
        description={draft.id ? draft.slug : "Create a new content item"}
        back="/admin/content"
        form="content-editor"
        busy={busy}
        saveLabel={draft.id ? "SAVE CHANGES" : "CREATE CONTENT"}
      />
      <ErrorText message={error} />
      <form
        id="content-editor"
        className="operations-section operations-editor bg-white p-4"
        onSubmit={(e) => {
          e.preventDefault();
          void action(async () => {
            await dispatch(
              saveContentThunk(
                draft.kind === "seo" ? { ...draft, title: draft.seo_title, body: draft.seo_description } : draft
              )
            );
            navigate("/admin/content");
          });
        }}
      >
        <h2 className="h6 fw-semibold text-uppercase mb-0">GENERAL INFORMATION</h2>
        <label className="d-block">
          <span className="text-secondary small mb-2 d-block text-uppercase">Type</span>
          <select
            className="form-select rounded-0"
            value={draft.kind}
            disabled={!!draft.id}
            onChange={(e) => update("kind", e.target.value)}
          >
            {["banner", "block", "page", "footer", "seo"].map((t) => (
              <option key={t} value={t}>
                {humanize(t)}
              </option>
            ))}
          </select>
        </label>
        <p className="small text-secondary">
          Use an identifier to distinguish each content item. Existing storefront blocks and SEO entries retain their
          original identifiers.
        </p>
        <label className="d-block">
          <span className="text-secondary small mb-2 d-block text-uppercase">Identifier</span>
          <input
            className="form-control rounded-0"
            required
            readOnly={!!draft.id}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            value={draft.slug}
            onChange={(e) => update("slug", e.target.value)}
          />
        </label>
        {draft.kind !== "seo" && (
          <label className="d-block">
            <span className="text-secondary small mb-2 d-block text-uppercase">Title</span>
            <input
              className="form-control rounded-0"
              maxLength={200}
              value={draft.title}
              onChange={(e) => update("title", e.target.value)}
            />
          </label>
        )}
        {["banner", "block", "page"].includes(draft.kind) && (
          <label className="d-block">
            <span className="text-secondary small mb-2 d-block text-uppercase">Text / description</span>
            <textarea
              className="form-control rounded-0"
              rows={5}
              maxLength={20000}
              value={draft.body}
              onChange={(e) => update("body", e.target.value)}
            />
          </label>
        )}
        {["page", "seo"].includes(draft.kind) && (
          <>
            <label className="d-block">
              <span className="text-secondary small mb-2 d-block text-uppercase">SEO title</span>
              <input
                className="form-control rounded-0"
                maxLength={200}
                value={draft.seo_title}
                onChange={(e) => update("seo_title", e.target.value)}
              />
            </label>
            <label className="d-block">
              <span className="text-secondary small mb-2 d-block text-uppercase">SEO description</span>
              <textarea
                className="form-control rounded-0"
                maxLength={320}
                value={draft.seo_description}
                onChange={(e) => update("seo_description", e.target.value)}
              />
            </label>
          </>
        )}
        {["banner", "page"].includes(draft.kind) && (
          <>
            <label className="d-block">
              <span className="text-secondary small mb-2 d-block text-uppercase">Image URL</span>
              <input
                className="form-control rounded-0"
                value={draft.image_url}
                onChange={(e) => update("image_url", e.target.value)}
              />
            </label>
            <label className="d-block">
              <span className="text-secondary small mb-2 d-block text-uppercase">Upload image</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="form-control rounded-0"
                disabled={busy}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const form = new FormData();
                  form.append("image", file);
                  void action(async () => {
                    const image = await dispatch(uploadContentImageThunk(form));
                    update("image_url", image.url);
                  });
                }}
              />
            </label>
            {draft.image_url && (
              <img
                src={draft.image_url}
                alt="Preview"
                style={{ maxWidth: 200, maxHeight: 120, objectFit: "contain" }}
              />
            )}
          </>
        )}
        {["banner", "footer"].includes(draft.kind) && (
          <label className="d-block">
            <span className="text-secondary small mb-2 d-block text-uppercase">Link URL</span>
            <input
              className="form-control rounded-0"
              value={draft.link_url}
              onChange={(e) => update("link_url", e.target.value)}
            />
          </label>
        )}
        {["banner", "block", "footer"].includes(draft.kind) && (
          <label className="d-block">
            <span className="text-secondary small mb-2 d-block text-uppercase">Display order</span>
            <input
              type="number"
              min="0"
              className="form-control rounded-0"
              value={draft.sort_order}
              onChange={(e) => update("sort_order", Number(e.target.value))}
            />
          </label>
        )}
        <label className="my-2 small text-secondary">
          <input
            className="form-check-input rounded-0 me-1"
            type="checkbox"
            checked={draft.enabled}
            onChange={(e) => update("enabled", e.target.checked)}
          />{" "}
          Published
        </label>
      </form>
    </div>
  );
}
