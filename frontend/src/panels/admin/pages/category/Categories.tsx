import { useEffect, useMemo, useState } from "react";
import { connect } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import * as selector from "../../selectors/category.ts";
import * as thunk from "../../thunks/category.ts";
import { Filters } from "../../components/filter/Filters.tsx";
import { categoryFilterConfig } from "../../components/filter/config.ts";
import { filterCategories, type CategoryFilterParams } from "../../common/helpers/categoryFilters.ts";
import { CategoryRow } from "../../components/category/CategoryRow.tsx";
import { modifyUrlThunk, clearSearchThunk } from "../../../../thunks/common.ts";
import { Pagination } from "../../components/pagination/Pagination";
import { usePagination } from "../../hooks/usePagination";

const mapStateToProps = (state: RootState) => ({
  categories: selector.categoriesSelector(state),
  loading: selector.categoriesLoadingSelector(state),
  saving: selector.categorySavingSelector(state),
  error: selector.categoriesErrorSelector(state),
  filters: selector.categoryFilterSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetch: () => dispatch(thunk.getCategoriesThunk()),

  onUpdate: (key: string, value: string | string[]) => dispatch(modifyUrlThunk(key, value)),

  onClear: () => dispatch(clearSearchThunk()),

  onVisibility: (id: number, active: boolean) => dispatch(thunk.updateCategoryVisibilityThunk(id, active)),

  onDelete: (id: number) => dispatch(thunk.deleteCategoryThunk(id)),

  onReorder: (ids: number[]) => dispatch(thunk.reorderCategoriesThunk(ids)),
});

type CategoriesProps = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

const rowStyle = {
  boxShadow: "0 4px 18px rgba(0,0,0,0.025)",
};

function Categories({
  filters,
  categories,
  loading,
  saving,
  error,
  onFetch,
  onUpdate,
  onClear,
  onVisibility,
  onDelete,
  onReorder,
}: CategoriesProps) {
  const navigate = useNavigate();

  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const { search, status: statusFilter, products: productsFilter, subcategories: subcategoriesFilter, sort } = filters;

  const processing = busy || saving;

  const filtering =
    search.trim() !== "" ||
    statusFilter !== "all" ||
    productsFilter !== "all" ||
    subcategoriesFilter !== "all" ||
    sort !== "default";

  const orderedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id),
    [categories]
  );

  const categoryFilters: CategoryFilterParams = {
    search,
    status: statusFilter,
    products: productsFilter,
    subcategories: subcategoriesFilter,
    sort,
  };

  const filteredCategories = useMemo(
    () => filterCategories(orderedCategories, categoryFilters),
    [orderedCategories, search, statusFilter, productsFilter, subcategoriesFilter, sort]
  );

  const { page, pageSize, totalItems, totalPages, paginatedData, setPage, setPageSize } = usePagination(
    filteredCategories,
    JSON.stringify(categoryFilters)
  );

  const visibleIds = paginatedData.map((category) => category.id);

  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  useEffect(() => {
    onFetch().catch(() => {});
  }, [onFetch]);

  useEffect(() => {
    setSelectedIds([]);
  }, [filters]);

  const toggleSelectMode = () => {
    if (processing) return;

    setSelectMode((previous) => !previous);
    setSelectedIds([]);
    setActionError(null);
  };

  const toggleCategory = (id: number) => {
    if (!selectMode || processing) return;

    setSelectedIds((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]));
  };

  const toggleAll = () => {
    if (!selectMode || processing) return;

    setSelectedIds((previous) =>
      allSelected ? previous.filter((id) => !visibleIds.includes(id)) : [...new Set([...previous, ...visibleIds])]
    );
  };

  const refresh = async () => {
    await onFetch();
  };

  const handleBulkVisibility = async (active: boolean) => {
    if (processing || selectedIds.length === 0) return;

    setBusy(true);
    setActionError(null);

    try {
      for (const id of selectedIds) {
        await onVisibility(id, active);
      }

      setSelectedIds([]);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Failed to update categories");
    } finally {
      try {
        await refresh();
      } catch {
        setActionError("Failed to refresh categories");
      }

      setBusy(false);
    }
  };

  const handleBulkDelete = async () => {
    if (processing || selectedIds.length === 0) return;

    const selected = orderedCategories.filter((category) => selectedIds.includes(category.id));

    const hasRelations = selected.some((category) => category._count.products > 0 || category._count.subcategories > 0);

    if (hasRelations) {
      setActionError("Cannot delete categories containing products or subcategories.");
      return;
    }

    const confirmed = window.confirm(
      `Permanently delete ${selected.length} selected categories? This cannot be undone.`
    );

    if (!confirmed) return;

    setBusy(true);
    setActionError(null);

    try {
      for (const category of selected) {
        await onDelete(category.id);
      }

      setSelectedIds([]);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Failed to delete categories");
    } finally {
      try {
        await refresh();
      } catch {
        setActionError("Failed to refresh categories");
      }

      setBusy(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    if (processing || filtering) return;

    const target = index + direction;

    if (target < 0 || target >= orderedCategories.length) return;

    const ids = orderedCategories.map((category) => category.id);

    [ids[index], ids[target]] = [ids[target], ids[index]];

    setBusy(true);
    setActionError(null);

    try {
      await onReorder(ids);
      await refresh();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Failed to reorder categories");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h5 className="fw-semibold mb-1">CATEGORIES</h5>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-dark rounded-0 btn-sm px-3 py-2"
            onClick={toggleSelectMode}
            disabled={processing}
          >
            <i className={`bi ${selectMode ? "bi-x-lg" : "bi-check2-square"} me-2`}></i>
            {selectMode ? "CANCEL SELECTION" : "SELECT"}
          </button>

          <button
            type="button"
            className="btn btn-dark rounded-0 btn-sm px-3 py-2"
            onClick={() => navigate("/admin/categories/create")}
          >
            <i className="bi bi-plus-lg me-2"></i>
            ADD
          </button>
        </div>
      </div>

      {/* Bulk actions */}
      {selectMode && (
        <div className="bg-white border px-3 py-3 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
          <span className="fw-semibold small">{selectedIds.length} SELECTED</span>

          {selectedIds.length > 0 && (
            <div className="d-flex flex-wrap align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-dark rounded-0 btn-sm px-3"
                disabled={processing}
                onClick={() => handleBulkVisibility(true)}
              >
                PUBLISH
              </button>

              <button
                type="button"
                className="btn btn-outline-dark rounded-0 btn-sm px-3"
                disabled={processing}
                onClick={() => handleBulkVisibility(false)}
              >
                HIDE
              </button>

              <button
                type="button"
                className="btn btn-outline-danger rounded-0 btn-sm px-3"
                disabled={processing}
                onClick={() => void handleBulkDelete()}
              >
                <i className="bi bi-trash me-2"></i>
                DELETE
              </button>

              {processing && <span className="spinner-border spinner-border-sm ms-2"></span>}
            </div>
          )}
        </div>
      )}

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
            placeholder="SEARCH CATEGORY"
            value={search}
            onChange={(event) => onUpdate("q", event.target.value)}
          />
        </div>

        {/* Filters */}
        <Filters
          config={categoryFilterConfig}
          filters={{
            status: statusFilter,
            products: productsFilter,
            subcategories: subcategoriesFilter,
            sort,
          }}
          onUpdate={onUpdate}
          onClear={onClear}
        />
      </div>

      {actionError && <div className="alert alert-danger rounded-0 mb-3">{actionError}</div>}

      {error && <div className="alert alert-danger rounded-0 mb-3">{error}</div>}

      {/* Column headings */}
      <div className="categories-grid categories-grid-header px-4 mb-3 pt-2 text-secondary small">
        <div className="d-flex align-items-center gap-3">
          {selectMode && (
            <input
              type="checkbox"
              className="form-check-input rounded-0 m-0 flex-shrink-0"
              checked={allSelected}
              onChange={toggleAll}
              disabled={processing || loading || visibleIds.length === 0}
              aria-label="Select all visible categories"
            />
          )}
          <span>CATEGORY</span>
        </div>

        <div>PRODUCTS</div>
        <div>SUBCATEGORIES</div>
        <div>ORDER</div>
        <div>STATUS</div>
        <div className="text-end">ACTIONS</div>
      </div>

      {selectMode && (
        <div className="d-xl-none d-flex align-items-center gap-2 mb-3 px-2">
          <input
            type="checkbox"
            className="form-check-input rounded-0 m-0"
            checked={allSelected}
            onChange={toggleAll}
            disabled={processing || loading || visibleIds.length === 0}
            aria-label="Select all visible categories"
          />
          <span className="small text-secondary">SELECT ALL</span>
        </div>
      )}

      {loading && (
        <div className="bg-white rounded-0 text-center py-5 mb-3" style={rowStyle}>
          <div className="spinner-border text-secondary"></div>
        </div>
      )}

      {/* Categories */}
      {!loading &&
        !error &&
        paginatedData.map((category) => {
          const index = orderedCategories.findIndex((item) => item.id === category.id);
          return (
            <CategoryRow
              key={category.id}
              category={category}
              index={index}
              totalCategories={orderedCategories.length}
              selectMode={selectMode}
              selected={selectedIds.includes(category.id)}
              processing={processing}
              filtering={filtering}
              onToggle={toggleCategory}
              onMove={handleMove}
              onEdit={(id) => navigate(`/admin/categories/${id}/edit`)}
            />
          );
        })}

      {!loading && !error && filteredCategories.length === 0 && (
        <div className="bg-white rounded-0 text-center py-5 mb-4" style={rowStyle}>
          <i className="bi bi-tags fs-2 text-secondary"></i>

          <p className="fw-semibold mt-3 mb-1">No categories found</p>

          <small className="text-secondary">Try changing your filters or search</small>
        </div>
      )}

      <Pagination
        page={page}
        pageSize={pageSize}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        loading={loading || processing}
        label="categories"
      />
    </div>
  );
}

export const CategoriesContainer = connect(mapStateToProps, mapDispatchToProps)(Categories);
