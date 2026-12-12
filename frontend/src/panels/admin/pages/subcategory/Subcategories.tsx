import { useEffect, useMemo, useState } from "react";
import { connect } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import * as selector from "../../selectors/subcategory.ts";
import * as categorySelector from "../../selectors/category.ts";
import * as thunk from "../../thunks/subcategory.ts";
import { getCategoriesThunk } from "../../thunks/category.ts";
import { modifyUrlThunk, clearSearchThunk } from "../../../../thunks/common.ts";
import { Filters } from "../../components/filter/Filters.tsx";
import { subcategoryFilterConfig } from "../../components/filter/config.ts";
import { SubcategoryRow } from "../../components/subcategory/SubcategoryRow.tsx";
import { filterSubcategories } from "../../common/helpers/subcategoryFilters.ts";
import { Pagination } from "../../components/pagination/Pagination.tsx";
import { usePagination } from "../../hooks/usePagination.ts";

const mapStateToProps = (state: RootState) => ({
  subcategories: selector.subcategoriesSelector(state),
  categories: categorySelector.categoriesSelector(state),
  loading: selector.subcategoriesLoadingSelector(state),
  saving: selector.subcategorySavingSelector(state),
  error: selector.subcategoriesErrorSelector(state),
  filters: selector.subcategoryFilterSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetch: () => dispatch(thunk.getSubcategoriesThunk()),
  onFetchCategories: () => dispatch(getCategoriesThunk()),
  onUpdate: (key: string, value: string) => dispatch(modifyUrlThunk(key, value)),
  onClear: () => dispatch(clearSearchThunk()),
  onVisibility: (id: number, active: boolean) => dispatch(thunk.updateSubcategoryVisibilityThunk(id, active)),
  onDelete: (id: number) => dispatch(thunk.deleteSubcategoryThunk(id)),
  onReorder: (ids: number[]) => dispatch(thunk.reorderSubcategoriesThunk(ids)),
});

type Props = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

const rowStyle = {
  boxShadow: "0 4px 18px rgba(0,0,0,0.025)",
};

function Subcategories({
  filters,
  subcategories,
  categories,
  loading,
  saving,
  error,
  onFetch,
  onFetchCategories,
  onUpdate,
  onClear,
  onVisibility,
  onDelete,
  onReorder,
}: Props) {
  const navigate = useNavigate();

  const { search, status, category, products, sort } = filters;

  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const processing = busy || saving;
  const filtering = search !== "" || status !== "all" || category !== "all" || products !== "all" || sort !== "default";

  const ordered = useMemo(
    () => [...subcategories].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id),
    [subcategories]
  );

  const visible = useMemo(
    () =>
      filterSubcategories(ordered, {
        search,
        status,
        category,
        products,
        sort,
      }),
    [ordered, search, status, category, products, sort]
  );

  const { page, pageSize, totalItems, totalPages, paginatedData, setPage, setPageSize } = usePagination(
    visible,
    JSON.stringify({ search, status, category, products, sort })
  );

  const visibleIds = paginatedData.map((item) => item.id);
  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  useEffect(() => {
    onFetch().catch(() => {});
    onFetchCategories().catch(() => {});
  }, [onFetch, onFetchCategories]);

  useEffect(() => {
    setSelectedIds([]);
  }, [filters]);

  const toggleSelectMode = () => {
    if (processing) return;
    setSelectMode((previous) => !previous);
    setSelectedIds([]);
    setActionError(null);
  };

  const toggle = (id: number) => {
    if (!selectMode || processing) return;

    setSelectedIds((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]));
  };

  const toggleAll = () => {
    if (processing) return;

    setSelectedIds((previous) =>
      allSelected ? previous.filter((id) => !visibleIds.includes(id)) : [...new Set([...previous, ...visibleIds])]
    );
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
      setActionError(error instanceof Error ? error.message : "Failed to update subcategories");
    } finally {
      try {
        await onFetch();
      } catch {
        setActionError("Failed to refresh subcategories");
      }
      setBusy(false);
    }
  };

  const handleBulkDelete = async () => {
    if (processing || selectedIds.length === 0) return;

    const selected = ordered.filter((item) => selectedIds.includes(item.id));

    if (selected.some((item) => item._count.products > 0)) {
      setActionError("Cannot delete subcategories containing products.");
      return;
    }

    if (!window.confirm(`Permanently delete ${selected.length} selected subcategories?`)) return;

    setBusy(true);
    setActionError(null);

    try {
      for (const item of selected) {
        await onDelete(item.id);
      }
      setSelectedIds([]);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Failed to delete subcategories");
    } finally {
      try {
        await onFetch();
      } catch {
        setActionError("Failed to refresh subcategories");
      }
      setBusy(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    if (processing || filtering) return;

    const target = index + direction;
    if (target < 0 || target >= ordered.length) return;

    const ids = ordered.map((item) => item.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];

    setBusy(true);
    setActionError(null);

    try {
      await onReorder(ids);
      await onFetch();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Failed to reorder subcategories");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h5 className="fw-semibold mb-1">SUBCATEGORIES</h5>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-dark rounded-0 btn-sm px-3 py-2"
            disabled={processing}
            onClick={toggleSelectMode}
          >
            <i className={`bi ${selectMode ? "bi-x-lg" : "bi-check2-square"} me-2`} />
            {selectMode ? "CANCEL SELECTION" : "SELECT"}
          </button>

          <button
            type="button"
            className="btn btn-dark rounded-0 btn-sm px-3 py-2"
            onClick={() => navigate("/admin/subcategories/create")}
          >
            <i className="bi bi-plus-lg me-2" />
            ADD
          </button>
        </div>
      </div>

      {selectMode && (
        <div className="bg-white border px-3 py-3 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
          <span className="fw-semibold small">{selectedIds.length} SELECTED</span>

          {selectedIds.length > 0 && (
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-outline-dark rounded-0 btn-sm px-3"
                disabled={processing}
                onClick={() => void handleBulkVisibility(true)}
              >
                PUBLISH
              </button>

              <button
                type="button"
                className="btn btn-outline-dark rounded-0 btn-sm px-3"
                disabled={processing}
                onClick={() => void handleBulkVisibility(false)}
              >
                HIDE
              </button>

              <button
                type="button"
                className="btn btn-outline-danger rounded-0 btn-sm px-3"
                disabled={processing}
                onClick={() => void handleBulkDelete()}
              >
                <i className="bi bi-trash me-2" />
                DELETE
              </button>
            </div>
          )}
        </div>
      )}

      {/* Search & Filters */}
      <div className="mb-4">
        {/* Search */}
        <div className="input-group flex-nowrap mb-3">
          <span className="input-group-text bg-white rounded-0 border-0" style={{ height: "40px" }}>
            <i className="bi bi-search text-secondary" />
          </span>

          <input
            type="search"
            className="form-control form-control-sm bg-white rounded-0 border-0 shadow-none px-3"
            style={{ height: "40px", minWidth: 0 }}
            placeholder="SEARCH SUBCATEGORY"
            value={search}
            onChange={(event) => onUpdate("q", event.target.value)}
          />
        </div>

        {/* Four filters */}
        <Filters
          config={[
            {
              key: "category",
              defaultValue: "all",
              options: [
                { value: "all", label: "ALL CATEGORIES" },
                ...categories.map((item) => ({
                  value: String(item.id),
                  label: item.name.toUpperCase(),
                })),
              ],
            },
            ...subcategoryFilterConfig,
          ]}
          filters={{
            category,
            status,
            products,
            sort,
          }}
          onUpdate={onUpdate}
          onClear={onClear}
        />
      </div>

      {actionError && <div className="alert alert-danger rounded-0">{actionError}</div>}

      {error && <div className="alert alert-danger rounded-0">{error}</div>}

      <div className="subcategories-grid subcategories-grid-header px-4 mb-3 pt-2 text-secondary small">
        <div className="d-flex align-items-center gap-3">
          {selectMode && (
            <input
              type="checkbox"
              className="form-check-input rounded-0 m-0"
              checked={allSelected}
              onChange={toggleAll}
              disabled={processing || loading || visible.length === 0}
              aria-label="Select all subcategories"
            />
          )}
          SUBCATEGORY
        </div>

        <div>CATEGORY</div>
        <div>PRODUCTS</div>
        <div>ORDER</div>
        <div>STATUS</div>
        <div className="text-end">ACTIONS</div>
      </div>

      {selectMode && (
        <div className="d-xl-none d-flex align-items-center gap-2 mb-3">
          <input
            type="checkbox"
            className="form-check-input rounded-0 m-0"
            checked={allSelected}
            onChange={toggleAll}
            disabled={processing || loading || visible.length === 0}
            aria-label="Select all subcategories"
          />
          <span className="text-secondary small">SELECT ALL</span>
        </div>
      )}

      {loading && (
        <div className="bg-white text-center py-5 mb-3" style={rowStyle}>
          <div className="spinner-border text-secondary" />
        </div>
      )}

      {!loading &&
        !error &&
        paginatedData.map((item) => (
          <SubcategoryRow
            key={item.id}
            subcategory={item}
            categories={categories}
            index={ordered.findIndex((entry) => entry.id === item.id)}
            total={ordered.length}
            selectMode={selectMode}
            selected={selectedIds.includes(item.id)}
            processing={processing}
            filtering={filtering}
            onToggle={toggle}
            onMove={handleMove}
            onEdit={(id) => navigate(`/admin/subcategories/${id}/edit`)}
          />
        ))}

      {!loading && !error && visible.length === 0 && (
        <div className="bg-white text-center py-5 mb-3" style={rowStyle}>
          <i className="bi bi-tags fs-2 text-secondary" />
          <p className="fw-semibold mt-3">No subcategories found</p>
          <small className="text-secondary">Try changing your search or filters</small>
        </div>
      )}

      {!error && (
        <Pagination
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          loading={loading || processing}
          label="subcategories"
        />
      )}
    </div>
  );
}

export const SubcategoriesContainer = connect(mapStateToProps, mapDispatchToProps)(Subcategories);
