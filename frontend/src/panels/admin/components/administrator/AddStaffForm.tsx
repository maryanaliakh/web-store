import { administratorSavingSelector } from "../../selectors/administrator";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "../../store";
import { addStaffThunk } from "../../thunks/administrator";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ErrorText, humanize, EditorHeader } from "../shared/AdminUI";

export function AddStaffForm() {
  const dispatch = useDispatch<AppDispatch>();
  const busy = useSelector(administratorSavingSelector);
  const navigate = useNavigate(),
    [error, setError] = useState(""),
    [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [role, setRole] = useState("catalog");
  const roles = ["catalog", "fulfillment", "content"];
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
        title="ADD STAFF MEMBER"
        description="Create a new staff account"
        back="/admin/settings/staff"
        form="staff-form"
        busy={busy}
        saveLabel="CREATE STAFF MEMBER"
      />
      <ErrorText message={error} />
      <form
        id="staff-form"
        className="operations-section operations-editor operations-staff-form bg-white p-4"
        onSubmit={(e) => {
          e.preventDefault();
          void action(async () => {
            await dispatch(addStaffThunk({ name, email, password, permission: role }));
            navigate("/admin/settings/staff");
          });
        }}
      >
        <h2 className="h6 fw-semibold text-uppercase mb-4">GENERAL INFORMATION</h2>
        <label className="d-block">
          <span className="text-secondary small mb-2 d-block text-uppercase">Name</span>
          <input
            required
            placeholder="Name"
            className="form-control rounded-0"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="d-block">
          <span className="text-secondary small mb-2 d-block text-uppercase">Email</span>
          <input
            required
            type="email"
            placeholder="Email"
            className="form-control rounded-0"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="d-block">
          <span className="text-secondary small mb-2 d-block text-uppercase">Temporary password</span>
          <input
            required
            type="password"
            autoComplete="new-password"
            minLength={12}
            placeholder="At least 12 characters"
            className="form-control rounded-0"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <label className="d-block">
          <span className="text-secondary small mb-2 d-block text-uppercase">Role</span>
          <select className="form-select rounded-0" value={role} onChange={(e) => setRole(e.target.value)}>
            {roles.map((x) => (
              <option key={x} value={x}>
                {humanize(x)}
              </option>
            ))}
          </select>
        </label>
      </form>
    </div>
  );
}
