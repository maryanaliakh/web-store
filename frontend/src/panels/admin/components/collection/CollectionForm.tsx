import { CurrencyCode } from "../../../../common/StoreConfig";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { CollectionInput, CollectionProduct } from "../../api/collection.ts";

type ImageKey = "image_1" | "image_2" | "image_3";

interface CollectionFormProps {
  initialValues?: CollectionInput;
  products: CollectionProduct[];
  collectionId?: number;
  loading?: boolean;
  isEdit?: boolean;
  onSubmit: (data: CollectionInput, imageFiles: (File | null)[]) => Promise<void>;
  onCancel: () => void;
}

interface ImageFieldProps {
  label: string;
  image: string | null;
  file: File | null;
  disabled: boolean;
  onFile: (file: File) => void;
  onRemove: () => void;
  onError: (message: string) => void;
}

const imageKeys: ImageKey[] = ["image_1", "image_2", "image_3"];

const empty: CollectionInput = {
  name: "",
  image_1: null,
  image_2: null,
  image_3: null,
  is_active: true,
};

function ImageField({ label, image, file, disabled, onFile, onRemove, onError }: ImageFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleUpload = (selected: File | null) => {
    if (!selected) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      onError("Only JPG, PNG and WEBP images are allowed");
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      onError("Image size must not exceed 5 MB");
      return;
    }

    onError("");
    onFile(selected);
  };

  return (
    <div className="mb-4">
      <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
        <h6 className="fw-semibold small mb-0">{label}</h6>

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
          <i className="bi bi-upload me-2" />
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
            <img src={preview ?? image ?? ""} alt={label} className="w-100 h-100" style={{ objectFit: "cover" }} />
          </div>

          <div className="flex-grow-1" style={{ minWidth: 0 }}>
            <div className="small text-secondary mb-2">{label}</div>

            <div className="small text-truncate">{file?.name ?? "Current image"}</div>
          </div>

          <button
            type="button"
            className="btn btn-outline-danger rounded-0 d-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 42, height: 38 }}
            onClick={onRemove}
            disabled={disabled}
            title="Remove image"
            aria-label={`Remove ${label}`}
          >
            <i className="bi bi-trash" />
          </button>
        </div>
      ) : (
        <div className="border p-4 text-center text-secondary small">No image uploaded yet</div>
      )}
    </div>
  );
}

export function CollectionForm({
  initialValues,
  products,
  collectionId,
  loading = false,
  isEdit = false,
  onSubmit,
}: CollectionFormProps) {
  const [data, setData] = useState<CollectionInput>(() => ({
    ...empty,
    ...initialValues,
  }));

  const [productQuery, setProductQuery] = useState("");
  const selectedIds = data.product_ids ?? [];
  const availableProducts = useMemo(
    () =>
      products.filter((product) => {
        const query = productQuery.trim().toLowerCase();
        return (
          (product.collection_id === null || product.collection_id === collectionId) &&
          (product.name.toLowerCase().includes(query) || String(product.id).includes(query))
        );
      }),
    [products, productQuery, collectionId]
  );
  const toggleProduct = (id: number, checked: boolean) =>
    setData((previous) => ({
      ...previous,
      product_ids: checked
        ? [...new Set([...(previous.product_ids ?? []), id])]
        : (previous.product_ids ?? []).filter((value) => value !== id),
    }));

  const [imageFiles, setImageFiles] = useState<(File | null)[]>([null, null, null]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!initialValues) return;

    setData({
      ...empty,
      ...initialValues,
    });

    setImageFiles([null, null, null]);
  }, [
    initialValues?.name,
    initialValues?.image_1,
    initialValues?.image_2,
    initialValues?.image_3,
    initialValues?.is_active,
    initialValues?.product_ids,
  ]);

  const disabled = loading || submitting;

  const updateData = <K extends keyof CollectionInput>(key: K, value: CollectionInput[K]) => {
    setData((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const handleFile = (index: number, file: File) => {
    setImageFiles((previous) => previous.map((item, currentIndex) => (currentIndex === index ? file : item)));
  };

  const removeImage = (key: ImageKey, index: number) => {
    updateData(key, null);

    setImageFiles((previous) => previous.map((item, currentIndex) => (currentIndex === index ? null : item)));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!data.name.trim()) {
      setError("Collection name is required");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      await onSubmit(
        {
          ...data,
          name: data.name.trim(),
          product_ids: selectedIds,
        },
        imageFiles
      );
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to save collection");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form id={isEdit ? "edit-collection-form" : "add-collection-form"} onSubmit={(event) => void handleSubmit(event)}>
      {/* COLLECTION STATUS */}
      <div className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">COLLECTION STATUS</h6>

        <label htmlFor="collection-status" className="text-secondary small mb-2 d-block">
          STATUS
        </label>

        <select
          id="collection-status"
          className="form-select rounded-0"
          value={data.is_active ? "active" : "hidden"}
          onChange={(event) => updateData("is_active", event.target.value === "active")}
          disabled={disabled}
        >
          <option value="active">Active</option>
          <option value="hidden">Hidden</option>
        </select>

        <div className="small text-secondary mt-3">
          {data.is_active ? "This collection is visible in your store." : "This collection is hidden from customers."}
        </div>
      </div>

      {/* GENERAL INFORMATION */}
      <div className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">GENERAL INFORMATION</h6>

        <div className="row g-4">
          <div className="col-12">
            <label htmlFor="collection-name" className="text-secondary small mb-2 d-block">
              COLLECTION NAME
            </label>

            <input
              id="collection-name"
              type="text"
              className="form-control rounded-0"
              value={data.name}
              onChange={(event) => updateData("name", event.target.value)}
              maxLength={100}
              disabled={disabled}
              required
            />
          </div>
        </div>
      </div>

      {/* COLLECTION IMAGES */}
      <div className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">COLLECTION IMAGES</h6>

        {imageKeys.map((key, index) => (
          <ImageField
            key={key}
            label={`IMAGE ${index + 1}`}
            image={data[key] ?? null}
            file={imageFiles[index] ?? null}
            disabled={disabled}
            onFile={(file) => handleFile(index, file)}
            onRemove={() => removeImage(key, index)}
            onError={(message) => setError(message || null)}
          />
        ))}

        <div className="small text-secondary mt-3">JPG, PNG or WebP. Maximum file size: 5 MB per image.</div>
      </div>

      {/* ASSIGNED PRODUCTS */}
      <section className="bg-white p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <h6 className="fw-semibold mb-0">ASSIGNED PRODUCTS</h6>

          <span className="small text-secondary">
            {selectedIds.length} {selectedIds.length === 1 ? "product" : "products"} selected
          </span>
        </div>

        <div className="mb-4">
          <label htmlFor="collection-product-search" className="text-secondary small mb-2 d-block">
            SEARCH PRODUCTS
          </label>

          <div className="input-group">
            <span className="input-group-text rounded-0 bg-white">
              <i className="bi bi-search text-secondary" />
            </span>

            <input
              id="collection-product-search"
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
                  checked={selectedIds.includes(product.id)}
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
                  }).format(Number(product.price))}{" "}
                  <CurrencyCode />
                </div>
              </label>
            ))
          )}
        </div>

        <div className="small text-secondary mt-3">Products assigned to another collection are not available.</div>
      </section>

      {error && <div className="alert alert-danger rounded-0 mb-4">{error}</div>}
    </form>
  );
}
