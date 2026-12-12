import { useNavigate, useParams } from "react-router-dom";
import { SettingsContainer } from "../settings/Settings";
import { ErrorText } from "../../components/shared/AdminUI";
import { StaffTable } from "../../components/administrator/StaffTable";
import { ActivityLog } from "../../components/administrator/ActivityLog";
import { IntegrationSettings } from "../../components/administrator/IntegrationSettings";
import { NotificationSettings } from "../../components/administrator/NotificationSettings";

export function Administrators() {
  const { tab = "general" } = useParams();
  const navigate = useNavigate();
  return (
    <div className="container-fluid px-3 px-xl-5 pb-5 operations-page">
      <h5 className="fw-semibold mb-4">SETTINGS & ADMINISTRATORS</h5>
      <div className="operations-tabs d-flex flex-wrap gap-2 mb-4">
        {["general", "staff", "audit", "integrations", "notifications"].map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            className={`btn btn-sm rounded-0 px-3 py-2 ${tab === t ? "btn-dark" : "btn-outline-dark"}`}
            onClick={() => navigate(t === "general" ? "/admin/settings" : `/admin/settings/${t}`)}
          >
            {
              (
                {
                  general: "General",
                  staff: "Staff",
                  audit: "Activity log",
                  integrations: "Integrations",
                  notifications: "Notifications",
                } as Record<string, string>
              )[t]
            }
          </button>
        ))}
      </div>
      {tab === "general" ? (
        <SettingsContainer mode="general" />
      ) : tab === "staff" ? (
        <StaffTable />
      ) : tab === "audit" ? (
        <ActivityLog />
      ) : tab === "integrations" ? (
        <IntegrationSettings />
      ) : tab === "notifications" ? (
        <NotificationSettings />
      ) : (
        <ErrorText message="Unknown settings section." />
      )}
    </div>
  );
}
