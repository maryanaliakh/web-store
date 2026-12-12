import { refreshStoreConfig, useStoreConfig } from "../../../../common/StoreConfig";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { FormEvent } from "react";
import { connect } from "react-redux";
import type { AppDispatch, RootState } from "../../store";
import type { GeneralSettings, ShippingMethod, PaymentMethod, ReturnPolicy } from "../../api/settings";
import * as selector from "../../selectors/settings";
import * as thunk from "../../thunks/settings";

type Kind = "shipping" | "payments" | "returns";
type Edit = { kind: Kind; id: number | null } | null;
type Draft = Record<string, string | number | boolean | null>;

const mapStateToProps = (state: RootState) => ({
  ...selector.settingsStateSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetch: () => dispatch(thunk.fetchSettingsThunk()),
  onSave: (kind: "general" | Kind, id: number | null, data: unknown) =>
    dispatch(thunk.saveSettingsThunk(kind, id, data)),
});

type Props = ReturnType<typeof mapStateToProps> &
  ReturnType<typeof mapDispatchToProps> & { mode?: "general" | "fulfillment" };

const emptyShipping = { name: "", description: "", price: 0, delivery_time: "", is_active: true };
const emptyPayment = { name: "", description: "", is_active: true, display_order: 0 };
const emptyReturn = { title: "", description: "" };

function Settings({ data, loading, saving, error, onFetch, onSave, mode }: Props) {
  const { currency } = useStoreConfig();
  const navigate = useNavigate();
  const { kind: routeKind, id: routeId } = useParams();
  const standalone = mode === "fulfillment" && !!routeKind;
  const [general, setGeneral] = useState<GeneralSettings | null>(null);
  const [edit, setEdit] = useState<Edit>(null);
  const [draft, setDraft] = useState<Draft>({});
  const [localError, setLocalError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    void onFetch().catch(() => {});
  }, [onFetch]);

  useEffect(() => {
    if (data?.general) setGeneral({ ...data.general });
  }, [data?.general]);

  const openEditor = (kind: Kind, record?: ShippingMethod | PaymentMethod | ReturnPolicy) => {
    navigate(`/admin/fulfillment/configuration/${kind}/${record ? `${record.id}/edit` : "create"}`);
  };
  useEffect(() => {
    if (!standalone || !routeKind || !["shipping", "payments", "returns"].includes(routeKind)) return;
    const kind = routeKind as Kind;
    if (routeId && !data) return;
    const record = routeId ? data?.[kind].find((item) => String(item.id) === routeId) : undefined;
    if (routeId && !record) return;
    if (edit?.kind === kind && edit.id === (record?.id ?? null)) return;
    setEdit({ kind, id: record?.id ?? null });
    setDraft(
      (record
        ? { ...record }
        : kind === "shipping"
          ? { ...emptyShipping }
          : kind === "payments"
            ? { ...emptyPayment }
            : { ...emptyReturn }) as Draft
    );
  }, [standalone, routeKind, routeId, data, edit]);
  const cancelEditor = () => navigate("/admin/fulfillment/configuration");

  const updateDraft = (key: string, value: string | number | boolean) => {
    setDraft((previous) => ({ ...previous, [key]: value }));
  };

  const saveGeneral = async () => {
    if (!general) return;
    setSuccess(null);
    setLocalError(null);
    try {
      await onSave("general", null, general);
      refreshStoreConfig();
      setSuccess("General settings saved.");
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "Could not save general settings.");
    }
  };

  const saveEditor = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!edit) return;
    setLocalError(null);
    setSuccess(null);

    try {
      const values = { ...draft };
      delete values.id;
      if (edit.kind === "shipping") values.price = Number(values.price);
      if (edit.kind === "payments") {
        values.display_order = Number(values.display_order);
        values.description = values.description ?? "";
      }

      await onSave(edit.kind, edit.id, values);
      navigate("/admin/fulfillment/configuration");
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "Could not save changes.");
    }
  };

  const input = (key: string, label: string, type = "text", required = true) => (
    <div className="col-12 col-md-6" key={key}>
      <label htmlFor={`settings-${key}`} className="text-secondary small mb-2 d-block">
        {label}
      </label>
      <input
        id={`settings-${key}`}
        type={type}
        className="form-control rounded-0"
        value={String(draft[key] ?? "")}
        required={required}
        min={type === "number" ? 0 : undefined}
        step={type === "number" ? (key === "price" ? "0.01" : "1") : undefined}
        onChange={(event) => updateDraft(key, event.target.value)}
        disabled={saving}
      />
    </div>
  );

  const textarea = (key: string, label: string, required = false) => (
    <div className="col-12" key={key}>
      <label htmlFor={`settings-${key}`} className="text-secondary small mb-2 d-block">
        {label}
      </label>
      <textarea
        id={`settings-${key}`}
        className="form-control rounded-0"
        rows={3}
        required={required}
        value={String(draft[key] ?? "")}
        onChange={(event) => updateDraft(key, event.target.value)}
        disabled={saving}
      />
    </div>
  );

  const renderEditor = (kind: Kind) => {
    if (edit?.kind !== kind) return null;
    const id = `edit-${kind}-settings-form`;

    return (
      <div>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h5 className="fw-semibold mt-3 mb-1">
              {edit.id === null ? "ADD" : "EDIT"}{" "}
              {kind === "shipping" ? "SHIPPING METHOD" : kind === "payments" ? "PAYMENT METHOD" : "RETURN POLICY"}
            </h5>
            {edit.id !== null && <span className="small text-secondary">#{edit.id}</span>}
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-outline-dark rounded-0 px-4 py-2"
              onClick={cancelEditor}
              disabled={saving}
            >
              <span className="small">CANCEL</span>
            </button>
            <button
              type="submit"
              form={id}
              className="btn btn-dark rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"
              disabled={saving}
            >
              {saving ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-check-lg" />}
              <span className="small">{saving ? "SAVING..." : "SAVE CHANGES"}</span>
            </button>
          </div>
        </div>

        <form id={id} onSubmit={(event) => void saveEditor(event)} className="bg-white p-4">
          <h6 className="fw-semibold mb-4">GENERAL INFORMATION</h6>
          <div className="row g-4">
            {kind === "shipping" && (
              <>
                {input("name", "METHOD NAME")}
                {input("price", `PRICE (${currency})`, "number")}
                {input("delivery_time", "DELIVERY TIME")}
                <label>
                  <input
                    type="checkbox"
                    checked={draft.is_active === true}
                    onChange={(e) => updateDraft("is_active", e.target.checked)}
                  />{" "}
                  Active at checkout
                </label>
                {textarea("description", "DESCRIPTION")}
              </>
            )}
            {kind === "payments" && (
              <>
                {input("name", "PAYMENT NAME")}
                {input("display_order", "DISPLAY ORDER", "number")}
                <div className="col-12">
                  <label className="text-secondary small mb-2 d-block" htmlFor="settings-payment-status">
                    STATUS
                  </label>
                  <select
                    id="settings-payment-status"
                    className="form-select rounded-0"
                    value={draft.is_active === true ? "active" : "hidden"}
                    onChange={(event) => updateDraft("is_active", event.target.value === "active")}
                    disabled={saving}
                  >
                    <option value="active">Active</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </div>
              </>
            )}
            {kind === "returns" && (
              <>
                {input("title", "POLICY TITLE")}
                {textarea("description", "POLICY DESCRIPTION", true)}
              </>
            )}
          </div>
        </form>
      </div>
    );
  };

  if (standalone)
    return (
      <div className="container-fluid px-3 px-xl-5 pb-5 operations-page">
        {error && <div className="alert alert-danger rounded-0">{error}</div>}
        {localError && <div className="alert alert-danger rounded-0">{localError}</div>}
        {edit && edit.kind === routeKind && String(edit.id ?? "") === String(routeId ?? "") ? (
          renderEditor(edit.kind)
        ) : loading ? (
          <span className="spinner-border text-secondary" />
        ) : (
          <div className="bg-white p-4">
            <p>Setting not found.</p>
            <button className="btn btn-outline-dark rounded-0" onClick={cancelEditor}>
              BACK
            </button>
          </div>
        )}
      </div>
    );
  return (
    <div className="container-fluid px-0 pb-5">
      {error && <div className="alert alert-danger rounded-0 mb-4">{error}</div>}
      {localError && <div className="alert alert-danger rounded-0 mb-4">{localError}</div>}
      {success && <div className="alert alert-success rounded-0 mb-4">{success}</div>}

      {loading && !data && (
        <div className="bg-white text-center py-5 mb-3">
          <div className="spinner-border text-secondary" />
        </div>
      )}

      {mode !== "fulfillment" && general && (
        <section className="bg-white p-4 mb-4 settings-form-section">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <h6 className="fw-semibold mb-0">GENERAL SETTINGS</h6>
            <button
              type="button"
              className="btn btn-dark rounded-0 btn-sm px-3 py-2 d-inline-flex align-items-center gap-2"
              onClick={() => void saveGeneral()}
              disabled={saving}
            >
              {saving ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-check-lg" />}
              SAVE CHANGES
            </button>
          </div>

          <div className="settings-general-fields row g-4">
            <div className="col-12 col-md-6">
              <label className="text-secondary small mb-2 d-block" htmlFor="store-name">
                STORE NAME
              </label>
              <input
                id="store-name"
                className="form-control rounded-0"
                maxLength={100}
                value={general.store_name}
                onChange={(e) => setGeneral({ ...general, store_name: e.target.value })}
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="text-secondary small mb-2 d-block" htmlFor="support-email">
                SUPPORT EMAIL
              </label>
              <input
                id="support-email"
                className="form-control rounded-0"
                type="email"
                value={general.support_email}
                onChange={(e) => setGeneral({ ...general, support_email: e.target.value })}
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="text-secondary small mb-2 d-block" htmlFor="support-phone">
                SUPPORT PHONE
              </label>
              <input
                id="support-phone"
                className="form-control rounded-0"
                maxLength={30}
                value={general.support_phone}
                onChange={(e) => setGeneral({ ...general, support_phone: e.target.value })}
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="text-secondary small mb-2 d-block" htmlFor="store-currency">
                CURRENCY
              </label>
              <select
                id="store-currency"
                className="form-select rounded-0"
                value={general.currency}
                disabled={general.currency_locked === true || saving}
                onChange={(e) => setGeneral({ ...general, currency: e.target.value })}
              >
                {["PLN", "EUR", "USD", "GBP", "UAH"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              {general.currency_locked && (
                <small className="text-secondary">Currency is locked because prices or orders already exist.</small>
              )}
            </div>
            <div className="col-12">
              <label className="text-secondary small mb-2 d-block" htmlFor="store-announcement">
                STORE ANNOUNCEMENT
              </label>
              <textarea
                id="store-announcement"
                className="form-control rounded-0"
                maxLength={300}
                rows={3}
                value={general.announcement}
                onChange={(e) => setGeneral({ ...general, announcement: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="text-secondary small mb-2 d-block" htmlFor="maintenance-status">
                MAINTENANCE MODE
              </label>
              <select
                id="maintenance-status"
                className="form-select rounded-0"
                value={general.maintenance_mode ? "on" : "off"}
                onChange={(e) => setGeneral({ ...general, maintenance_mode: e.target.value === "on" })}
              >
                <option value="off">Off</option>
                <option value="on">On</option>
              </select>
              <div className="small text-secondary mt-3">
                The storefront stays browsable, but checkout is blocked while maintenance is enabled.
              </div>
            </div>
          </div>
        </section>
      )}

      {mode !== "general" && (
        <>
          <section className="bg-white pb-2 mb-4 settings-form-section">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-4">
              <h6 className="fw-semibold mb-0">SHIPPING METHODS</h6>
              <button className="btn btn-dark btn-sm rounded-0 px-3 py-2" onClick={() => openEditor("shipping")}>
                <i className="bi bi-plus-lg me-2" />
                ADD
              </button>
            </div>
            <div className="settings-shipping-grid settings-grid-header px-4 mb-3 pt-2 text-secondary small">
              <div>METHOD</div>
              <div>DESCRIPTION</div>
              <div>PRICE</div>
              <div>DELIVERY TIME</div>
              <div className="text-end">ACTIONS</div>
            </div>
            {data?.shipping.map((item) => (
              <div className=" px-4 py-3 mb-3 small" key={item.id}>
                <div className="settings-shipping-grid">
                  <div className="settings-grid-title d-flex align-items-center gap-3">
                    <div className="settings-icon-box">
                      <i className="bi bi-truck fs-4 text-secondary" />
                    </div>
                    <div className="settings-grid-name">
                      <div className="fw-semibold text-truncate" title={item.name}>
                        {item.name.toUpperCase()}
                      </div>
                      <small className="text-secondary">
                        #{item.id} · {item.is_active ? "Active" : "Hidden"}
                      </small>
                    </div>
                  </div>
                  <div className="text-break">
                    <div className="d-xl-none text-secondary mb-1">DESCRIPTION</div>
                    {item.description || "—"}
                  </div>
                  <div>
                    <div className="d-xl-none text-secondary mb-1">PRICE</div>
                    {Number(item.price).toFixed(2)} {currency}
                  </div>
                  <div>
                    <div className="d-xl-none text-secondary mb-1">DELIVERY TIME</div>
                    {item.delivery_time}
                  </div>
                  <div className="settings-grid-actions">
                    <button
                      type="button"
                      className="btn btn-link text-dark p-1"
                      title="Edit shipping"
                      onClick={() => openEditor("shipping", item)}
                    >
                      <i className="bi bi-pencil-square" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {!data?.shipping.length && (
              <div className="bg-white text-center py-5 small text-secondary">No shipping methods found</div>
            )}
          </section>

          <section className="bg-white pb-2 mb-4 settings-form-section">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-4">
              <h6 className="fw-semibold mb-0">PAYMENT METHODS</h6>
              <button className="btn btn-dark btn-sm rounded-0 px-3 py-2" onClick={() => openEditor("payments")}>
                <i className="bi bi-plus-lg me-2" />
                ADD
              </button>
            </div>
            <div className="settings-payment-grid settings-grid-header px-4 mb-3 pt-2 text-secondary small">
              <div>METHOD</div>
              <div>ORDER</div>
              <div>STATUS</div>
              <div className="text-end">ACTIONS</div>
            </div>
            {data?.payments.map((item) => (
              <div className="rounded-0 px-4 py-3 mb-3 small" key={item.id}>
                <div className="settings-payment-grid">
                  <div className="settings-grid-title d-flex align-items-center gap-3">
                    <div className="settings-icon-box">
                      <i className="bi bi-credit-card fs-4 text-secondary" />
                    </div>
                    <div className="settings-grid-name">
                      <div className="fw-semibold text-truncate" title={item.name}>
                        {item.name.toUpperCase()}
                      </div>
                      <small className="text-secondary">#{item.id}</small>
                    </div>
                  </div>
                  <div>
                    <div className="d-xl-none text-secondary mb-1">ORDER</div>
                    {item.display_order}
                  </div>
                  <div>
                    <div className="d-xl-none text-secondary mb-1">STATUS</div>
                    <span
                      className={`border px-2 py-2 small fw-semibold d-inline-block ${
                        item.is_active ? "border-success text-success" : "border-secondary text-secondary"
                      }`}
                    >
                      {item.is_active ? "Active" : "Hidden"}
                    </span>
                  </div>
                  <div className="settings-grid-actions">
                    <button
                      type="button"
                      className="btn btn-link text-dark p-1"
                      title="Edit payment"
                      onClick={() => openEditor("payments", item)}
                    >
                      <i className="bi bi-pencil-square" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {!data?.payments.length && (
              <div className="bg-white text-center py-5 small text-secondary">No payment methods found</div>
            )}
          </section>

          <section className="bg-white pb-2 mb-4 settings-form-section">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-4">
              <h6 className="fw-semibold mb-0">RETURN POLICY</h6>
              <button className="btn btn-dark btn-sm rounded-0 px-3 py-2" onClick={() => openEditor("returns")}>
                <i className="bi bi-plus-lg me-2" />
                ADD
              </button>
            </div>
            <div className="settings-return-grid settings-grid-header px-4 mb-3 pt-2 text-secondary small">
              <div>POLICY</div>
              <div>DESCRIPTION</div>
              <div className="text-end">ACTIONS</div>
            </div>
            {data?.returns.map((item) => (
              <div className="rounded-0 px-4 py-3 mb-3 small" key={item.id}>
                <div className="settings-return-grid">
                  <div className="settings-grid-title d-flex align-items-center gap-3">
                    <div className="settings-icon-box">
                      <i className="bi bi-arrow-return-left fs-4 text-secondary" />
                    </div>
                    <div className="settings-grid-name">
                      <div className="fw-semibold text-truncate" title={item.title}>
                        {item.title.toUpperCase()}
                      </div>
                      <small className="text-secondary">#{item.id}</small>
                    </div>
                  </div>
                  <div className="text-secondary text-break">
                    <div className="d-xl-none text-secondary mb-1">DESCRIPTION</div>
                    {item.description}
                  </div>
                  <div className="settings-grid-actions">
                    <button
                      type="button"
                      className="btn btn-link text-dark p-1"
                      title="Edit return policy"
                      onClick={() => openEditor("returns", item)}
                    >
                      <i className="bi bi-pencil-square" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {!data?.returns.length && (
              <div className="bg-white text-center py-5 small text-secondary">No return policies found</div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export const SettingsContainer = connect(mapStateToProps, mapDispatchToProps)(Settings);
