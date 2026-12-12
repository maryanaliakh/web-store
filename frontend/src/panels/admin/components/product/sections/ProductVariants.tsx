import type { UpdateProductInput } from "../../../store/product/types.ts";

type ProductVariant = NonNullable<UpdateProductInput["variants"]>[number];

interface ProductVariantsProps {
  variants: ProductVariant[];
  deletingKey: string | null;
  onChange: (index: number, key: "size" | "color" | "stock", value: string | number) => void;
  onAdd: () => void;
  onDelete: (index: number) => void;
}

export function ProductVariants({ variants, deletingKey, onChange, onAdd, onDelete }: ProductVariantsProps) {
  return (
    <div className="bg-white p-4 mb-4 pb-1">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h6 className="fw-semibold mb-0">PRODUCT VARIANTS</h6>

        <button type="button" className="btn btn-dark rounded-0 btn-sm px-3 py-2" onClick={onAdd}>
          <i className="bi bi-plus-lg me-2"></i>
          ADD
        </button>
      </div>

      {variants.length > 0 && (
        <div className="row g-3 text-secondary small mb-2 d-none d-md-flex">
          <div className="col-md-4">COLOR</div>
          <div className="col-md-3">SIZE</div>
          <div className="col-md-3">STOCK</div>
          <div className="col-md-2"></div>
        </div>
      )}

      {variants.map((variant, index) => (
        <div className="row g-3 align-items-end mb-3" key={variant.id ?? `new-${index}`}>
          <div className="col-12 col-md-4">
            <label className="text-secondary small mb-2 d-md-none">COLOR</label>

            <input
              className="form-control rounded-0"
              placeholder="Color"
              value={variant.color}
              onChange={(event) => onChange(index, "color", event.target.value)}
              maxLength={50}
              required
            />
          </div>

          <div className="col-12 col-md-3">
            <label className="text-secondary small mb-2 d-md-none">SIZE</label>

            <input
              className="form-control rounded-0"
              placeholder="Size"
              value={variant.size}
              onChange={(event) => onChange(index, "size", event.target.value)}
              maxLength={20}
              required
            />
          </div>

          <div className="col-12 col-md-3">
            <label className="text-secondary small mb-2 d-md-none">STOCK</label>

            <input
              type="number"
              min={0}
              step={1}
              className="form-control rounded-0"
              placeholder="Stock"
              value={variant.stock}
              onChange={(event) => onChange(index, "stock", Number(event.target.value))}
              required
            />
          </div>

          <div className="col-12 col-md-2">
            <button
              type="button"
              className="btn btn-outline-danger rounded-0 w-100 d-flex align-items-center justify-content-center"
              style={{ height: "38px" }}
              onClick={() => onDelete(index)}
              disabled={deletingKey !== null}
              title="Delete variant"
            >
              {deletingKey === `variant-${variant.id}` ? (
                <span className="spinner-border spinner-border-sm"></span>
              ) : (
                <i className="bi bi-trash"></i>
              )}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
