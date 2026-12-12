import type { Subcategory } from "../../api/subcategory.ts";
import type { Category } from "../../api/category.ts";

interface SubcategoryRowProps {
  subcategory: Subcategory;
  categories: Category[];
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

export function SubcategoryRow({
  subcategory,
  categories,
  index,
  total,
  selectMode,
  selected,
  processing,
  filtering,
  onToggle,
  onMove,
  onEdit,
}: SubcategoryRowProps) {
  const categoryName =
    categories.find((category) => category.id === subcategory.category_id)?.name ??
    subcategory.categories?.name ??
    `#${subcategory.category_id}`;

  return (
    <div className="bg-white rounded-0 px-4 py-3 mb-3 small" style={{ boxShadow: "0 4px 18px rgba(0,0,0,0.025)" }}>
      <div className="subcategories-grid">
        <div className="subcategories-grid-subcategory">
          <div className="d-flex align-items-center gap-3">
            {selectMode && (
              <input
                type="checkbox"
                className="form-check-input rounded-0 m-0 flex-shrink-0"
                checked={selected}
                disabled={processing}
                onChange={() => onToggle(subcategory.id)}
                aria-label={`Select ${subcategory.name}`}
              />
            )}

            <div className="subcategories-grid-name">
              <div className="fw-semibold text-truncate mb-1" title={subcategory.name}>
                {subcategory.name.toUpperCase()}
              </div>
              <small className="text-secondary">#{subcategory.id}</small>
            </div>
          </div>
        </div>

        <div>
          <div className="d-xl-none text-secondary mb-1">CATEGORY</div>
          {categoryName}
        </div>

        <div>
          <div className="d-xl-none text-secondary mb-1">PRODUCTS</div>
          {subcategory._count.products}
        </div>

        <div>
          <div className="d-xl-none text-secondary mb-1">ORDER</div>
          <span className="fw-semibold">{subcategory.sort_order + 1}</span>
        </div>

        <div>
          <div className="d-xl-none text-secondary mb-1">STATUS</div>
          <span
            className={`border px-2 py-2 small fw-semibold d-inline-block ${
              subcategory.is_active ? "border-success text-success" : "border-secondary text-secondary"
            }`}
          >
            {subcategory.is_active ? "Active" : "Hidden"}
          </span>
        </div>

        <div className="subcategories-grid-actions">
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
            onClick={() => onEdit(subcategory.id)}
            title="Edit subcategory"
          >
            <i className="bi bi-pencil-square" />
          </button>
        </div>
      </div>
    </div>
  );
}
