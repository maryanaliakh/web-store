type Props = {
  q: string;
  low: boolean;
  threshold: number;
  setQ: (value: string) => void;
  setLow: (value: boolean) => void;
  setThreshold: (value: number) => void;
  setPage: (page: number) => void;
};
export function InventoryFilters({ q, low, threshold, setQ, setLow, setThreshold, setPage }: Props) {
  return (
    <div className="mb-4">
      <div className="input-group flex-nowrap mb-3">
        <span className="input-group-text bg-white rounded-0 border-0" style={{ height: "40px" }}>
          <i className="bi bi-search text-secondary" aria-hidden="true" />
        </span>
        <input
          type="search"
          className="form-control form-control-sm bg-white rounded-0 border-0 shadow-none px-3"
          style={{ height: "40px", minWidth: 0 }}
          aria-label="Search products"
          placeholder="SEARCH PRODUCT"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
      </div>
      <div className="d-flex flex-wrap align-items-center gap-2">
        <div>
          <select
            className="form-select form-select-sm small border-0 rounded-0 bg-white"
            style={{ height: "40px", width: "180px" }}
            aria-label="Stock status"
            value={low ? "low" : "all"}
            onChange={(e) => {
              setLow(e.target.value === "low");
              setPage(1);
            }}
          >
            <option value="all">ALL STOCK</option>
            <option value="low">LOW STOCK ONLY</option>
          </select>
        </div>

        <div className="input-group flex-nowrap w-auto flex-shrink-0">
          <label
            htmlFor="inventory-stock-limit"
            className="input-group-text bg-white rounded-0 border-0 small"
            style={{ height: "40px" }}
          >
            <span className="small">LOW STOCK LIMIT</span>
          </label>

          <input
            id="inventory-stock-limit"
            type="number"
            min="0"
            max="100000"
            className="form-control form-control-sm bg-white rounded-0 border-0 shadow-none px-2 flex-grow-0"
            style={{ height: "40px", width: "70px" }}
            value={threshold}
            onChange={(e) => {
              setThreshold(Math.max(0, Math.min(100000, Number(e.target.value))));
              setPage(1);
            }}
          />
        </div>
        {(low || threshold !== 5) && (
          <button
            type="button"
            className="btn btn-dark btn-sm rounded-0 px-3 flex-shrink-0 text-nowrap"
            style={{ height: "40px" }}
            onClick={() => {
              setLow(false);
              setThreshold(5);
              setPage(1);
            }}
          >
            CLEAR ALL
          </button>
        )}
      </div>
    </div>
  );
}
