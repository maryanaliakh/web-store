import { ProductStatus } from "../../../store/product/types.ts";
interface ProductStatusProps {
  status: ProductStatus;
  onChange: (status: ProductStatus) => void;
}

export function ProductStatus({ status, onChange }: ProductStatusProps) {
  return (
    <div className="bg-white p-4 mb-4">
      <h6 className="fw-semibold mb-4">PRODUCT STATUS</h6>

      <label className="text-secondary small mb-2 d-block">STATUS</label>

      <select
        className="form-select rounded-0"
        value={status}
        onChange={(event) => onChange(event.target.value as ProductStatus)}
      >
        <option value="draft">Draft</option>
        <option value="published">Published</option>
        <option value="archived">Archived</option>
      </select>

      <div className="small text-secondary mt-3">
        {status === "draft" && "This product is not visible to customers."}
        {status === "published" && "This product is visible in your store."}
        {status === "archived" && "This product is archived and hidden from customers."}
      </div>
    </div>
  );
}
