import { useStaff } from "../../hooks/useAdministrator";
import { useParams } from "react-router-dom";
import { ErrorText, EditorHeader } from "../../components/shared/AdminUI";
import { StaffForm } from "../../components/administrator/StaffForm";

export function EditStaff() {
  const { id } = useParams();
  const r = useStaff();
  const staff = r.data.find((s) => String(s.id) === id && s.permission !== "owner");
  return (
    <div className="container-fluid px-3 px-xl-5 pb-5 operations-page">
      {!r.loading && !r.error && staff ? (
        <StaffForm key={id} staff={staff} />
      ) : (
        <>
          <EditorHeader title="EDIT STAFF MEMBER" back="/admin/settings/staff" />
          <ErrorText message={r.error || (!r.loading ? "Staff member not found or cannot be edited." : "")} />
          {r.loading && <span className="spinner-border text-secondary" />}
        </>
      )}
    </div>
  );
}
