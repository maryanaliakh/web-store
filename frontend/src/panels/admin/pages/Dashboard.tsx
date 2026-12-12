import { useStoreConfig } from "../../../common/StoreConfig";

import { useEffect } from "react";
import { connect } from "react-redux";
import type { RootState, AppDispatch } from "../store";
import { getDashboardThunk } from "../thunks/dashboard.ts";
import * as selector from "../selectors/dashboard.ts";
import { StatCard } from "../components/dashboard/StatCard.tsx";

const mapStateToProps = (state: RootState) => ({
  stats: selector.dashboardSelector(state),
  loading: selector.dashboardLoadingSelector(state),
  error: selector.dashboardErrorSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  getDashboard: () => dispatch(getDashboardThunk()),
});

type DashboardProps = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

const formatPrice = (value: number, currency: string) =>
  new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency,
  }).format(value);

const orderStatusColors: Record<string, string> = {
  pending: "text-warning-emphasis bg-warning-subtle border-warning-subtle",
  confirmed: "text-info-emphasis bg-info-subtle border-info-subtle",
  processing: "text-primary-emphasis bg-primary-subtle border-primary-subtle",
  shipped: "text-primary-emphasis bg-primary-subtle border-primary-subtle",
  delivered: "text-success-emphasis bg-success-subtle border-success-subtle",
  cancelled: "text-danger-emphasis bg-danger-subtle border-danger-subtle",
};

const getOrderStatusColor = (status: string) =>
  orderStatusColors[status.toLowerCase()] ?? "text-secondary bg-light border-secondary-subtle";

function Dashboard({ stats, loading, error, getDashboard }: DashboardProps) {
  const { currency, store_name } = useStoreConfig();
  useEffect(() => {
    getDashboard().catch(() => {
      // Error is handled by Redux.
    });
  }, [getDashboard]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border" style={{ color: "#FF6B35" }}></div>
      </div>
    );
  }

  if (error || !stats) {
    return <div className="alert alert-danger">{error ?? "Dashboard unavailable"}</div>;
  }

  return (
    <>
      <header className="dashboard-header px-4 py-3 px-xl-5">
        <div className="d-flex align-items-center">
          <div>
            <h1 className="fw-semibold pt-1">{store_name}</h1>
            <span className="text-secondary small">Store overview</span>
          </div>
        </div>
      </header>

      <div className="container-fluid px-3 px-xl-5 pt-2">
        {/* Main Statistics */}
        <div className="row g-3 mb-3">
          <div className="col-12 col-xl-9">
            <div
              className="bg-white rounded-0 p-4 h-100"
              style={{
                boxShadow: "0 4px 18px rgba(0,0,0,0.025)",
              }}
            >
              <div className="row g-4 h-100 align-items-center ">
                <div className="col-12 col-md-4">
                  <StatCard
                    title="TOTAL PRODUCTS"
                    value={stats.totalProducts}
                    icon="bi-box-seam"
                    description="Products in store"
                  />
                </div>

                <div className="col-12 col-md-4">
                  <StatCard
                    title="TOTAL ORDERS"
                    value={stats.totalOrders}
                    icon="bi-bag"
                    description="Customer orders"
                  />
                </div>

                <div className="col-12 col-md-4">
                  <StatCard
                    title="CUSTOMERS"
                    value={stats.customers}
                    icon="bi-people"
                    description="Registered customers"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-3">
            <div
              className="position-relative rounded-0 p-4 h-100 text-white overflow-hidden bg-dark small"
              style={{
                // backgroundColor: "#FF6B35",
                minHeight: "170px",
              }}
            >
              <div className="position-relative d-flex flex-column h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="fw-semibold small">TOTAL ORDER VALUE</span>

                  <i className="bi bi-wallet2 fs-4"></i>
                </div>

                <h3 className="fw-bold mb-2">{formatPrice(stats.totalOrderValue, currency)}</h3>

                <span className="small" style={{ opacity: 0.85 }}>
                  Value of all orders
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Statistics */}
        <div className="row g-3 mb-5 ">
          <div className="col-12 col-md-6">
            <div
              className="bg-white rounded-0 p-4 h-100 "
              style={{
                boxShadow: "0 4px 18px rgba(0,0,0,0.025)",
              }}
            >
              <StatCard
                title="PENDING ORDERS"
                value={stats.pendingOrders}
                icon="bi-clock-history"
                description="Waiting for processing"
              />
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div
              className="bg-white rounded-0 p-4 h-100"
              style={{
                boxShadow: "0 4px 18px rgba(0,0,0,0.025)",
              }}
            >
              <StatCard
                title="LOW STOCK"
                value={stats.lowStock}
                icon="bi-exclamation-triangle"
                description="Variants with 1–5 items"
              />
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white pb-1 mb-4 settings-form-section ">
          <h6 className="fw-semibold p-4">RECENT ORDERS</h6>

          <div className="d-none d-lg-block px-4 mb-3">
            <div className="row align-items-center text-secondary small">
              <div className="col-lg-2">ORDER</div>
              <div className="col-lg-4">CUSTOMER</div>
              <div className="col-lg-2">TOTAL</div>
              <div className="col-lg-2">STATUS</div>
              <div className="col-lg-2">DATE</div>
            </div>
          </div>

          {stats.recentOrders.map((order) => (
            <div key={order.id} className="rounded-0 px-4 py-3 mb-3 small">
              <div className="row align-items-center gy-3">
                <div className="col-6 col-lg-2">
                  <span className="fw-semibold">#{order.id}</span>
                </div>

                <div className="col-12 col-lg-4 order-3 order-lg-0">
                  <div className="fw-medium">{order.customerName}</div>

                  <small className="text-secondary">{order.customerEmail}</small>
                </div>

                <div className="col-6 col-lg-2 order-2 order-lg-0">
                  <span className="fw-semibold">{formatPrice(order.total, currency)}</span>
                </div>

                <div className="col-6 col-lg-2 order-4 order-lg-0">
                  <span
                    className={`border px-2 py-2 small fw-semibold d-inline-block text-uppercase rounded-0 ${getOrderStatusColor(order.status)}`}
                    style={{
                      fontSize: "11px",
                      letterSpacing: "0.3px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="col-6 col-lg-2 order-5 order-lg-0">
                  <span>{order.createdAt ? new Date(order.createdAt).toLocaleDateString("pl-PL") : "—"}</span>
                </div>
              </div>
            </div>
          ))}

          {stats.recentOrders.length === 0 && (
            <div className="bg-white rounded-1 text-center text-secondary py-5">
              <i className="bi bi-bag fs-2"></i>
              <p className="mb-0 mt-2">No orders yet</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export const DashboardContainer = connect(mapStateToProps, mapDispatchToProps)(Dashboard);
