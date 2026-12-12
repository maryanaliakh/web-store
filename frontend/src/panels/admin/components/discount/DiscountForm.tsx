import { CurrencyCode } from "../../../../common/StoreConfig";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import type { DiscountInput, DiscountProduct } from "../../api/discount";

export interface DiscountFormValues {
  name: string;
  percentage: string;
  start_date: string;
  end_date: string;
  product_ids: number[];
}

export const emptyDiscountFormValues: DiscountFormValues = {
  name: "",
  percentage: "10",
  start_date: "",
  end_date: "",
  product_ids: [],
};

export function toLocalDateTime(value: string) {
  if (!value) return "";

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) return "";

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

  return localDate.toISOString().slice(0, 16);
}

interface DiscountFormProps {
  initialValues: DiscountFormValues;
  products: DiscountProduct[];
  discountId?: number;
  loading: boolean;
  isEdit?: boolean;
  onSubmit: (data: DiscountInput) => Promise<void>;
}

export function DiscountForm({
  initialValues,
  products,
  discountId,
  loading,
  isEdit = false,
  onSubmit,
}: DiscountFormProps) {
  const [values, setValues] = useState<DiscountFormValues>(initialValues);
  const [productQuery, setProductQuery] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setValues(initialValues);
    setFormError(null);
  }, [initialValues]);

  const disabled = loading || submitting;
  const formId = isEdit ? "edit-discount-form" : "add-discount-form";

  const availableProducts = useMemo(() => {
    return products.filter((product) => {
      const query = productQuery.trim().toLowerCase();

      const matches = product.name.toLowerCase().includes(query) || String(product.id).includes(query);

      const selectable =
        product.discount_id === null || product.discount_id === discountId || values.product_ids.includes(product.id);

      return matches && selectable;
    });
  }, [products, productQuery, discountId, values.product_ids]);

  const updateData = <K extends keyof DiscountFormValues>(key: K, value: DiscountFormValues[K]) => {
    setValues((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const toggleProduct = (id: number, checked: boolean) => {
    setValues((previous) => ({
      ...previous,
      product_ids: checked
        ? [...new Set([...previous.product_ids, id])]
        : previous.product_ids.filter((value) => value !== id),
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (disabled) return;

    setFormError(null);

    const percentage = Number(values.percentage);
    const start = new Date(values.start_date);
    const end = new Date(values.end_date);

    if (!values.name.trim() || values.name.trim().length > 100) {
      setFormError("Discount name must contain 1–100 characters.");
      return;
    }

    if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) {
      setFormError("Discount percentage must be between 0 and 100.");
      return;
    }

    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || start >= end) {
      setFormError("End date must be after start date.");
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit({
        name: values.name.trim(),
        percentage,
        start_date: start.toISOString(),
        end_date: end.toISOString(),
        product_ids: values.product_ids,
      });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Failed to save discount.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form id={formId} onSubmit={(event) => void handleSubmit(event)}>
      {/* GENERAL INFORMATION */}
      <section className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">GENERAL INFORMATION</h6>

        <div className="row g-4">
          <div className="col-12">
            <label htmlFor="discount-name" className="text-secondary small mb-2 d-block">
              DISCOUNT NAME
            </label>

            <input
              id="discount-name"
              type="text"
              className="form-control rounded-0"
              value={values.name}
              maxLength={100}
              required
              disabled={disabled}
              onChange={(event) => updateData("name", event.target.value)}
            />
          </div>

          <div className="col-12">
            <label htmlFor="discount-percentage" className="text-secondary small mb-2 d-block">
              DISCOUNT PERCENTAGE (%)
            </label>

            <input
              id="discount-percentage"
              type="number"
              className="form-control rounded-0"
              min="0.01"
              max="100"
              step="0.01"
              value={values.percentage}
              required
              disabled={disabled}
              onChange={(event) => updateData("percentage", event.target.value)}
            />
          </div>
        </div>
      </section>

      {/* DISCOUNT SCHEDULE */}
      <section className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">DISCOUNT SCHEDULE</h6>

        <div className="row g-4">
          <div className="col-12 col-md-6">
            <label htmlFor="discount-start" className="text-secondary small mb-2 d-block">
              START DATE
            </label>

            <input
              id="discount-start"
              type="datetime-local"
              className="form-control rounded-0"
              value={values.start_date}
              required
              disabled={disabled}
              onChange={(event) => updateData("start_date", event.target.value)}
            />
          </div>

          <div className="col-12 col-md-6">
            <label htmlFor="discount-end" className="text-secondary small mb-2 d-block">
              END DATE
            </label>

            <input
              id="discount-end"
              type="datetime-local"
              className="form-control rounded-0"
              value={values.end_date}
              required
              disabled={disabled}
              onChange={(event) => updateData("end_date", event.target.value)}
            />
          </div>
        </div>
      </section>

      {/* ASSIGNED PRODUCTS */}
      <section className="bg-white p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <h6 className="fw-semibold mb-0">ASSIGNED PRODUCTS</h6>

          <span className="small text-secondary">
            {values.product_ids.length} {values.product_ids.length === 1 ? "product" : "products"} selected
          </span>
        </div>

        <div className="mb-4">
          <label htmlFor="discount-product-search" className="text-secondary small mb-2 d-block">
            SEARCH PRODUCTS
          </label>

          <div className="input-group">
            <span className="input-group-text rounded-0 bg-white">
              <i className="bi bi-search text-secondary" />
            </span>

            <input
              id="discount-product-search"
              type="search"
              className="form-control rounded-0 shadow-none"
              placeholder="SEARCH NAME OR ID"
              value={productQuery}
              onChange={(event) => setProductQuery(event.target.value)}
            />
          </div>
        </div>

        <div className="border">
          {availableProducts.length === 0 ? (
            <div className="p-4 text-center small text-secondary">No available products found.</div>
          ) : (
            availableProducts.map((product) => (
              <label key={product.id} className="d-flex align-items-center gap-3 border-bottom p-3">
                <input
                  type="checkbox"
                  className="form-check-input m-0 rounded-0 flex-shrink-0"
                  checked={values.product_ids.includes(product.id)}
                  disabled={disabled}
                  onChange={(event) => toggleProduct(product.id, event.target.checked)}
                />

                <div
                  className="d-flex align-items-center justify-content-center bg-light flex-shrink-0"
                  style={{ width: 64, height: 70 }}
                >
                  <i className="bi bi-box-seam fs-4 text-secondary" />
                </div>

                <div className="flex-grow-1" style={{ minWidth: 0 }}>
                  <div className="fw-semibold small text-uppercase text-truncate" title={product.name}>
                    {product.name}
                  </div>

                  <small className="text-secondary">#{product.id}</small>
                </div>

                <div className="small fw-semibold text-nowrap">
                  {new Intl.NumberFormat("pl-PL", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }).format(product.price)}{" "}
                  <CurrencyCode />
                </div>
              </label>
            ))
          )}
        </div>

        <div className="small text-secondary mt-3">Products assigned to another discount are not available.</div>
      </section>

      {formError && <div className="alert alert-danger rounded-0 mb-4">{formError}</div>}
    </form>
  );
}
