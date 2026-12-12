import { inventorySavingSelector } from "../../selectors/inventory";
import type { Variant } from "../../api/inventory";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "../../store";
import { updateStockThunk } from "../../thunks/inventory";
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorText, humanize, EditorHeader } from "../shared/AdminUI";

export function StockForm({ variant }: { variant: Variant }) {
  const dispatch = useDispatch<AppDispatch>();
  const busy = useSelector(inventorySavingSelector);
  const navigate = useNavigate();
  const [stock, setStock] = useState(variant.stock),
    [reason, setReason] = useState(""),
    [error, setError] = useState("");
  async function save(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await dispatch(updateStockThunk(variant.id, { stock, expected: variant.stock, reason }));
      navigate("/admin/inventory");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <>
      <EditorHeader
        title="MANAGE STOCK"
        description={variant.products.name}
        back="/admin/inventory"
        form="stock-form"
        busy={busy}
        saveLabel="SAVE STOCK"
      />
      <ErrorText message={error} />
      <section className="bg-white p-4 mb-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
          <h6 className="fw-semibold mb-0">PRODUCT VARIANT</h6>
          <Link
            className="btn btn-outline-dark rounded-0 btn-sm px-3 py-2"
            to={`/admin/inventory/${variant.id}/history`}
          >
            STOCK HISTORY
          </Link>
        </div>
        <div className="row g-3 small">
          <div className="col-md-4">
            <span className="text-secondary d-block mb-2">PRODUCT</span>
            {variant.products.name}
          </div>
          <div className="col-md-4">
            <span className="text-secondary d-block mb-2">SIZE / COLOR</span>
            {variant.size.toUpperCase()} / {humanize(variant.color)}
          </div>
          <div className="col-md-4">
            <span className="text-secondary d-block mb-2">CURRENT STOCK</span>
            {variant.stock}
          </div>
        </div>
      </section>
      <form id="stock-form" onSubmit={save} className="bg-white p-4">
        <h6 className="fw-semibold mb-4">STOCK ADJUSTMENT</h6>
        <label className="d-block mb-4">
          <span className="text-secondary small mb-2 d-block">STOCK QUANTITY</span>
          <input
            type="number"
            min="0"
            max="1000000"
            required
            className="form-control rounded-0"
            value={stock}
            onChange={(e) => setStock(Number(e.target.value))}
          />
        </label>
        <label className="d-block">
          <span className="text-secondary small mb-2 d-block">REASON</span>
          <textarea
            required
            maxLength={500}
            rows={3}
            className="form-control rounded-0"
            placeholder="Reason for adjustment"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
      </form>
    </>
  );
}
