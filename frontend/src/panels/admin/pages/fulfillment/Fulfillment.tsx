import { useNavigate, useParams } from "react-router-dom";
import { ErrorText, humanize } from "../../components/shared/AdminUI";
import { PaymentsTable } from "../../components/fulfillment/PaymentsTable";
import { ReturnsTable } from "../../components/fulfillment/ReturnsTable";
import { SettingsContainer } from "../settings/Settings";

export function Fulfillment() {
  const { tab = "payments" } = useParams();
  const navigate = useNavigate();
  return (
    <div className="container-fluid px-3 px-xl-5 pb-5 operations-page">
      <h5 className="fw-semibold mb-4">SHIPPING, PAYMENTS & RETURNS</h5>
      <div className="operations-tabs d-flex flex-wrap gap-2 mb-4">
        {["payments", "returns", "configuration"].map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            className={`btn btn-sm rounded-0 px-3 py-2 ${tab === t ? "btn-dark" : "btn-outline-dark"}`}
            onClick={() => {
              navigate(t === "payments" ? "/admin/fulfillment" : `/admin/fulfillment/${t}`);
            }}
          >
            {t === "configuration" ? "Shipping & payment settings" : humanize(t)}
          </button>
        ))}
      </div>
      {tab === "configuration" ? (
        <SettingsContainer mode="fulfillment" />
      ) : tab === "payments" ? (
        <PaymentsTable />
      ) : tab === "returns" ? (
        <ReturnsTable />
      ) : (
        <ErrorText message="Unknown fulfillment section." />
      )}
    </div>
  );
}
