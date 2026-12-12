import { useEffect, useMemo, useState } from "react";
import { connect } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import type { Discount } from "../../api/discount";
import * as selector from "../../selectors/discount";
import { fetchDiscountsThunk } from "../../thunks/discount";
import { Pagination } from "../../components/pagination/Pagination.tsx";
import { usePagination } from "../../hooks/usePagination.ts";

const mapStateToProps = (state: RootState) => ({
  ...selector.discountStateSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetch: () => dispatch(fetchDiscountsThunk()),
});

type Props = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

const formatDate = (value: string) =>
  new Date(value).toLocaleString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const statusOf = (item: Discount, now: number) => {
  if (new Date(item.start_date).getTime() > now) return "SCHEDULED";
  if (new Date(item.end_date).getTime() < now) return "EXPIRED";
  return "ACTIVE";
};

const statusColors: Record<string, string> = {
  ACTIVE: "border-success text-success",
  SCHEDULED: "border-primary text-primary",
  EXPIRED: "border-secondary text-secondary",
};

function Discounts({ items, loading, error, onFetch }: Props) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    void onFetch().catch(() => {});
  }, [onFetch]);

  const visibleDiscounts = useMemo(() => {
    return items
      .filter(
        (item) =>
          (status === "all" || statusOf(item, now).toLowerCase() === status) &&
          item.name.toLowerCase().includes(query.trim().toLowerCase())
      )
      .sort((a, b) => {
        if (sort === "name") return a.name.localeCompare(b.name);
        if (sort === "percentage") return b.percentage - a.percentage;
        if (sort === "end") return +new Date(a.end_date) - +new Date(b.end_date);
        return b.id - a.id;
      });
  }, [items, query, sort, status, now]);

  const filtering = query.trim() !== "" || status !== "all" || sort !== "newest";

  const { page, pageSize, totalItems, totalPages, paginatedData, setPage, setPageSize } = usePagination(
    visibleDiscounts,
    JSON.stringify({ query, status, sort })
  );

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h5 className="fw-semibold mb-1">DISCOUNTS</h5>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-dark rounded-0 btn-sm px-3 py-2"
            onClick={() => navigate("/admin/discounts/create")}
          >
            <i className="bi bi-plus-lg me-2" />
            ADD
          </button>
        </div>
      </div>

      <div className="mb-4">
        <div className="input-group flex-nowrap mb-3 discounts-search">
          <span className="input-group-text bg-white rounded-0 border-0">
            <i className="bi bi-search text-secondary" />
          </span>
          <input
            type="search"
            className="form-control form-control-sm bg-white rounded-0 border-0 shadow-none px-3"
            placeholder="SEARCH DISCOUNT"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <div className="discounts-filters">
          <select
            className="form-select form-select-sm small border-0 rounded-0 bg-white"
            aria-label="Discount status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="all">ALL STATUS</option>
            <option value="active">ACTIVE</option>
            <option value="scheduled">SCHEDULED</option>
            <option value="expired">EXPIRED</option>
          </select>
          <select
            className="form-select form-select-sm small border-0 rounded-0 bg-white"
            aria-label="Discount sort order"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="newest">DEFAULT ORDER</option>
            <option value="name">NAME A–Z</option>
            <option value="percentage">HIGHEST DISCOUNT</option>
            <option value="end">ENDING SOONEST</option>
          </select>
        </div>

        {filtering && (
          <div className="text-end mt-2">
            <button
              type="button"
              className="btn btn-link btn-sm text-dark"
              onClick={() => {
                setQuery("");
                setStatus("all");
                setSort("newest");
              }}
            >
              CLEAR ALL
            </button>
          </div>
        )}
      </div>

      {error && <div className="alert alert-danger rounded-0">{error}</div>}

      <div className="discounts-grid discounts-grid-header px-4 mb-3 pt-2 text-secondary small">
        <div className="d-flex align-items-center gap-3">
          <span>DISCOUNT</span>
        </div>
        <div>VALUE</div>
        <div>START DATE</div>
        <div>END DATE</div>
        <div>PRODUCTS</div>
        <div>STATUS</div>
        <div className="text-end">ACTIONS</div>
      </div>

      {loading ? (
        <div className="bg-white text-center py-5 mb-3">
          <div className="spinner-border text-secondary" />
        </div>
      ) : (
        <>
          {paginatedData.map((discount) => (
            <div
              className="bg-white rounded-0 px-4 py-3 mb-3 small"
              key={discount.id}
              style={{ boxShadow: "0 4px 18px rgba(0,0,0,0.025)" }}
            >
              <div className="discounts-grid">
                <div className="discounts-grid-title d-flex align-items-center gap-3">
                  <div
                    className="flex-shrink-0 d-flex align-items-center justify-content-center bg-light overflow-hidden"
                    style={{ width: 64, height: 70 }}
                  >
                    <i className="bi bi-percent fs-4 text-secondary" />
                  </div>
                  <div className="discounts-grid-name">
                    <div className="fw-semibold text-truncate" title={discount.name}>
                      {discount.name.toUpperCase()}
                    </div>
                    <small className="text-secondary">#{discount.id}</small>
                  </div>
                </div>
                <div>
                  <div className="d-xl-none small text-secondary mb-1">VALUE</div>
                  <span className="fw-semibold">{discount.percentage}%</span>
                </div>
                <div>
                  <div className="d-xl-none small text-secondary mb-1">START DATE</div>
                  {formatDate(discount.start_date)}
                </div>
                <div>
                  <div className="d-xl-none small text-secondary mb-1">END DATE</div>
                  {formatDate(discount.end_date)}
                </div>
                <div>
                  <div className="d-xl-none small text-secondary mb-1">PRODUCTS</div>
                  {discount.product_count}
                </div>
                <div>
                  <div className="d-xl-none small text-secondary mb-1">STATUS</div>
                  <span className={`discount-status ${statusColors[statusOf(discount, now)]}`}>
                    {statusOf(discount, now)}
                  </span>
                </div>
                <div className="discounts-grid-actions">
                  <button
                    type="button"
                    className="btn btn-link text-dark p-1"
                    title="Edit discount"
                    aria-label={`Edit discount ${discount.id}`}
                    onClick={() => navigate(`/admin/discounts/${discount.id}/edit`)}
                  >
                    <i className="bi bi-pencil-square" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {!error && visibleDiscounts.length === 0 && (
            <div className="bg-white py-5 text-center mb-3">
              <i className="bi bi-percent fs-2 text-secondary" />
              <p className="fw-semibold mt-3">No discounts found</p>
            </div>
          )}
        </>
      )}

      {!error && (
        <Pagination
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          loading={loading}
          label="discounts"
        />
      )}
    </div>
  );
}

export const DiscountsContainer = connect(mapStateToProps, mapDispatchToProps)(Discounts);
