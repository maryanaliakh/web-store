import { useIntegrations } from "../../hooks/useAdministrator";
import { ErrorText, humanize } from "../shared/AdminUI";

export function IntegrationSettings() {
  const r = useIntegrations();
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
        <section className="operations-section bg-white p-4">
          <h6 className="fw-semibold mb-3">INTEGRATIONS</h6>
          <p className="small text-secondary">
            Manage credentials in the server configuration. These indicators show whether settings are present, not
            whether a connection has been verified.
          </p>
          {Object.entries(r.data ?? {}).map(([k, v]) => (
            <div key={k} className="d-flex justify-content-between align-items-center gap-3 py-3 small">
              <span className="fw-semibold">
                {(
                  {
                    s3: "Amazon S3 · Image storage",
                    email: "Email service · SMTP",
                    database: "PostgreSQL · Database",
                  } as Record<string, string>
                )[k] ?? humanize(k)}
              </span>
              <span
                className={`operations-status border px-2 py-2 small fw-semibold d-inline-block ${v ? "border-success text-success" : "border-secondary text-secondary"}`}
              >
                {v ? "Configured" : "Not configured"}
              </span>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
