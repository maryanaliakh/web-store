import { useState } from "react";
import type { FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "../../store";
import { selectUser } from "../../selectors/user";
import { updateProfileThunk } from "../../thunks/user";
import { ProfileFormLayout } from "../../components/profile/ProfileFormLayout";

export function MyProfile() {
  const user = useSelector(selectUser);
  const dispatch = useDispatch<AppDispatch>();
  const [name, setName] = useState(user?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setError(""); setSuccess("");
    try { await dispatch(updateProfileThunk(name)); setName(name.trim()); setSuccess("Profile updated successfully."); }
    catch(e) { setError(e instanceof Error ? e.message : "Could not save profile."); }
    finally { setBusy(false); }
  }
  return <ProfileFormLayout title="MY PROFILE" subtitle="Manage your administrator account" busy={busy} error={error} success={success} onSubmit={e => void save(e)}>
    <section className="mb-0">
      
      <div className="row g-4">
        <div className="col-12"><label htmlFor="profile-name" className="text-secondary small mb-2 d-block">NAME</label><input id="profile-name" className="form-control rounded-0 border-0 bg-body-tertiary" required maxLength={100} value={name} onChange={e => setName(e.target.value)}/></div>
        <div className="col-12"><label htmlFor="profile-email" className="text-secondary small mb-2 d-block">EMAIL</label><input id="profile-email" className="form-control rounded-0 border-0 bg-body-tertiary" value={user?.email ?? ""} readOnly/><p className="small text-secondary mt-2 mb-0">Your sign-in email cannot be changed here.</p></div>
        <div className="col-12"><label htmlFor="profile-role" className="text-secondary small mb-2 d-block">ROLE</label><input id="profile-role" className="form-control rounded-0 border-0 bg-body-tertiary text-capitalize" value={user?.permission ?? "Administrator"} readOnly/></div>
      </div>
    </section>
  </ProfileFormLayout>;
}
