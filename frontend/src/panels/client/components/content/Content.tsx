import { API_URL as API_BASE_URL } from "../../../../config/api";
import { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import Header from "../Header";
import Footer from "../Footer";
export type ContentRow = {
  id: number;
  kind: string;
  slug: string;
  title: string;
  body: string;
  image_url: string;
  link_url: string;
  sort_order: number;
  seo_title: string;
  seo_description: string;
};
const root = API_BASE_URL;
export function useShopContent() {
  const [rows, setRows] = useState<ContentRow[] | null>(null),
    [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${root}/api/content`, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error("Content unavailable");
        return r.json();
      })
      .then(setRows)
      .catch((e) => {
        if (e.name !== "AbortError") setError(true);
      });
    return () => controller.abort();
  }, []);
  return { rows, error };
}
export function useSeo(title?: string, description?: string) {
  useEffect(() => {
    if (!title) return;
    const old = document.title;
    document.title = title;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previous = meta?.content;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.append(meta);
    }
    meta.content = description ?? "";
    return () => {
      document.title = old;
      if (previous === undefined) meta.remove();
      else meta.content = previous;
    };
  }, [title, description]);
}
export function ContentBanner({ row }: { row: ContentRow }) {
  return (
    <section className="position-relative overflow-hidden bg-white text-dark text-center">
      {row.image_url && (
        <img
          className="w-100 d-block"
          style={{ height: "clamp(280px, 65vh, 680px)", objectFit: "cover" }}
          src={row.image_url}
          alt={row.title}
        />
      )}
      <div
        className={
          row.image_url
            ? "position-absolute bottom-0 start-0 w-100 p-3 d-flex flex-column align-items-center gap-2"
            : "py-5 px-3 d-flex flex-column align-items-center gap-2"
        }
      >
        {row.title && (
          <h2
            className="fs-3 fw-bold text-uppercase mb-0 px-2 py-1"
            style={{ backgroundColor: "rgba(250,247,240,.85)" }}
          >
            {row.title}
          </h2>
        )}
        {row.body && (
          <p
            className="small mb-0 px-2 py-1"
            style={{ whiteSpace: "pre-wrap", backgroundColor: "rgba(250,247,240,.85)" }}
          >
            {row.body}
          </p>
        )}
        {row.link_url && (
          <a href={row.link_url} className="btn btn-dark rounded-0 px-4 py-2 small">
            EXPLORE
          </a>
        )}
      </div>
    </section>
  );
}
export function FooterLinks() {
  const { rows } = useShopContent();

  const links = rows?.filter((r) => r.kind === "footer" && r.link_url) ?? [];

  const middle = Math.ceil(links.length / 2);

  const groups = [links.slice(0, middle), links.slice(middle)];

  return (
    <div className="d-flex flex-column gap-3">
      {groups.map((group, index) => (
        <div key={index} className="d-flex flex-wrap gap-3">
          {group.map((r) => (
            <a key={r.id} className="text-dark text-decoration-none fw-semibold text-uppercase" href={r.link_url}>
              {r.title}
            </a>
          ))}
        </div>
      ))}
    </div>
  );
}
export function InfoPage() {
  const { slug } = useParams(),
    { rows, error } = useShopContent();
  const row = rows?.find((r) => r.kind === "page" && r.slug === slug);
  useSeo(row?.seo_title || row?.title, row?.seo_description || row?.body.slice(0, 160));
  return (
    <div className="d-flex flex-column min-vh-100 bg-white text-dark">
      <Header />
      <main className="container flex-grow-1 py-5">
        {error ? (
          <p className="small text-secondary">Could not load page.</p>
        ) : rows === null ? (
          <div className="text-center py-5">
            <div className="spinner-border text-secondary" role="status" />
          </div>
        ) : !row ? (
          <h5 className="fw-semibold text-uppercase">Page not found</h5>
        ) : (
          <div className="mx-auto" style={{ maxWidth: 800 }}>
            <h5 className="fw-semibold text-uppercase mb-4">{row.title}</h5>
            {row.image_url && <img className="img-fluid w-100 mb-4" src={row.image_url} alt={row.title} />}
            <p className="small" style={{ whiteSpace: "pre-wrap", lineHeight: 1.8 }}>
              {row.body}
            </p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export function RouteSeo() {
  const { pathname } = useLocation();
  const { rows } = useShopContent();
  const key = pathname.slice(1);
  const row = rows?.find((r) => r.kind === "seo" && r.slug === key);
  useSeo(row?.seo_title || row?.title, row?.seo_description || row?.body);
  return null;
}
