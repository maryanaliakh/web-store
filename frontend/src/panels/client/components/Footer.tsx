import { FooterLinks } from "./content/Content";
import { useStoreConfig } from "../../../common/StoreConfig";

export default function Footer() {
  const config = useStoreConfig();

  const linkClass = "text-dark text-decoration-none border-0 bg-transparent p-0 fw-semibold";

  return (
    <footer
      className="container-fluid border-top px-4 pt-4 pb-4"
      style={{ borderRadius: "0 0 24px 24px", background: "#fff" }}
    >
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-4">
        <div className="d-flex flex-column gap-3 small">
          <FooterLinks />
        </div>

        <div className="d-flex flex-column align-items-end gap-2 small">
          <div>
            <i className="bi bi-globe fs-6 mx-2" />
            <span className="fw-semibold small">POLAND | EUROPE</span>
          </div>

          {config.support_email && (
            <a className={linkClass} href={`mailto:${config.support_email}`}>
              {config.support_email}
            </a>
          )}

          {config.support_phone && (
            <a className={linkClass} href={`tel:${config.support_phone}`}>
              {config.support_phone}
            </a>
          )}

          <div className="fw-semibold small">
            © {new Date().getFullYear()} {config.store_name.toUpperCase()}. ALL RIGHTS RESERVED.
          </div>
        </div>
      </div>
    </footer>
  );
}
