import { useEffect } from "react";
import { connect } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import * as sel from "../../selectors/order.ts";
import { getOrderThunk } from "../../thunks/order.ts";
import { setSelectedOrder } from "../../store/order/reducer.ts";
import { OrderInformation } from "../../components/order/OrderInformation.tsx";

const mapState = (state: RootState) => ({
  order: sel.selectedOrderSelector(state),
  loading: sel.orderDetailsLoadingSelector(state),
  error: sel.ordersErrorSelector(state),
});

const mapDispatch = (dispatch: AppDispatch) => ({
  fetch: (id: number) => dispatch(getOrderThunk(id)),
  clear: () => dispatch(setSelectedOrder(null)),
});

type Props = ReturnType<typeof mapState> & ReturnType<typeof mapDispatch>;

const formatDate = (value: string | null | undefined) => (value ? new Date(value).toLocaleString("pl-PL") : "—");

const statusColors: Record<string, string> = {
  requested: "text-warning-emphasis bg-warning-subtle border-warning-subtle",
  approved: "text-success-emphasis bg-success-subtle border-success-subtle",
  rejected: "text-danger-emphasis bg-danger-subtle border-danger-subtle",
  received: "text-info-emphasis bg-info-subtle border-info-subtle",
  pending: "text-warning-emphasis bg-warning-subtle border-warning-subtle",
  confirmed: "text-info-emphasis bg-info-subtle border-info-subtle",
  processing: "text-primary-emphasis bg-primary-subtle border-primary-subtle",
  shipped: "text-primary-emphasis bg-primary-subtle border-primary-subtle",
  delivered: "text-success-emphasis bg-success-subtle border-success-subtle",
  cancelled: "text-danger-emphasis bg-danger-subtle border-danger-subtle",
  succeeded: "text-success-emphasis bg-success-subtle border-success-subtle",
  failed: "text-danger-emphasis bg-danger-subtle border-danger-subtle",
  refunded: "text-info-emphasis bg-info-subtle border-info-subtle",
};

function StatusBadge({ status }: { status: string | null | undefined }) {
  const value = status ?? "—";

  return (
    <span
      className={`badge rounded-0 border px-3 py-2 fw-semibold ${statusColors[value.toLowerCase()] ?? "text-secondary bg-light border-secondary-subtle"}`}
    >
      {value.toUpperCase()}
    </span>
  );
}

function OrderDetails({ order, loading, error, fetch, clear }: Props) {
  const navigate = useNavigate();
  const { id: paramId } = useParams();
  const id = Number(paramId);
  useEffect(() => {
    if (Number.isSafeInteger(id) && id > 0) {
      void fetch(id).catch(() => {});
    }

    return () => {
      clear();
    };
  }, [id, fetch, clear]);

  if (!Number.isSafeInteger(id) || id < 1) {
    return <div className="alert alert-danger rounded-0">Invalid order ID</div>;
  }

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mt-3 mb-1">ORDER DETAILS</h5>
          <span className="small text-secondary">Order #{id}</span>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-dark rounded-0 px-4 py-2"
            onClick={() => navigate("/admin/orders")}
          >
            <span className="small">BACK TO ORDERS</span>
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger rounded-0 mb-4">{error}</div>}

      {loading || !order || order.id !== id ? (
        <div className="bg-white text-center p-5">
          {error ? <span className="text-danger">{error}</span> : <div className="spinner-border text-secondary" />}
        </div>
      ) : (
        <>
          <div>
            <OrderInformation order={order} />

            <section className="bg-white p-4 mb-4">
              <h6 className="fw-semibold mb-4">STATUS HISTORY</h6>
              {!order.status_history?.length ? (
                <div className="small text-secondary">No status changes yet.</div>
              ) : (
                order.status_history.map((item) => (
                  <div key={item.id} className="border-bottom pb-3 mb-3">
                    <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span className="small text-secondary">{item.from_status ?? "—"}</span>
                        <i className="bi bi-arrow-right text-secondary" />
                        <StatusBadge status={item.to_status} />
                      </div>
                      <span className="small text-secondary">{formatDate(item.created_at)}</span>
                    </div>
                    {item.note && <div className="small mt-2">{item.note}</div>}
                  </div>
                ))
              )}
            </section>

            <section className="bg-white p-4 mb-4">
              <h6 className="fw-semibold mb-4">RETURN REQUESTS</h6>
              {!order.return_requests?.length ? (
                <div className="small text-secondary">No return requests yet.</div>
              ) : (
                order.return_requests.map((request) => (
                  <div key={request.id} className="border-bottom pb-3 mb-3">
                    <div className="d-flex flex-wrap align-items-center gap-3">
                      <StatusBadge status={request.status} />
                      <span className="small text-break">{request.reason}</span>
                    </div>
                  </div>
                ))
              )}
            </section>

            <section className="bg-white p-4 mb-4">
              <h6 className="fw-semibold mb-4">MESSAGE HISTORY</h6>
              {!order.customer_messages?.length ? (
                <div className="small text-secondary">No messages sent yet.</div>
              ) : (
                order.customer_messages.map((item) => (
                  <div key={item.id} className="border-bottom pb-3 mb-3">
                    <div className="fw-semibold small mb-2">{item.subject}</div>
                    <div className="small text-secondary text-break">{item.message}</div>
                  </div>
                ))
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

export const OrderDetailsContainer = connect(mapState, mapDispatch)(OrderDetails);
