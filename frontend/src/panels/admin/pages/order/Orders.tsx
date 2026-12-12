import { useEffect } from "react";
import { connect } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import * as sel from "../../selectors/order.ts";
import { getOrdersThunk } from "../../thunks/order.ts";
import { modifyUrlThunk, clearSearchThunk } from "../../../../thunks/common.ts";
import { exportOrdersCsv } from "../../common/helpers/orderCsv.ts";
import { Pagination } from "../../components/pagination/Pagination.tsx";

const mapState = (state: RootState) => ({
  data: sel.ordersSelector(state),
  total: sel.ordersTotalSelector(state),
  pages: sel.ordersTotalPagesSelector(state),
  loading: sel.ordersLoadingSelector(state),
  error: sel.ordersErrorSelector(state),
  filters: sel.orderFilterSelector(state),
});

const mapDispatch = (dispatch: AppDispatch) => ({
  fetch: (filters: ReturnType<typeof sel.orderFilterSelector>) => dispatch(getOrdersThunk(filters)),
  update: (key: string, value: string) => dispatch(modifyUrlThunk(key, value)),
  clear: () => dispatch(clearSearchThunk()),
});

type Props = ReturnType<typeof mapState> & ReturnType<typeof mapDispatch>;

const formatDate = (value: string | null) => (value ? new Date(value).toLocaleDateString("pl-PL") : "—");

const orderStatusColors: Record<string, string> = {
  pending: "text-warning-emphasis bg-warning-subtle border-warning-subtle",
  confirmed: "text-info-emphasis bg-info-subtle border-info-subtle",
  processing: "text-primary-emphasis bg-primary-subtle border-primary-subtle",
  shipped: "text-primary-emphasis bg-primary-subtle border-primary-subtle",
  delivered: "text-success-emphasis bg-success-subtle border-success-subtle",
  cancelled: "text-danger-emphasis bg-danger-subtle border-danger-subtle",
};

const paymentStatusColors: Record<string, string> = {
  pending: "text-warning-emphasis bg-warning-subtle border-warning-subtle",
  succeeded: "text-success-emphasis bg-success-subtle border-success-subtle",
  failed: "text-danger-emphasis bg-danger-subtle border-danger-subtle",
  refunded: "text-info-emphasis bg-info-subtle border-info-subtle",
  cancelled: "text-secondary bg-light border-secondary-subtle",
};

const getStatusColor = (status: string, type: "order" | "payment") => {
  const colors = type === "order" ? orderStatusColors : paymentStatusColors;
  return colors[status.toLowerCase()] ?? "text-secondary bg-light border-secondary-subtle";
};

function Orders({ data, total, pages, loading, error, filters, fetch, update, clear }: Props) {
  const navigate = useNavigate();

  useEffect(() => {
    void fetch(filters).catch(() => {});
  }, [fetch, filters]);

  const change = (key: string, value: string) => {
    if (key !== "page" && filters.page !== 1) {
      update("page", "");
    }
    update(key, value);
  };

  const filtered = Boolean(
    filters.q || filters.status !== "all" || filters.payment !== "all" || filters.from || filters.to
  );

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h5 className="fw-semibold mb-0">ORDERS</h5>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-dark btn-sm rounded-0 px-3 py-2"
            disabled={!data.length || loading}
            onClick={() => exportOrdersCsv(data)}
          >
            <i className="bi bi-download me-2" />
            EXPORT CURRENT PAGE CSV
          </button>
        </div>
      </div>

      <div className="mb-4">
        <div className="input-group flex-nowrap mb-3 orders-search">
          <span className="input-group-text bg-white rounded-0 border-0">
            <i className="bi bi-search text-secondary" />
          </span>
          <input
            type="search"
            className="form-control form-control-sm bg-white rounded-0 border-0 shadow-none px-3"
            placeholder="SEARCH ORDER NUMBER, CUSTOMER OR EMAIL"
            value={filters.q}
            onChange={(event) => change("q", event.target.value)}
          />
        </div>

        <div className="orders-filters">
          <select
            className="form-select form-select-sm small border-0 rounded-0 bg-white"
            aria-label="Order status"
            value={filters.status}
            onChange={(event) => change("status", event.target.value)}
          >
            <option value="all">ALL STATUS</option>
            {["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map((status) => (
              <option key={status} value={status}>
                {status.toUpperCase()}
              </option>
            ))}
          </select>
          <select
            className="form-select form-select-sm small border-0 rounded-0 bg-white"
            aria-label="Payment status"
            value={filters.payment}
            onChange={(event) => change("payment", event.target.value)}
          >
            <option value="all">ALL PAYMENTS</option>
            {["pending", "succeeded", "failed", "refunded", "cancelled"].map((status) => (
              <option key={status} value={status}>
                {status.toUpperCase()}
              </option>
            ))}
          </select>
          <input
            type="date"
            className="form-control form-control-sm small border-0 rounded-0 bg-white"
            aria-label="From date"
            title="FROM DATE"
            value={filters.from}
            onChange={(event) => change("from", event.target.value)}
          />
          <input
            type="date"
            className="form-control form-control-sm small border-0 rounded-0 bg-white"
            aria-label="To date"
            title="TO DATE"
            value={filters.to}
            onChange={(event) => change("to", event.target.value)}
          />
        </div>
        {filtered && (
          <div className="text-end mt-2">
            <button type="button" className="btn btn-link btn-sm text-dark" onClick={clear}>
              CLEAR ALL
            </button>
          </div>
        )}
      </div>

      {error && <div className="alert alert-danger rounded-0">{error}</div>}

      <div className="orders-grid orders-grid-header px-4 mb-3 pt-2 text-secondary small">
        <div className="d-flex align-items-center gap-3">
          <span>ORDER</span>
        </div>
        <div>DATE</div>
        <div>CUSTOMER</div>
        <div>STATUS</div>
        <div>PAYMENT</div>
        <div>TOTAL</div>
        <div className="text-end">ACTIONS</div>
      </div>

      {loading ? (
        <div className="bg-white text-center py-5 mb-3">
          <div className="spinner-border text-secondary" />
        </div>
      ) : (
        <>
          {data.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-0 px-4 py-3 mb-3 small"
              style={{ boxShadow: "0 4px 18px rgba(0,0,0,0.025)" }}
            >
              <div className="orders-grid">
                <div className="orders-grid-order d-flex align-items-center gap-3">
                  <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <div className="d-xl-none text-secondary mb-1">ORDER</div>
                    <div className="order-number">#{order.id}</div>
                  </div>
                </div>
                <div>
                  <div className="d-xl-none text-secondary mb-1">DATE</div>
                  {formatDate(order.created_at)}
                </div>
                <div className="orders-grid-customer">
                  <div className="d-xl-none text-secondary mb-1">CUSTOMER</div>
                  <div className="customer-name" title={order.customer_name}>
                    {order.customer_name}
                  </div>
                  <div className="customer-email" title={order.customer_email}>
                    {order.customer_email}
                  </div>
                </div>
                <div className="orders-grid-status">
                  <div className="d-xl-none text-secondary mb-1">STATUS</div>

                  <span className={`status-badge text-uppercase ${getStatusColor(order.status, "order")}`}>
                    {order.status}
                  </span>
                </div>
                <div className="orders-grid-payment">
                  <div className="d-xl-none text-secondary mb-1">PAYMENT</div>

                  <span
                    className={`status-badge text-uppercase ${getStatusColor(order.payments[0]?.status ?? "", "payment")}`}
                  >
                    {order.payments[0]?.status ?? "—"}
                  </span>
                </div>
                <div className="orders-grid-total">
                  <div className="d-xl-none text-secondary mb-1">TOTAL</div>
                  {order.total}
                </div>
                <div className="orders-grid-actions">
                  <button
                    type="button"
                    className="btn btn-link text-dark p-1"
                    title="View order"
                    aria-label={`View order ${order.id}`}
                    onClick={() => navigate(`/admin/orders/${order.id}`)}
                  >
                    <i className="bi bi-eye" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-link text-dark p-1"
                    title="Manage order"
                    aria-label={`Manage order ${order.id}`}
                    onClick={() => navigate(`/admin/orders/${order.id}/actions`)}
                  >
                    <i className="bi bi-gear" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {!data.length && !error && (
            <div className="bg-white rounded-0 text-center py-5 mb-3">
              <i className="bi bi-bag fs-2 text-secondary" />
              <p className="fw-semibold mt-3 mb-1">No orders found</p>
              <small className="text-secondary">Try changing your search or filters</small>
            </div>
          )}
        </>
      )}
      {!error && (
        <Pagination
          page={filters.page ?? 1}
          pageSize={filters.limit ?? 20}
          totalPages={pages}
          totalItems={total}
          onPageChange={(page) => update("page", String(page))}
          onPageSizeChange={(size) => {
            if (filters.page !== 1) update("page", "1");
            update("limit", String(size));
          }}
          loading={loading}
          label="orders"
        />
      )}
    </div>
  );
}

export const OrdersContainer = connect(mapState, mapDispatch)(Orders);
