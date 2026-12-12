import { CurrencyCode } from "../../../../../common/StoreConfig";

import type { ProductOptions, UpdateProductInput } from "../../../store/product/types.ts";

interface ProductGeneralInfoProps {
  form: UpdateProductInput;
  options: ProductOptions | null;
  onChange: (key: keyof UpdateProductInput, value: string | number | null) => void;
  onCategoryChange: (id: number) => void;
}

export function ProductGeneralInfo({ form, options, onChange, onCategoryChange }: ProductGeneralInfoProps) {
  const filteredSubcategories = options?.subcategories.filter((item) => item.category_id === form.category_id) ?? [];

  return (
    <div className="bg-white p-4 mb-4">
      <h6 className="fw-semibold mb-4">GENERAL INFORMATION</h6>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="text-secondary small mb-2">PRODUCT NAME</div>

          <input
            className="form-control rounded-0"
            value={form.name ?? ""}
            onChange={(event) => onChange("name", event.target.value)}
            maxLength={150}
            required
          />
        </div>

        <div className="col-12 col-lg-4">
          <div className="text-secondary small mb-2">
            PRICE (<CurrencyCode />)
          </div>

          <input
            type="number"
            min="0"
            max="99999999.99"
            step="0.01"
            className="form-control rounded-0"
            value={form.price ?? ""}
            onChange={(event) => onChange("price", event.target.value)}
            required
          />
        </div>

        <div className="col-12 col-lg-8">
          <div className="text-secondary small mb-2">SUBTITLE</div>

          <input
            className="form-control rounded-0"
            value={form.subtitle ?? ""}
            onChange={(event) => onChange("subtitle", event.target.value)}
          />
        </div>

        <div className="col-12 col-lg-4">
          <div className="text-secondary small mb-2">CATEGORY</div>

          <select
            className="form-select rounded-0"
            value={form.category_id ?? ""}
            onChange={(event) => onCategoryChange(Number(event.target.value))}
            disabled={!options}
            required
          >
            <option value="" disabled>
              SELECT CATEGORY
            </option>

            {options?.categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-lg-4">
          <div className="text-secondary small mb-2">SUBCATEGORY</div>

          <select
            className="form-select rounded-0"
            value={form.subcategory_id ?? ""}
            onChange={(event) => onChange("subcategory_id", event.target.value ? Number(event.target.value) : null)}
            disabled={!options || !form.category_id}
          >
            <option value="">SELECT SUBCATEGORY</option>

            {filteredSubcategories.map((subcategory) => (
              <option key={subcategory.id} value={subcategory.id}>
                {subcategory.name}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-lg-4">
          <div className="text-secondary small mb-2">GENDER</div>

          <select
            className="form-select rounded-0"
            value={form.gender_id ?? ""}
            onChange={(event) => onChange("gender_id", event.target.value ? Number(event.target.value) : null)}
            disabled={!options}
          >
            <option value="">SELECT GENDER</option>

            {options?.genders.map((gender) => (
              <option key={gender.id} value={gender.id}>
                {gender.name}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-lg-6">
          <div className="text-secondary small mb-2">COLLECTION</div>

          <select
            className="form-select rounded-0"
            value={form.collection_id ?? ""}
            onChange={(event) => onChange("collection_id", event.target.value ? Number(event.target.value) : null)}
            disabled={!options}
          >
            <option value="">SELECT COLLECTION</option>

            {options?.collections.map((collection) => (
              <option key={collection.id} value={collection.id}>
                {collection.name}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-lg-6">
          <div className="text-secondary small mb-2">DISCOUNT</div>

          <select
            className="form-select rounded-0"
            value={form.discount_id ?? ""}
            onChange={(event) => onChange("discount_id", event.target.value ? Number(event.target.value) : null)}
            disabled={!options}
          >
            <option value="">NO DISCOUNT</option>

            {options?.discounts.map((discount) => (
              <option key={discount.id} value={discount.id}>
                {discount.name} (-{discount.percentage}%)
              </option>
            ))}
          </select>
        </div>

        <div className="col-12">
          <div className="text-secondary small mb-2">DESCRIPTION</div>

          <textarea
            className="form-control rounded-0"
            rows={5}
            value={form.description ?? ""}
            onChange={(event) => onChange("description", event.target.value)}
          />
        </div>

        <div className="col-12 col-lg-4">
          <div className="text-secondary small mb-2">MATERIAL</div>

          <input
            className="form-control rounded-0"
            value={form.material ?? ""}
            onChange={(event) => onChange("material", event.target.value)}
          />
        </div>

        <div className="col-12 col-lg-4">
          <div className="text-secondary small mb-2">CARE</div>

          <input
            className="form-control rounded-0"
            value={form.care ?? ""}
            onChange={(event) => onChange("care", event.target.value)}
          />
        </div>

        <div className="col-12 col-lg-4">
          <div className="text-secondary small mb-2">ORIGIN</div>

          <input
            className="form-control rounded-0"
            value={form.origin ?? ""}
            onChange={(event) => onChange("origin", event.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
