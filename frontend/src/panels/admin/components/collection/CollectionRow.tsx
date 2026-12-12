import type { Collection } from "../../api/collection.ts";

interface CollectionRowProps {
  collection: Collection;
  index: number;
  total: number;
  selectMode: boolean;
  selected: boolean;
  processing: boolean;
  filtering: boolean;
  onToggle: (id: number) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onEdit: (id: number) => void;
}

export function CollectionRow({
  collection,
  index,
  total,
  selectMode,
  selected,
  processing,
  filtering,
  onToggle,
  onMove,
  onEdit,
}: CollectionRowProps) {
  const images = [collection.image_1, collection.image_2, collection.image_3].filter((image): image is string =>
    Boolean(image)
  );

  return (
    <div className="bg-white rounded-0 px-4 py-3 mb-3 small" style={{ boxShadow: "0 4px 18px rgba(0,0,0,0.025)" }}>
      <div className="collections-grid">
        <div className="collections-grid-title d-flex align-items-center gap-3">
          {selectMode && (
            <input
              type="checkbox"
              className="form-check-input m-0 rounded-0 flex-shrink-0"
              checked={selected}
              disabled={processing}
              onChange={() => onToggle(collection.id)}
              aria-label={`Select ${collection.name}`}
            />
          )}

          <div
            className="flex-shrink-0 d-flex align-items-center justify-content-center bg-light overflow-hidden"
            style={{ width: 64, height: 70 }}
          >
            {images[0] ? (
              <img src={images[0]} alt={collection.name} className="w-100 h-100" style={{ objectFit: "cover" }} />
            ) : (
              <i className="bi bi-image fs-4 text-secondary" />
            )}
          </div>

          <div className="collections-grid-name">
            <div className="fw-semibold text-truncate" title={collection.name}>
              {collection.name.toUpperCase()}
            </div>
            <small className="text-secondary">#{collection.id}</small>
          </div>
        </div>

        <div>
          <div className="d-xl-none text-secondary mb-1">PRODUCTS</div>
          {collection._count.products}
        </div>

        <div>
          <div className="d-xl-none text-secondary mb-1">IMAGES</div>
          {images.length} / 3
        </div>

        <div>
          <div className="d-xl-none text-secondary mb-1">ORDER</div>
          {collection.sort_order + 1}
        </div>

        <div>
          <div className="d-xl-none text-secondary mb-1">STATUS</div>
          <span
            className={`border px-2 py-2 small fw-semibold d-inline-block ${
              collection.is_active ? "border-success text-success" : "border-secondary text-secondary"
            }`}
          >
            {collection.is_active ? "Active" : "Hidden"}
          </span>
        </div>

        <div className="collections-grid-actions">
          <button
            type="button"
            className="btn btn-link text-dark p-1"
            disabled={processing || filtering || index === 0}
            onClick={() => onMove(index, -1)}
            title="Move up"
          >
            <i className="bi bi-chevron-up" />
          </button>

          <button
            type="button"
            className="btn btn-link text-dark p-1"
            disabled={processing || filtering || index === total - 1}
            onClick={() => onMove(index, 1)}
            title="Move down"
          >
            <i className="bi bi-chevron-down" />
          </button>

          <button
            type="button"
            className="btn btn-link text-dark p-1"
            onClick={() => onEdit(collection.id)}
            title="Edit collection"
          >
            <i className="bi bi-pencil-square" />
          </button>
        </div>
      </div>
    </div>
  );
}
