import { administratorSavingSelector } from "../../selectors/administrator";
import type { Staff } from "../../api/administrator";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "../../store";
import { updateStaffThunk } from "../../thunks/administrator";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ErrorText, humanize, EditorHeader } from "../shared/AdminUI";

export function StaffForm({ staff }: { staff: Staff }) {
  const dispatch = useDispatch<AppDispatch>();
  const busy = useSelector(administratorSavingSelector);
  const navigate = useNavigate(),
    [role, setRole] = useState(staff.permission),
    [enabled, setEnabled] = useState(staff.enabled),
    [error, setError] = useState("");
  return (
    <>
      <EditorHeader
        title="EDIT STAFF MEMBER"
        description={staff.name}
        back="/admin/settings/staff"
        form="staff-edit"
        busy={busy}
      />
      <ErrorText message={error} />
      <form
        id="staff-edit"
        className="bg-white p-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          try {
            await dispatch(updateStaffThunk(staff.id, { permission: role, enabled }));
            navigate("/admin/settings/staff");
          } catch (e) {
            setError((e as Error).message);
          }
        }}
      >
        <h6 className="fw-semibold mb-4">ACCESS SETTINGS</h6>
        <label className="d-block mb-4">
          <span className="text-secondary small d-block mb-2">ROLE</span>
          <select className="form-select rounded-0" value={role} onChange={(e) => setRole(e.target.value)}>
            {["catalog", "fulfillment", "content"].map((x) => (
              <option key={x} value={x}>
                {humanize(x)}
              </option>
            ))}
          </select>
        </label>
        <label className="d-block">
          <span className="text-secondary small d-block mb-2">STATUS</span>
          <select
            className="form-select rounded-0"
            value={enabled ? "active" : "disabled"}
            onChange={(e) => setEnabled(e.target.value === "active")}
          >
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </select>
        </label>
      </form>
    </>
  );
}
