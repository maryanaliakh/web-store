import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { CreateCategoryInput } from "../../api/category.ts";

interface CategoryFormProps {
  initialValues?: CreateCategoryInput;
  loading?: boolean;
  isEdit?: boolean;
  onSubmit: (data: CreateCategoryInput, imageFile: File | null) => Promise<void>;
  onCancel: () => void;
}

export function CategoryForm({ initialValues, loading = false, isEdit = false, onSubmit }: CategoryFormProps) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [image, setImage] = useState(initialValues?.image ?? null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(initialValues?.is_active ?? true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!imageFile) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(imageFile);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const handleUpload = (file: File | null) => {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB");
      return;
    }

    setImageFile(file);
    setError(null);
  };

  const removeImage = () => {
    setImage(null);
    setImageFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      setError("Category name is required");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      await onSubmit(
        {
          name: name.trim(),
          image,
          is_active: isActive,
        },
        imageFile
      );
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to save category");
    } finally {
      setSubmitting(false);
    }
  };

  const disabled = loading || submitting;

  return (
    <form id={isEdit ? "edit-category-form" : "add-category-form"} onSubmit={handleSubmit}>
      {/* CATEGORY STATUS */}
      <div className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">CATEGORY STATUS</h6>

        <label htmlFor="category-status" className="text-secondary small mb-2 d-block">
          STATUS
        </label>

        <select
          id="category-status"
          className="form-select rounded-0"
          value={isActive ? "active" : "hidden"}
          onChange={(event) => setIsActive(event.target.value === "active")}
          disabled={disabled}
        >
          <option value="active">Active</option>
          <option value="hidden">Hidden</option>
        </select>

        <div className="small text-secondary mt-3">
          {isActive ? "This category is visible in your store." : "This category is hidden from customers."}
        </div>
      </div>

      {/* GENERAL INFORMATION */}
      <div className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">GENERAL INFORMATION</h6>

        <div className="row g-4">
          <div className="col-12">
            <label htmlFor="category-name" className="text-secondary small mb-2 d-block">
              CATEGORY NAME
            </label>

            <input
              id="category-name"
              className="form-control rounded-0"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={100}
              disabled={disabled}
              required
            />
          </div>
        </div>
      </div>

      {/* CATEGORY IMAGE */}
      <div className="bg-white p-4 mb-4">
        <div className="d-flex justify-content-between align-items-center gap-3 mb-4">
          <h6 className="fw-semibold mb-0">CATEGORY IMAGE</h6>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="d-none"
            disabled={disabled}
            onChange={(event) => {
              handleUpload(event.target.files?.[0] ?? null);
              event.target.value = "";
            }}
          />

          <button
            type="button"
            className="btn btn-dark rounded-0 btn-sm px-3 py-2"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
          >
            <i className="bi bi-upload me-2"></i>
            UPLOAD
          </button>
        </div>

        {image || preview ? (
          <div className="border p-3 d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0"
              style={{
                width: 75,
                height: 90,
                backgroundColor: "#F1F3F5",
              }}
            >
              <img
                src={preview ?? image ?? ""}
                alt="Category image"
                className="w-100 h-100"
                style={{ objectFit: "cover" }}
              />
            </div>

            <div className="flex-grow-1" style={{ minWidth: 0 }}>
              <div className="small text-secondary mb-2">CATEGORY IMAGE</div>

              <div className="small text-truncate">{imageFile?.name ?? "Current image"}</div>
            </div>

            <button
              type="button"
              className="btn btn-outline-danger rounded-0 d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 42, height: 38 }}
              onClick={removeImage}
              disabled={disabled}
              title="Remove image"
            >
              <i className="bi bi-trash"></i>
            </button>
          </div>
        ) : (
          <div className="border p-4 text-center text-secondary small">No image uploaded yet</div>
        )}

        <div className="small text-secondary mt-3">JPG, PNG or WebP. Maximum file size: 5 MB.</div>
      </div>

      {error && <div className="alert alert-danger rounded-0 mb-4">{error}</div>}
    </form>
  );
}
