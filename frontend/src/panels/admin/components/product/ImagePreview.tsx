import { useEffect, useState } from "react";

interface ImagePreviewProps {
  src: string;
  alt?: string;
}

export function ImagePreview({ src, alt = "Product image" }: ImagePreviewProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        className="border-0 p-0 bg-light d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0"
        style={{
          width: "75px",
          height: "90px",
          cursor: src ? "zoom-in" : "default",
        }}
        onClick={() => src && setIsOpen(true)}
        disabled={!src}
        title="View image"
      >
        {src ? (
          <img src={src} alt={alt} className="w-100 h-100" style={{ objectFit: "cover" }} />
        ) : (
          <i className="bi bi-image text-secondary"></i>
        )}
      </button>

      {isOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.85)",
            zIndex: 9999,
          }}
          onClick={() => setIsOpen(false)}
          role="presentation"
        >
          <button
            type="button"
            className="btn btn-link text-white fw-bold rounded-circle position-absolute top-0 end-0 m-4"
            onClick={() => setIsOpen(false)}
            aria-label="Close image"
          >
            <i className="bi bi-x-lg fw-bold" style={{ fontSize: "25px" }}></i>
          </button>

          <img
            src={src}
            alt={alt}
            onClick={(event) => event.stopPropagation()}
            style={{
              maxWidth: "90vw",
              maxHeight: "90vh",
              objectFit: "contain",
            }}
          />
        </div>
      )}
    </>
  );
}
