import { useStoreConfig } from "../../../../common/StoreConfig";
import { useEffect, useState } from "react";
import { connect } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { BulkProductStatus } from "../../api/product.ts";
import type { AppDispatch, RootState } from "../../store";
import type { ProductFilters } from "../../store/product/types.ts";
import { deleteProductsThunk, getProductsThunk, updateProductsStatusThunk } from "../../thunks/product.ts";
import { Filters } from "../../components/filter/Filters.tsx";
import { productFilterConfig } from "../../components/filter/config.ts";
import { modifyUrlThunk, clearSearchThunk } from "../../../../thunks/common.ts";
import * as selector from "../../selectors/product.ts";
import { Pagination } from "../../components/pagination/Pagination.tsx";

const mapStateToProps = (state: RootState) => ({
  products: selector.productsSelector(state),
  filters: selector.productFilterSelector(state),
  loading: selector.productsLoadingSelector(state),
  error: selector.productsErrorSelector(state),
  total: selector.productsTotalSelector(state),
  totalPages: selector.productsTotalPagesSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetch: (filters: ProductFilters) => dispatch(getProductsThunk(filters)),

  onUpdate: (key: string, value: string | string[]) => dispatch(modifyUrlThunk(key, value)),

  onClearFilters: () => dispatch(clearSearchThunk()),

  onBulkStatus: (ids: number[], status: BulkProductStatus) => dispatch(updateProductsStatusThunk(ids, status)),

  onBulkDelete: (ids: number[]) => dispatch(deleteProductsThunk(ids)),
});

type ProductsProps = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

const formatPrice = (value: number, currency: string) => {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency,
  }).format(value);
};

const rowStyle = {
  boxShadow: "0 4px 18px rgba(0,0,0,0.025)",
};

function Products({
  products,
  filters,
  loading,
  error,
  total,
  totalPages,
  onFetch,
  onUpdate,
  onBulkStatus,
  onBulkDelete,
  onClearFilters,
}: ProductsProps) {
  const { currency } = useStoreConfig();
  const navigate = useNavigate();

  const page = filters.page ?? 1;
  const limit = filters.limit ?? 10;

  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkError, setBulkError] = useState<string | null>(null);

  const visibleIds = products.map((product) => product.id);

  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  const toggleSelectMode = () => {
    if (bulkLoading) return;

    setSelectMode((previous) => !previous);
    setSelectedIds([]);
    setBulkError(null);
  };

  const toggleProduct = (id: number) => {
    if (!selectMode || bulkLoading) return;

    setSelectedIds((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]));
  };

  const toggleAll = () => {
    if (!selectMode || bulkLoading) return;

    setSelectedIds(allSelected ? [] : visibleIds);
  };

  const handleBulkStatus = async (status: BulkProductStatus) => {
    if (bulkLoading || selectedIds.length === 0) return;

    setBulkLoading(true);
    setBulkError(null);

    try {
      await onBulkStatus(selectedIds, status);
      setSelectedIds([]);
      await onFetch(filters);
    } catch (error) {
      setBulkError(error instanceof Error ? error.message : "Bulk update failed");
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (bulkLoading || selectedIds.length === 0) return;

    const confirmed = window.confirm(
      `Permanently delete ${selectedIds.length} selected products? This cannot be undone.`
    );

    if (!confirmed) return;

    setBulkLoading(true);
    setBulkError(null);

    try {
      await onBulkDelete(selectedIds);

      const deletedCount = selectedIds.length;

      setSelectedIds([]);

      if (page > 1 && products.length === deletedCount) {
        onUpdate("page", String(page - 1));
      } else {
        await onFetch(filters);
      }
    } catch (error) {
      setBulkError(error instanceof Error ? error.message : "Bulk delete failed");
    } finally {
      setBulkLoading(false);
    }
  };

  const handleDuplicate = (id: number) => {
    navigate("/admin/products/create", {
      state: { duplicateFromId: id },
    });
  };

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      onFetch(filters).catch(() => {});
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [filters, onFetch]);

  useEffect(() => {
    setSelectedIds([]);
  }, [filters]);

  return (
    <div className="container-fluid px-3 px-xl-5">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mb-1">PRODUCTS</h5>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className={`btn btn-sm rounded-0 px-3 py-2 btn-outline-dark`}
            onClick={toggleSelectMode}
            disabled={bulkLoading}
          >
            <i className={`bi ${selectMode ? "bi-x-lg" : "bi-check2-square"} me-2`}></i>
            {selectMode ? "CANCEL SELECTION" : "SELECT"}
          </button>

          <button
            type="button"
            className="btn btn-dark rounded-0 btn-sm px-3 py-2"
            onClick={() => navigate("/admin/products/create")}
          >
            <i className="bi bi-plus-lg me-2"></i>
            ADD
          </button>
        </div>
      </div>

      {/* Selection toolbar */}
      {selectMode && (
        <div className="bg-white border px-3 py-3 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3">
            <span className="fw-semibold small">{selectedIds.length} SELECTED</span>
          </div>

          {selectedIds.length > 0 && (
            <div className="d-flex flex-wrap align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-dark rounded-0 btn-sm px-3"
                disabled={bulkLoading}
                onClick={() => handleBulkStatus("PUBLISHED")}
              >
                PUBLISH
              </button>

              <button
                type="button"
                className="btn btn-outline-dark rounded-0 btn-sm px-3"
                disabled={bulkLoading}
                onClick={() => handleBulkStatus("DRAFT")}
              >
                DRAFT
              </button>

              <button
                type="button"
                className="btn btn-outline-dark rounded-0 btn-sm px-3"
                disabled={bulkLoading}
                onClick={() => handleBulkStatus("ARCHIVED")}
              >
                ARCHIVE
              </button>

              <button
                type="button"
                className="btn btn-outline-danger rounded-0 btn-sm px-3"
                disabled={bulkLoading}
                onClick={handleBulkDelete}
              >
                <i className="bi bi-trash me-2"></i>
                DELETE
              </button>

              {bulkLoading && <span className="spinner-border spinner-border-sm ms-2"></span>}
            </div>
          )}
        </div>
      )}

      {bulkError && <div className="alert alert-danger rounded-0 mb-3">{bulkError}</div>}

      {/* Search & Filters */}
      <div className="mb-4">
        {/* Search */}
        <div className="input-group flex-nowrap mb-3">
          <span className="input-group-text bg-white rounded-0 border-0" style={{ height: "40px" }}>
            <i className="bi bi-search text-secondary"></i>
          </span>

          <input
            type="search"
            className="form-control form-control-sm bg-white rounded-0 border-0 shadow-none px-3"
            style={{ height: "40px", minWidth: 0 }}
            placeholder="SEARCH PRODUCT"
            value={filters.search ?? ""}
            onChange={(event) => onUpdate("q", event.target.value)}
          />
        </div>

        {/* Filters */}
        <Filters
          config={productFilterConfig}
          filters={{
            stock: filters.stock ?? "all",
            status: filters.status ?? "all",
            sort: filters.sort ?? "default",
          }}
          onUpdate={onUpdate}
          onClear={onClearFilters}
        />
      </div>

      {/* Column Headers */}
      <div className="products-grid products-grid-header px-4 mb-3 pt-2 text-secondary small">
        <div className="d-flex align-items-center gap-3">
          {selectMode && (
            <input
              type="checkbox"
              className="form-check-input rounded-0 m-0 flex-shrink-0"
              checked={allSelected}
              onChange={toggleAll}
              disabled={loading || bulkLoading || products.length === 0}
              aria-label="Select all products on this page"
            />
          )}

          <span>PRODUCT</span>
        </div>

        <div>CATEGORY</div>
        <div>PRICE</div>
        <div>STOCK</div>
        <div>STATUS</div>
        <div className="text-end">ACTIONS</div>
      </div>

      {/* Error */}
      {error && <div className="alert alert-danger rounded-0 mb-3">{error}</div>}

      {/* Loading */}
      {loading && (
        <div className="bg-white rounded-0 text-center py-5 mb-3" style={rowStyle}>
          <div className="spinner-border" style={{ color: "#FF6B35" }}></div>
        </div>
      )}

      {/* Products */}
      {!loading &&
        !error &&
        products.map((product) => (
          <div key={product.id} className="bg-white rounded-0 px-4 py-3 mb-3 small" style={rowStyle}>
            <div className="products-grid">
              {/* Product */}
              <div className="products-grid-product">
                <div className="d-flex align-items-center gap-3">
                  {selectMode && (
                    <input
                      type="checkbox"
                      className="form-check-input rounded-0 m-0 flex-shrink-0"
                      checked={selectedIds.includes(product.id)}
                      onChange={() => toggleProduct(product.id)}
                      disabled={bulkLoading}
                      aria-label={`Select ${product.name}`}
                    />
                  )}

                  <div
                    className="d-flex align-items-center justify-content-center flex-shrink-0 overflow-hidden"
                    style={{
                      width: "60px",
                      height: "70px",
                      backgroundColor: "#F1F3F5",
                    }}
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-100 h-100"
                        style={{ objectFit: "cover" }}
                      />
                    ) : (
                      <i className="bi bi-image fs-4 text-secondary"></i>
                    )}
                  </div>

                  <div className="products-grid-name flex-grow-1">
                    <div className="product-name fw-semibold mb-1" title={product.name}>
                      {product.name.toUpperCase()}
                    </div>

                    {product.subtitle && (
                      <div className="product-subtitle text-secondary mb-1" title={product.subtitle}>
                        {product.subtitle}
                      </div>
                    )}

                    <small className="text-secondary">#{product.id}</small>
                  </div>
                </div>
              </div>

              {/* Category */}
              <div className="products-grid-category">
                <div className="d-xl-none text-secondary mb-1">CATEGORY</div>

                <span>{product.category}</span>
              </div>

              {/* Price */}
              <div className="products-grid-price">
                <div className="d-xl-none text-secondary mb-1">PRICE</div>

                <span className="fw-semibold">{formatPrice(product.price, currency)}</span>
              </div>

              {/* Stock */}
              <div className="products-grid-stock">
                <div className="d-xl-none text-secondary mb-2">STOCK</div>

                <span
                  className={`border px-2 py-2 small fw-semibold d-inline-block text-nowrap ${
                    product.stock === 0
                      ? "border-danger text-danger"
                      : product.stock <= 5
                        ? "border-warning text-warning-emphasis"
                        : "border-success text-success"
                  }`}
                >
                  {product.stock === 0 ? "Out of stock" : `${product.stock} in stock`}
                </span>
              </div>

              {/* Status */}
              <div className="products-grid-status">
                <div className="d-xl-none text-secondary mb-2">STATUS</div>

                <span
                  className={`border px-2 py-2 small fw-semibold d-inline-block ${
                    product.status === "published"
                      ? "border-success text-success"
                      : product.status === "archived"
                        ? "border-secondary text-secondary"
                        : "border-warning text-warning-emphasis"
                  }`}
                >
                  {product.status === "published" ? "Published" : product.status === "archived" ? "Archived" : "Draft"}
                </span>
              </div>

              {/* Actions */}
              <div className="products-grid-actions">
                <button
                  type="button"
                  className="btn btn-link text-dark p-1"
                  onClick={() => navigate(`/admin/products/${product.id}/edit`)}
                  title="Edit product"
                >
                  <i className="bi bi-pencil-square"></i>
                </button>

                <button
                  type="button"
                  className="btn btn-link text-dark p-1"
                  onClick={() => handleDuplicate(product.id)}
                  title="Duplicate product"
                >
                  <i className="bi bi-copy"></i>
                </button>
              </div>
            </div>
          </div>
        ))}

      {/* Empty State */}
      {!loading && !error && products.length === 0 && (
        <div className="bg-white rounded-0 text-center py-5 mb-4" style={rowStyle}>
          <i className="bi bi-box-seam fs-2 text-secondary"></i>

          <p className="fw-semibold mt-3 mb-1">No products found</p>

          <small className="text-secondary">Try changing your filters or search</small>
        </div>
      )}

      {!error && (
        <Pagination
          page={page}
          pageSize={limit}
          totalPages={totalPages}
          totalItems={total}
          onPageChange={(next) => onUpdate("page", String(next))}
          onPageSizeChange={(size) => {
            if (page !== 1) onUpdate("page", "1");
            onUpdate("limit", String(size));
          }}
          loading={loading || bulkLoading}
          label="products"
        />
      )}
    </div>
  );
}

export const ProductsContainer = connect(mapStateToProps, mapDispatchToProps)(Products);
