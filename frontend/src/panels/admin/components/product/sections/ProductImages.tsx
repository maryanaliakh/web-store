import { useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import type { UpdateProductInput } from "../../../store/product/types.ts";
import { uploadProductImage } from "../../../api/product.ts";
import { ImagePreview } from "../ImagePreview.tsx";

type ProductImage = NonNullable<UpdateProductInput["images"]>[number];

interface ProductImagesProps {
  images: ProductImage[];
  deletingKey: string | null;
  onChange: (index: number, key: "image_url" | "color", value: string) => void;
  onDelete: (index: number) => void;
  onUploaded: (url: string) => void;
  onMove: (from: number, to: number) => void;
}

export function ProductImages({ images, deletingKey, onChange, onDelete, onUploaded, onMove }: ProductImagesProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragIndex = useRef<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || uploading) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setUploadError("Only JPG, PNG and WEBP images are allowed");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image size must not exceed 5 MB");
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      const url = await uploadProductImage(file);
      onUploaded(url);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleDragStart = (event: DragEvent<HTMLButtonElement>, index: number) => {
    dragIndex.current = index;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>, index: number) => {
    event.preventDefault();

    const from = dragIndex.current;

    if (from !== null && from !== index) {
      onMove(from, index);
    }

    dragIndex.current = null;
    setDragOverIndex(null);
  };

  return (
    <div className="bg-white p-4 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h6 className="fw-semibold mb-0">PRODUCT IMAGES</h6>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="d-none"
          onChange={handleUpload}
          disabled={uploading}
        />

        <button
          type="button"
          className="btn btn-dark rounded-0 btn-sm px-3 py-2"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? (
            <span className="spinner-border spinner-border-sm me-2"></span>
          ) : (
            <i className="bi bi-upload me-2"></i>
          )}
          {uploading ? "UPLOADING..." : "UPLOAD"}
        </button>
      </div>

      {uploadError && <div className="alert alert-danger rounded-0 mb-3">{uploadError}</div>}

      {images.length === 0 && <div className="border p-4 text-center text-secondary small">No images uploaded yet</div>}

      {images.map((image, index) => (
        <div
          key={image.id ?? `new-${index}`}
          className={`border p-3 mb-3 ${dragOverIndex === index ? "border-dark border-2" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            event.dataTransfer.dropEffect = "move";
            setDragOverIndex(index);
          }}
          onDragLeave={() => setDragOverIndex(null)}
          onDrop={(event) => handleDrop(event, index)}
        >
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn btn-link text-secondary p-0 flex-shrink-0"
              draggable
              onDragStart={(event) => handleDragStart(event, index)}
              onDragEnd={() => {
                dragIndex.current = null;
                setDragOverIndex(null);
              }}
              title="Drag to reorder"
              aria-label={`Drag image ${index + 1}`}
              style={{ cursor: "grab" }}
            >
              <i className="bi bi-grip-vertical fs-5"></i>
            </button>

            <div className="flex-shrink-0">
              <ImagePreview src={image.image_url} alt={`Product image ${index + 1}`} />
            </div>

            <div className="flex-grow-1" style={{ minWidth: 0 }}>
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="text-secondary small">COLOR</span>

                {index === 0 && <span className="badge bg-dark rounded-0">MAIN</span>}
              </div>

              <input
                className="form-control rounded-0"
                placeholder="Enter color"
                value={image.color ?? ""}
                onChange={(event) => onChange(index, "color", event.target.value)}
                maxLength={50}
              />
            </div>

            <div className="d-flex flex-column gap-1 flex-shrink-0">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm rounded-0"
                onClick={() => onMove(index, index - 1)}
                disabled={index === 0 || uploading || deletingKey !== null}
                title="Move up"
              >
                <i className="bi bi-chevron-up"></i>
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary btn-sm rounded-0"
                onClick={() => onMove(index, index + 1)}
                disabled={index === images.length - 1 || uploading || deletingKey !== null}
                title="Move down"
              >
                <i className="bi bi-chevron-down"></i>
              </button>
            </div>

            <button
              type="button"
              className="btn btn-outline-danger rounded-0 d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: "42px", height: "38px" }}
              onClick={() => onDelete(index)}
              disabled={deletingKey !== null || uploading}
              title="Delete image"
            >
              {image.id != null && deletingKey === `image-${image.id}` ? (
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
