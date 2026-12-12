import { useState } from "react";
import type { ReactNode, FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "../../store";
import { selectUser } from "../../selectors/user";
import { logoutUserThunk } from "../../thunks/user";

interface Props {
  title: string;
  subtitle: string;
  busy: boolean;
  error: string;
  success?: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
}

export function ProfileFormLayout({ title, subtitle, busy, error, success, onSubmit, children }: Props) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useSelector(selectUser);
  const dispatch = useDispatch<AppDispatch>();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const disabled = busy || loggingOut;
  async function logout() {
    setLoggingOut(true);
    setLogoutError("");
    try {
      await dispatch(logoutUserThunk());
      window.location.assign("/");
    } catch (e) {
      setLogoutError(e instanceof Error ? e.message : "Could not log out.");
      setLoggingOut(false);
    }
  }
  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="mb-4">
        <h5 className="fw-semibold mb-1">MY ACCOUNT</h5>
        <p className="small text-secondary mb-0">Manage your profile and account security.</p>
      </div>
      <div className="row g-4 align-items-start">
        <aside className="col-12 col-xl-4 col-xxl-3">
          <div className="bg-white p-3 p-md-4">
            <div className="d-flex flex-column align-items-center text-center py-3 mb-3">
              <div className="rounded-circle bg-body-tertiary d-flex align-items-center justify-content-center mb-3" style={{ width: 96, height: 96 }}>
                <i className="bi bi-person fs-1 text-secondary" aria-hidden="true" />
              </div>
              <h6 className="fw-semibold text-uppercase mb-1 text-break">{user?.name || "Administrator"}</h6>
              <span className="small text-secondary text-break">{user?.email}</span>
              <span className="small text-secondary text-capitalize mt-2">{user?.permission || "Administrator"}</span>
            </div>
            <nav aria-label="Account navigation" className="d-flex flex-column gap-1 pt-3">
              {[{ path: "/admin/profile", label: "Personal information", icon: "bi-person" }, { path: "/admin/profile/password", label: "Change password", icon: "bi-lock" }].map(item => (
                <button key={item.path} type="button" disabled={disabled} aria-current={pathname === item.path ? "page" : undefined} onClick={() => navigate(item.path)} className={`btn d-flex align-items-center gap-3 text-start rounded-0 border-0 shadow-none px-3 py-3 ${pathname === item.path ? "bg-body-tertiary text-dark fw-semibold" : "text-secondary"}`}>
                  <i className={`bi ${item.icon} fs-6`} aria-hidden="true" />
                  <span className="small">{item.label}</span>
                </button>
              ))}
              <div className="mt-2 pt-2">
                <button type="button" disabled={disabled} onClick={() => void logout()} className="btn d-flex align-items-center gap-3 w-100 text-danger text-start border-0 rounded-0 shadow-none px-3 py-3">
                  <i className="bi bi-box-arrow-right fs-6" aria-hidden="true" />
                  <span className="small">{loggingOut ? "Logging out..." : "Log out"}</span>
                </button>
              </div>
            </nav>
            {logoutError && <p role="alert" className="small text-danger mt-2 mb-0">{logoutError}</p>}
          </div>
        </aside>
        <section className="col-12 col-xl-8 col-xxl-9">
          <div className="bg-white p-3 p-md-4">
            <div className="mb-4">
              <h6 className="fw-semibold mb-1">{title}</h6>
              <span className="small text-secondary">{subtitle}</span>
            </div>
            {error && <div role="alert" className="alert alert-danger rounded-0 border-0">{error}</div>}
            {success && <div role="status" className="alert alert-success rounded-0 border-0">{success}</div>}
            <form id="admin-profile-form" onSubmit={onSubmit}>
              <fieldset disabled={disabled}>{children}</fieldset>
              <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                <button type="button" disabled={disabled} className="btn btn-light text-dark border-0 rounded-0 px-4 py-2" onClick={() => navigate("/admin")}><span className="small">CANCEL</span></button>
                <button type="submit" disabled={disabled} className="btn btn-dark rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"><i className="bi bi-check-lg" aria-hidden="true"/><span className="small">{busy ? "SAVING..." : "SAVE CHANGES"}</span></button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
