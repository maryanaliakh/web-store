import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Category } from "../../api/category.ts";
import type { CreateSubcategoryInput } from "../../api/subcategory.ts";

interface SubcategoryFormProps {
  categories: Category[];
  initialValues?: CreateSubcategoryInput;
  isEdit?: boolean;
  loading?: boolean;
  error?: string | null;
  onSubmit: (data: CreateSubcategoryInput) => Promise<void>;
  onCancel: () => void;
}

export function SubcategoryForm({
  categories,
  initialValues,
  isEdit = false,
  loading = false,
  error,
  onSubmit,
}: SubcategoryFormProps) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [categoryId, setCategoryId] = useState(initialValues?.category_id ?? categories[0]?.id ?? 0);
  const [isActive, setIsActive] = useState(initialValues?.is_active ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialValues && !categoryId && categories.length) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId, initialValues]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError(null);

    if (!name.trim() || !categoryId) {
      setLocalError("Enter a name and select a category.");
      return;
    }

    if (submitting) return;
    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        category_id: categoryId,
        is_active: isActive,
      });
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : "Unable to save subcategory");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form id={isEdit ? "edit-subcategory-form" : "add-subcategory-form"} onSubmit={(event) => void handleSubmit(event)}>
      <div className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">STATUS</h6>

        <label className="form-label small text-secondary">VISIBILITY</label>

        <select
          className="form-select rounded-0"
          value={isActive ? "active" : "hidden"}
          onChange={(event) => setIsActive(event.target.value === "active")}
          disabled={loading}
        >
          <option value="active">Active</option>
          <option value="hidden">Hidden</option>
        </select>
      </div>

      <div className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">GENERAL INFORMATION</h6>

        <div className="row g-3">
          <div className="col-12">
            <label className="form-label small text-secondary">SUBCATEGORY NAME</label>
            <input
              className="form-control rounded-0"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={100}
              required
              disabled={loading}
            />
          </div>

          <div className="col-12">
            <label className="form-label small text-secondary">PARENT CATEGORY</label>

            <select
              className="form-select rounded-0"
              value={categoryId || ""}
              onChange={(event) => setCategoryId(Number(event.target.value))}
              disabled={loading}
              required
            >
              <option value="" disabled>
                SELECT CATEGORY
              </option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {(localError || error) && <div className="alert alert-danger rounded-0">{localError || error}</div>}
    </form>
  );
}
