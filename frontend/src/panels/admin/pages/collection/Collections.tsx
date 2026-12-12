import { useEffect, useMemo, useState } from "react";
import { connect } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import * as selector from "../../selectors/collection.ts";
import * as thunk from "../../thunks/collection.ts";
import { modifyUrlThunk, clearSearchThunk } from "../../../../thunks/common.ts";
import { Filters } from "../../components/filter/Filters.tsx";
import { collectionFilterConfig } from "../../components/collection/filterConfig.ts";
import { CollectionRow } from "../../components/collection/CollectionRow.tsx";
import { filterCollections } from "../../common/helpers/collectionFilters.ts";
import { Pagination } from "../../components/pagination/Pagination.tsx";
import { usePagination } from "../../hooks/usePagination.ts";

const mapStateToProps = (state: RootState) => ({
  collections: selector.collectionsSelector(state),
  loading: selector.collectionsLoadingSelector(state),
  saving: selector.collectionSavingSelector(state),
  error: selector.collectionsErrorSelector(state),
  filters: selector.collectionFilterSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetch: () => dispatch(thunk.getCollectionsThunk()),

  onUpdate: (key: string, value: string) => dispatch(modifyUrlThunk(key, value)),

  onClear: () => dispatch(clearSearchThunk()),

  onVisibility: (id: number, active: boolean) => dispatch(thunk.updateCollectionVisibilityThunk(id, active)),

  onDelete: (id: number) => dispatch(thunk.deleteCollectionThunk(id)),

  onReorder: (ids: number[]) => dispatch(thunk.reorderCollectionsThunk(ids)),
});

type Props = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

function Collections({
  collections,
  loading,
  saving,
  error,
  filters,
  onFetch,
  onUpdate,
  onClear,
  onVisibility,
  onDelete,
  onReorder,
}: Props) {
  const navigate = useNavigate();

  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const processing = busy || saving;
  const { search, status, products, images, sort } = filters;

  const filtering = search !== "" || status !== "all" || products !== "all" || images !== "all" || sort !== "default";

  const orderedCollections = useMemo(
    () => [...collections].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id),
    [collections]
  );

  const visibleCollections = useMemo(
    () => filterCollections(orderedCollections, filters),
    [orderedCollections, filters]
  );

  const { page, pageSize, totalItems, totalPages, paginatedData, setPage, setPageSize } = usePagination(
    visibleCollections,
    JSON.stringify(filters)
  );

  const visibleIds = paginatedData.map((item) => item.id);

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
      setActionError(error instanceof Error ? error.message : "Failed to update collections");
    } finally {
      try {
        await onFetch();
      } catch {
        setActionError("Failed to refresh collections");
      }

      setBusy(false);
    }
  };

  const handleBulkDelete = async () => {
    if (processing || selectedIds.length === 0) return;

    const selected = orderedCollections.filter((item) => selectedIds.includes(item.id));

    if (selected.some((item) => item._count.products > 0)) {
      setActionError("Cannot delete collections containing products.");
      return;
    }

    const confirmed = window.confirm(`Permanently delete ${selected.length} selected collections?`);

    if (!confirmed) return;

    setBusy(true);
    setActionError(null);

    try {
      for (const item of selected) {
        await onDelete(item.id);
      }

      setSelectedIds([]);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Failed to delete collections");
    } finally {
      try {
        await onFetch();
      } catch {
        setActionError("Failed to refresh collections");
      }

      setBusy(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    if (processing || filtering) return;

    const target = index + direction;

    if (target < 0 || target >= orderedCollections.length) {
      return;
    }

    const ids = orderedCollections.map((item) => item.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];

    setBusy(true);
    setActionError(null);

    try {
      await onReorder(ids);
      await onFetch();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Failed to reorder collections");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h5 className="fw-semibold mb-1">COLLECTIONS</h5>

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
            onClick={() => navigate("/admin/collections/create")}
          >
            <i className="bi bi-plus-lg me-2" />
            ADD
          </button>
        </div>
      </div>

      {/* Bulk actions */}
      {selectMode && (
        <div className="bg-white border p-3 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <span className="fw-semibold small">{selectedIds.length} SELECTED</span>

          {selectedIds.length > 0 && (
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-outline-dark btn-sm rounded-0 px-3"
                disabled={processing}
                onClick={() => void handleBulkVisibility(true)}
              >
                PUBLISH
              </button>

              <button
                type="button"
                className="btn btn-outline-dark btn-sm rounded-0 px-3"
                disabled={processing}
                onClick={() => void handleBulkVisibility(false)}
              >
                HIDE
              </button>

              <button
                type="button"
                className="btn btn-outline-danger btn-sm rounded-0 px-3"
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
        <div className="input-group flex-nowrap mb-3">
          <span className="input-group-text bg-white rounded-0 border-0" style={{ height: 40 }}>
            <i className="bi bi-search text-secondary" />
          </span>

          <input
            type="search"
            className="form-control form-control-sm bg-white rounded-0 border-0 shadow-none px-3"
            style={{ height: 40, minWidth: 0 }}
            placeholder="SEARCH COLLECTION"
            value={search}
            onChange={(event) => onUpdate("q", event.target.value)}
          />
        </div>

        <Filters
          config={collectionFilterConfig}
          filters={{ status, products, images, sort }}
          onUpdate={onUpdate}
          onClear={onClear}
        />
      </div>

      {(actionError || error) && <div className="alert alert-danger rounded-0">{actionError || error}</div>}

      {/* Column headings */}
      <div className="collections-grid collections-grid-header px-4 mb-3 pt-2 text-secondary small">
        <div className="d-flex align-items-center gap-3">
          {selectMode && (
            <input
              type="checkbox"
              className="form-check-input m-0 rounded-0"
              checked={allSelected}
              disabled={processing || loading || visibleIds.length === 0}
              onChange={toggleAll}
              aria-label="Select all collections"
            />
          )}
          <span>COLLECTION</span>
        </div>

        <div>PRODUCTS</div>
        <div>IMAGES</div>
        <div>ORDER</div>
        <div>STATUS</div>
        <div className="text-end">ACTIONS</div>
      </div>

      {selectMode && (
        <label className="d-xl-none d-flex align-items-center gap-2 mb-3">
          <input
            type="checkbox"
            checked={allSelected}
            disabled={processing || loading || visibleIds.length === 0}
            onChange={toggleAll}
          />
          SELECT ALL
        </label>
      )}

      {loading && (
        <div className="bg-white text-center py-5 mb-3">
          <div className="spinner-border text-secondary" />
        </div>
      )}

      {!loading &&
        !error &&
        paginatedData.map((item) => (
          <CollectionRow
            key={item.id}
            collection={item}
            index={orderedCollections.findIndex((c) => c.id === item.id)}
            total={orderedCollections.length}
            selectMode={selectMode}
            selected={selectedIds.includes(item.id)}
            processing={processing}
            filtering={filtering}
            onToggle={toggle}
            onMove={handleMove}
            onEdit={(id) => navigate(`/admin/collections/${id}/edit`)}
          />
        ))}

      {!loading && !error && visibleCollections.length === 0 && (
        <div className="bg-white py-5 text-center mb-3">
          <i className="bi bi-collection fs-2 text-secondary" />
          <p className="fw-semibold mt-3">No collections found</p>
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
        label="collections"
      />
    </div>
  );
}

export const CollectionsContainer = connect(mapStateToProps, mapDispatchToProps)(Collections);
