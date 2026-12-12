import { useStoreConfig } from "../../../../common/StoreConfig";
import { useEffect, useMemo, useState } from "react";
import { connect } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import type { CustomerFilters } from "../../api/customer";
import { defaultCustomerFilters, exportCustomers } from "../../api/customer";
import * as selector from "../../selectors/customer";
import * as thunk from "../../thunks/customer";
import { Pagination } from "../../components/pagination/Pagination.tsx";

const mapState = (state: RootState) => ({
  data: selector.customersSelector(state),
  total: selector.customersTotalSelector(state),
  totalPages: selector.customersTotalPagesSelector(state),
  loading: selector.customersLoadingSelector(state),
  error: selector.customersErrorSelector(state),
});

const mapDispatch = (dispatch: AppDispatch) => ({
  onFetch: (filters: CustomerFilters) => dispatch(thunk.getCustomersThunk(filters)),
});

type Props = ReturnType<typeof mapState> & ReturnType<typeof mapDispatch>;

const formatDate = (value: string | null) => (value ? new Date(value).toLocaleDateString("pl-PL") : "—");

const formatMoney = (value: number, currency: string) =>
  `${new Intl.NumberFormat("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)} ${currency}`;

function Customers({ data, total, totalPages, loading, error, onFetch }: Props) {
  const { currency } = useStoreConfig();
  const navigate = useNavigate();
  const [filters, setFilters] = useState<CustomerFilters>(defaultCustomerFilters);
  const [searchText, setSearchText] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportWarning, setExportWarning] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((previous) =>
        previous.q === searchText.trim() ? previous : { ...previous, q: searchText.trim(), page: 1 }
      );
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    void onFetch(filters).catch(() => {});
  }, [filters, onFetch]);

  const filtered = useMemo(
    () =>
      Object.keys(defaultCustomerFilters).some((key) => {
        if (key === "page" || key === "limit" || key === "q") return false;
        const name = key as keyof CustomerFilters;
        return filters[name] !== defaultCustomerFilters[name];
      }) || Boolean(searchText),
    [filters, searchText]
  );

  const change = <K extends keyof CustomerFilters>(key: K, value: CustomerFilters[K]) => {
    setFilters((previous) => ({ ...previous, [key]: value, page: 1 }));
  };

  const clear = () => {
    setSearchText("");
    setFilters({ ...defaultCustomerFilters });
    setExportError(null);
    setExportWarning(null);
  };

  const handleExport = async () => {
    setExportError(null);
    setExportWarning(null);
    setExporting(true);
    try {
      const { blob, truncated } = await exportCustomers(filters);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "customers.csv";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      if (truncated)
        setExportWarning("CSV contains the first 5,000 matching customers. Refine filters to export a smaller group.");
    } catch (error) {
      setExportError(error instanceof Error ? error.message : "Could not export customers");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h5 className="fw-semibold mb-0">CUSTOMERS</h5>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-dark btn-sm rounded-0 px-3 py-2"
            disabled={exporting || loading || total === 0}
            onClick={() => void handleExport()}
          >
            <i className="bi bi-download me-2" />
            {exporting ? "EXPORTING..." : "EXPORT FILTERED CSV"}
          </button>
        </div>
      </div>

      <div className="mb-4">
        <div className="input-group flex-nowrap mb-3 customers-search">
          <span className="input-group-text bg-white rounded-0 border-0">
            <i className="bi bi-search text-secondary" />
          </span>
          <input
            type="search"
            className="form-control form-control-sm bg-white rounded-0 border-0 shadow-none px-3"
            placeholder="SEARCH CUSTOMER NAME, EMAIL, PHONE OR ID"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </div>

        <div className="customers-filters">
          <select
            className="form-select form-select-sm small border-0 rounded-0 bg-white"
            aria-label="Account status"
            value={filters.status}
            onChange={(event) => change("status", event.target.value as CustomerFilters["status"])}
          >
            <option value="all">ALL STATUS</option>
            <option value="active">ACTIVE</option>
            <option value="blocked">BLOCKED</option>
          </select>
          <select
            className="form-select form-select-sm small border-0 rounded-0 bg-white"
            aria-label="Order count"
            value={filters.orders}
            onChange={(event) => change("orders", event.target.value as CustomerFilters["orders"])}
          >
            <option value="all">ALL CUSTOMERS</option>
            <option value="with">WITH ORDERS</option>
            <option value="without">WITHOUT ORDERS</option>
          </select>
          <select
            className="form-select form-select-sm small border-0 rounded-0 bg-white"
            aria-label="Sort customers"
            value={filters.sort}
            onChange={(event) => change("sort", event.target.value as CustomerFilters["sort"])}
          >
            <option value="newest">NEWEST FIRST</option>
            <option value="oldest">OLDEST FIRST</option>
            <option value="spent_desc">HIGHEST SPENDING</option>
            <option value="spent_asc">LOWEST SPENDING</option>
            <option value="orders_desc">MOST ORDERS</option>
            <option value="name_asc">NAME A–Z</option>
            <option value="name_desc">NAME Z–A</option>
          </select>
          <select
            className="form-select form-select-sm small border-0 rounded-0 bg-white"
            aria-label="Registration date"
            value={filters.joined}
            onChange={(event) => change("joined", event.target.value as CustomerFilters["joined"])}
          >
            <option value="all">ANY REGISTRATION DATE</option>
            <option value="7">LAST 7 DAYS</option>
            <option value="30">LAST 30 DAYS</option>
            <option value="90">LAST 90 DAYS</option>
          </select>
        </div>

        {filtered && (
          <div className="text-end mt-2">
            <button type="button" className="btn btn-link btn-sm text-dark" onClick={clear}>
              CLEAR ALL
            </button>
          </div>
        )}
      </div>

      {error && <div className="alert alert-danger rounded-0 mb-4">{error}</div>}
      {exportError && <div className="alert alert-danger rounded-0 mb-4">{exportError}</div>}
      {exportWarning && <div className="alert alert-warning rounded-0 mb-4">{exportWarning}</div>}

      <div className="customers-grid customers-grid-header px-4 mb-3 pt-2 text-secondary small">
        <div className="d-flex align-items-center gap-3">
          <span>ID</span>
        </div>
        <div>CUSTOMER</div>
        <div>PHONE</div>
        <div>REGISTERED</div>
        <div>ORDERS</div>
        <div>SPENT</div>
        <div>STATUS</div>
        <div className="text-end">ACTIONS</div>
      </div>

      {loading ? (
        <div className="bg-white text-center py-5 mb-3">
          <div className="spinner-border text-secondary" />
        </div>
      ) : (
        <>
          {data.map((customer) => (
            <div
              key={customer.id}
              className="bg-white rounded-0 px-4 py-3 mb-3 small"
              style={{ boxShadow: "0 4px 18px rgba(0,0,0,0.025)" }}
            >
              <div className="customers-grid">
                <div className="customers-grid-id d-flex align-items-center gap-3">
                  <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <div className="d-xl-none text-secondary mb-1">ID</div>
                    <div className="customer-id">#{customer.id}</div>
                  </div>
                </div>
                <div className="customers-grid-customer">
                  <div className="d-xl-none text-secondary mb-1">CUSTOMER</div>
                  <div className="customer-name" title={customer.name}>
                    {customer.name}
                  </div>
                  <div className="customer-email" title={customer.email}>
                    {customer.email}
                  </div>
                </div>
                <div className="customers-grid-phone">
                  <div className="d-xl-none text-secondary mb-1">PHONE</div>
                  {customer.phone || "—"}
                </div>
                <div className="customers-grid-date">
                  <div className="d-xl-none text-secondary mb-1">REGISTERED</div>
                  {formatDate(customer.created_at)}
                </div>
                <div className="customers-grid-orders">
                  <div className="d-xl-none text-secondary mb-1">ORDERS</div>
                  {customer.orders_count}
                </div>
                <div className="customers-grid-spent">
                  <div className="d-xl-none text-secondary mb-1">SPENT</div>
                  {formatMoney(customer.total_spent, currency)}
                </div>
                <div className="customers-grid-status">
                  <div className="d-xl-none text-secondary mb-1">STATUS</div>
                  <span
                    className={`status-badge text-uppercase ${
                      customer.is_blocked
                        ? "text-danger-emphasis bg-danger-subtle border-danger-subtle"
                        : "text-success-emphasis bg-success-subtle border-success-subtle"
                    }`}
                  >
                    {customer.is_blocked ? "BLOCKED" : "ACTIVE"}
                  </span>
                </div>
                <div className="customers-grid-actions">
                  <button
                    type="button"
                    className="btn btn-link text-dark p-1"
                    title="View customer"
                    aria-label={`View customer ${customer.id}`}
                    onClick={() => navigate(`/admin/customers/${customer.id}`)}
                  >
                    <i className="bi bi-eye" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {!data.length && !error && (
            <div className="bg-white rounded-0 text-center py-5 mb-3">
              <i className="bi bi-people fs-2 text-secondary" />
              <p className="fw-semibold mt-3 mb-1">No customers found</p>
              <small className="text-secondary">Try changing your search or filters</small>
            </div>
          )}
        </>
      )}

      {!error && (
        <Pagination
          page={filters.page}
          pageSize={filters.limit}
          totalPages={totalPages}
          totalItems={total}
          onPageChange={(page) =>
            setFilters((previous) => ({
              ...previous,
              page,
            }))
          }
          onPageSizeChange={(size) => {
            setFilters((previous) => ({ ...previous, page: 1, limit: size }));
          }}
          loading={loading}
          label="customers"
        />
      )}
    </div>
  );
}

export const CustomersContainer = connect(mapState, mapDispatch)(Customers);
