import { useStoreConfig } from "../../../../common/StoreConfig";
import { useEffect, useState } from "react";
import { connect } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import * as selector from "../../selectors/customer";
import * as thunk from "../../thunks/customer";
import { clearCustomerDetailsAction } from "../../store/customer/action";

const mapState = (state: RootState) => ({
  customer: selector.selectedCustomerSelector(state),
  loading: selector.customerDetailsLoadingSelector(state),
  saving: selector.customerSavingSelector(state),
  error: selector.customerDetailsErrorSelector(state),
  savingError: selector.customerSavingErrorSelector(state),
});

const mapDispatch = (dispatch: AppDispatch) => ({
  onFetch: (id: number) => dispatch(thunk.getCustomerThunk(id)),
  onBlock: (id: number, blocked: boolean, reason?: string) =>
    dispatch(thunk.setCustomerBlockedThunk(id, blocked, reason)),
  onClear: () => {
    dispatch(clearCustomerDetailsAction());
  },
});

type Props = ReturnType<typeof mapState> & ReturnType<typeof mapDispatch>;

const formatDate = (value: string | null) => (value ? new Date(value).toLocaleDateString("pl-PL") : "—");

const formatMoney = (value: string | number, currency: string) =>
  `${new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value))} ${currency}`;

function Detail({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div>
      <div className="text-secondary small mb-2">{label}</div>
      <div className="small text-break">{value === null || value === undefined || value === "" ? "—" : value}</div>
    </div>
  );
}

const statusColors: Record<string, string> = {
  pending: "text-warning-emphasis bg-warning-subtle border-warning-subtle",
  confirmed: "text-info-emphasis bg-info-subtle border-info-subtle",
  processing: "text-primary-emphasis bg-primary-subtle border-primary-subtle",
  shipped: "text-primary-emphasis bg-primary-subtle border-primary-subtle",
  delivered: "text-success-emphasis bg-success-subtle border-success-subtle",
  cancelled: "text-danger-emphasis bg-danger-subtle border-danger-subtle",
  refunded: "text-info-emphasis bg-info-subtle border-info-subtle",
};

function CustomerDetails({ customer, loading, saving, error, savingError, onFetch, onBlock, onClear }: Props) {
  const { currency } = useStoreConfig();
  const navigate = useNavigate();
  const { id: paramId } = useParams();
  const id = Number(paramId);
  const validId = !!paramId && Number.isSafeInteger(id) && id > 0;
  const [reason, setReason] = useState("");
  const [showBlock, setShowBlock] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (validId) void onFetch(id).catch(() => {});
    return () => {
      onClear();
    };
  }, [validId, id, onFetch, onClear]);

  const updateBlocked = async (blocked: boolean) => {
    if (!customer || saving) return;
    const cleanReason = reason.trim();
    if (blocked && cleanReason.length < 5) {
      setLocalError("Enter a reason (at least 5 characters) before blocking.");
      return;
    }
    if (
      !window.confirm(
        blocked
          ? "Block this customer's account? This should prevent new login and authenticated actions."
          : "Unblock this customer's account?"
      )
    )
      return;

    setLocalError(null);
    setSuccess(null);
    try {
      await onBlock(customer.id, blocked, blocked ? cleanReason : undefined);
      setSuccess(blocked ? "Customer account blocked." : "Customer account unblocked.");
      setReason("");
      setShowBlock(false);
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : "Could not update account status");
    }
  };

  if (!validId) return <div className="alert alert-danger rounded-0">Invalid customer ID</div>;

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mt-3 mb-1">CUSTOMER DETAILS</h5>
          <span className="small text-secondary">Customer #{id}</span>
        </div>
        <button
          className="btn btn-outline-dark rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"
          type="button"
          onClick={() => navigate("/admin/customers")}
        >
          <span className="small">BACK TO CUSTOMERS</span>
        </button>
      </div>

      {(error || savingError || localError) && (
        <div className="alert alert-danger rounded-0 mb-4">{localError || savingError || error}</div>
      )}
      {success && <div className="alert alert-success rounded-0 mb-4">{success}</div>}

      {loading || !customer || customer.id !== id ? (
        <div className="bg-white text-center p-5">
          {error ? (
            <span className="small text-danger">Unable to load customer</span>
          ) : (
            <div className="spinner-border text-secondary" />
          )}
        </div>
      ) : (
        <>
          <section className="bg-white p-4 mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <h6 className="fw-semibold mb-0">CUSTOMER INFORMATION</h6>
              <span
                className={`badge rounded-0 border px-3 py-2 ${customer.is_blocked ? "text-danger-emphasis bg-danger-subtle border-danger-subtle" : "text-success-emphasis bg-success-subtle border-success-subtle"}`}
              >
                {customer.is_blocked ? "BLOCKED" : "ACTIVE"}
              </span>
            </div>
            <div className="row g-4">
              <div className="col-12 col-md-4">
                <Detail label="CUSTOMER ID" value={`#${customer.id}`} />
              </div>
              <div className="col-12 col-md-4">
                <Detail label="FULL NAME" value={customer.name} />
              </div>
              <div className="col-12 col-md-4">
                <Detail label="REGISTERED" value={formatDate(customer.created_at)} />
              </div>
              <div className="col-12 col-md-4">
                <Detail label="EMAIL ADDRESS" value={customer.email} />
              </div>
              <div className="col-12 col-md-4">
                <Detail label="PHONE NUMBER" value={customer.phone} />
              </div>
              <div className="col-12 col-md-4">
                <Detail label="HISTORICAL MARKETING CONSENT" value={customer.newsletter_consent ? "YES" : "NO"} />
              </div>
            </div>
          </section>

          <section className="bg-white p-4 mb-4">
            <h6 className="fw-semibold mb-4">PURCHASE STATISTICS</h6>
            <div className="row g-4">
              <div className="col-12 col-md-4">
                <Detail label="TOTAL ORDERS" value={customer.orders_count} />
              </div>
              <div className="col-12 col-md-4">
                <Detail label="TOTAL SPENT (DELIVERED)" value={formatMoney(customer.total_spent, currency)} />
              </div>
              <div className="col-12 col-md-4">
                <Detail
                  label="AVERAGE DELIVERED ORDER"
                  value={formatMoney(
                    customer.orders.filter((order) => order.status === "delivered").length
                      ? customer.total_spent / customer.orders.filter((order) => order.status === "delivered").length
                      : 0,
                    currency
                  )}
                />
              </div>
            </div>
          </section>

          <section className="bg-white p-4 mb-4">
            <h6 className="fw-semibold mb-4">SAVED ADDRESSES</h6>
            {!customer.addresses.length ? (
              <span className="small text-secondary">No saved addresses</span>
            ) : (
              customer.addresses.map((address) => (
                <div key={address.id}>
                  <div className="fw-semibold small mb-2">
                    {address.name}
                    {address.is_default && (
                      <span className="badge rounded-0 bg-success-subtle text-success-emphasis ms-2">DEFAULT</span>
                    )}
                  </div>
                  <div className="small text-secondary">
                    {address.street} {address.building}
                    {address.apartment ? `/${address.apartment}` : ""}, {address.postal_code} {address.city},{" "}
                    {address.country}
                  </div>
                  <div className="small text-secondary mt-2">{address.phone}</div>
                </div>
              ))
            )}
          </section>

          <section className="bg-white p-4 mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <h6 className="fw-semibold mb-0">ORDER HISTORY</h6>

              <span className="small text-secondary">
                {customer.orders.length} {customer.orders.length === 1 ? "order" : "orders"}
              </span>
            </div>

            {customer.orders.length === 0 ? (
              <div className="small text-secondary">No orders yet</div>
            ) : (
              <>
                <div className="row g-3 small text-secondary mb-2 d-none d-lg-flex">
                  <div className="col-lg-3">ORDER</div>
                  <div className="col-lg-2">DATE</div>
                  <div className="col-lg-3">STATUS</div>
                  <div className="col-lg-2">TOTAL</div>
                  <div className="col-lg-2 text-lg-end">ACTIONS</div>
                </div>

                {customer.orders.map((order) => (
                  <div className="py-3" key={order.id}>
                    <div className="row g-3 align-items-center small">
                      <div className="col-12 col-lg-3">
                        <div className="d-flex gap-3 align-items-center">
                          <div className="ratio ratio-1x1 flex-shrink-0 bg-light overflow-hidden" style={{ width: 64 }}>
                            <div className="d-flex justify-content-center align-items-center text-secondary">
                              <i className="bi bi-bag fs-4" />
                            </div>
                          </div>

                          <div className="flex-grow-1 text-break">
                            <div className="fw-semibold text-uppercase">ORDER #{order.id}</div>

                            <div className="text-secondary">{formatDate(order.created_at)}</div>
                          </div>
                        </div>
                      </div>

                      <div className="col-6 col-lg-2">
                        <div className="d-lg-none small text-secondary mb-1">DATE</div>

                        {formatDate(order.created_at)}
                      </div>

                      <div className="col-6 col-lg-3">
                        <div className="d-lg-none small text-secondary mb-1">STATUS</div>

                        <span
                          className={`badge rounded-0 border px-3 py-2 fw-semibold ${
                            statusColors[order.status] ?? "text-secondary bg-light border-secondary-subtle"
                          }`}
                        >
                          {order.status.toUpperCase()}
                        </span>
                      </div>

                      <div className="col-6 col-lg-2">
                        <div className="d-lg-none small text-secondary mb-1">TOTAL</div>

                        <span className="fw-semibold">{formatMoney(order.total, currency)}</span>
                      </div>

                      <div className="col-6 col-lg-2 text-lg-end">
                        <div className="d-lg-none small text-secondary mb-1">ACTIONS</div>

                        <button
                          type="button"
                          className="btn btn-link text-dark p-1"
                          title="View order"
                          aria-label={`View order ${order.id}`}
                          onClick={() => navigate(`/admin/orders/${order.id}`)}
                        >
                          <i className="bi bi-eye" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </section>

          <section className="bg-white p-4 mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center">
              <div>
                <h6 className="fw-semibold mb-3">ACCOUNT ACCESS</h6>
                <div className="small text-secondary">
                  Blocking is reversible. It should prevent login and authenticated account actions. Existing orders and
                  personal data are retained.
                </div>
              </div>
              {customer.is_blocked ? (
                <button
                  type="button"
                  className="btn btn-outline-success rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"
                  disabled={saving}
                  onClick={() => void updateBlocked(false)}
                >
                  <i className="bi bi-unlock" />
                  <span className="small">{saving ? "SAVING..." : "UNBLOCK CUSTOMER"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-outline-danger rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"
                  disabled={saving}
                  onClick={() => setShowBlock((value) => !value)}
                >
                  <span className="small">BLOCK CUSTOMER</span>
                </button>
              )}
            </div>

            {customer.is_blocked && (
              <div className="mt-4">
                <Detail label="BLOCKED ON" value={formatDate(customer.blocked_at)} />
                <div className="mt-3">
                  <Detail label="BLOCK REASON" value={customer.blocked_reason} />
                </div>
              </div>
            )}

            {!customer.is_blocked && showBlock && (
              <div className="mt-4">
                <label htmlFor="customer-block-reason" className="text-secondary small mb-2 d-block">
                  BLOCK REASON (REQUIRED)
                </label>
                <textarea
                  id="customer-block-reason"
                  rows={3}
                  maxLength={500}
                  className="form-control rounded-0 mb-3"
                  placeholder="Explain why this account is being blocked"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  disabled={saving}
                />
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-danger rounded-0 px-4 py-2"
                    disabled={saving || reason.trim().length < 5}
                    onClick={() => void updateBlocked(true)}
                  >
                    <span className="small">{saving ? "SAVING..." : "CONFIRM BLOCK"}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-dark rounded-0 px-4 py-2"
                    onClick={() => {
                      setShowBlock(false);
                      setReason("");
                    }}
                    disabled={saving}
                  >
                    <span className="small">CANCEL</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export const CustomerDetailsContainer = connect(mapState, mapDispatch)(CustomerDetails);
