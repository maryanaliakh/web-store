import type { Category } from "../../api/category.ts";

interface CategoryRowProps {
  category: Category;
  index: number;
  totalCategories: number;
  selectMode: boolean;
  selected: boolean;
  processing: boolean;
  filtering: boolean;
  onToggle: (id: number) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onEdit: (id: number) => void;
}

export function CategoryRow({
  category,
  index,
  totalCategories,
  selectMode,
  selected,
  processing,
  filtering,
  onToggle,
  onMove,
  onEdit,
}: CategoryRowProps) {
  return (
    <div className="bg-white rounded-0 px-4 py-3 mb-3 small" style={{ boxShadow: "0 4px 18px rgba(0,0,0,0.025)" }}>
      <div className="categories-grid">
        {/* Category */}
        <div className="categories-grid-category">
          <div className="d-flex align-items-center gap-3">
            {selectMode && (
              <input
                type="checkbox"
                className="form-check-input rounded-0 m-0 flex-shrink-0"
                checked={selected}
                onChange={() => onToggle(category.id)}
                disabled={processing}
                aria-label={`Select ${category.name}`}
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
              {category.image ? (
                <img src={category.image} alt={category.name} className="w-100 h-100" style={{ objectFit: "cover" }} />
              ) : (
                <i className="bi bi-image fs-4 text-secondary"></i>
              )}
            </div>

            <div className="categories-grid-name">
              <div className="category-name fw-semibold mb-1" title={category.name}>
                {category.name.toUpperCase()}
              </div>

              <small className="text-secondary">#{category.id}</small>
            </div>
          </div>
        </div>

        {/* Products */}
        <div className="categories-grid-products">
          <div className="d-xl-none text-secondary mb-1">PRODUCTS</div>
          {category._count.products}
        </div>

        {/* Subcategories */}
        <div className="categories-grid-subcategories">
          <div className="d-xl-none text-secondary mb-1">SUBCATEGORIES</div>
          {category._count.subcategories}
        </div>

        {/* Order */}
        <div className="categories-grid-order">
          <div className="d-xl-none text-secondary mb-1">ORDER</div>
          <span className="fw-semibold">{category.sort_order + 1}</span>
        </div>

        {/* Status */}
        <div className="categories-grid-status">
          <div className="d-xl-none text-secondary mb-2">STATUS</div>

          <span
            className={`border px-2 py-2 small fw-semibold d-inline-block ${
              category.is_active ? "border-success text-success" : "border-secondary text-secondary"
            }`}
          >
            {category.is_active ? "Active" : "Hidden"}
          </span>
        </div>

        {/* Actions */}
        <div className="categories-grid-actions">
          <button
            type="button"
            className="btn btn-link text-dark p-1"
            onClick={() => onMove(index, -1)}
            disabled={processing || filtering || index === 0}
            title="Move up"
          >
            <i className="bi bi-chevron-up"></i>
          </button>

          <button
            type="button"
            className="btn btn-link text-dark p-1"
            onClick={() => onMove(index, 1)}
            disabled={processing || filtering || index === totalCategories - 1}
            title="Move down"
          >
            <i className="bi bi-chevron-down"></i>
          </button>

          <button
            type="button"
            className="btn btn-link text-dark p-1"
            onClick={() => onEdit(category.id)}
            title="Edit category"
          >
            <i className="bi bi-pencil-square"></i>
          </button>
        </div>
      </div>
    </div>
  );
}
