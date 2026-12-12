import { useState } from "react";
import type { FormEvent } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../store";
import { changePasswordThunk } from "../../thunks/user";
import { ProfileFormLayout } from "../../components/profile/ProfileFormLayout";

export function ChangePassword() {
  const dispatch = useDispatch<AppDispatch>();
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    setError(""); setSuccess("");
    if (password !== confirm) { setError("Passwords do not match."); return; }
    if (password.length < 8 || new TextEncoder().encode(password).length > 72) { setError("Use at least 8 characters and no more than 72 UTF-8 bytes."); return; }
    setBusy(true);
    try { await dispatch(changePasswordThunk(current, password)); setCurrent(""); setPassword(""); setConfirm(""); setSuccess("Password changed successfully."); }
    catch(e) { setError(e instanceof Error ? e.message : "Could not change password."); }
    finally { setBusy(false); }
  }
  return <ProfileFormLayout title="CHANGE PASSWORD" subtitle="Update your administrator password" busy={busy} error={error} success={success} onSubmit={e => void save(e)}>
    <section className="mb-0"><div className="row g-4">
      <div className="col-12"><label htmlFor="current-password" className="text-secondary small mb-2 d-block">CURRENT PASSWORD</label><input id="current-password" type="password" autoComplete="current-password" required className="form-control rounded-0 border-0 bg-body-tertiary" value={current} onChange={e => setCurrent(e.target.value)}/></div>
      <div className="col-12"><label htmlFor="new-password" className="text-secondary small mb-2 d-block">NEW PASSWORD</label><input id="new-password" type="password" autoComplete="new-password" required minLength={8} className="form-control rounded-0 border-0 bg-body-tertiary" value={password} onChange={e => setPassword(e.target.value)}/><p className="small text-secondary mt-2 mb-0">Use at least 8 characters.</p></div>
      <div className="col-12"><label htmlFor="confirm-password" className="text-secondary small mb-2 d-block">CONFIRM NEW PASSWORD</label><input id="confirm-password" type="password" autoComplete="new-password" required minLength={8} className="form-control rounded-0 border-0 bg-body-tertiary" value={confirm} onChange={e => setConfirm(e.target.value)}/></div>
    </div></section>
  </ProfileFormLayout>;
}
