import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { connect } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import type { UpdateProductInput } from "../../store/product/types.ts";
import * as thunk from "../../thunks/product.ts";
import * as selector from "../../selectors/product.ts";
import { ProductGeneralInfo } from "../../components/product/sections/ProductGeneralInfo.tsx";
import { ProductVariants } from "../../components/product/sections/ProductVariants.tsx";
import { ProductImages } from "../../components/product/sections/ProductImages.tsx";
import { createProductForm, moveArrayItem, removeArrayItem, updateArrayItem } from "../../common/helpers/product.ts";
import { ProductStatus } from "../../components/product/sections/ProductStatus.tsx";

const mapStateToProps = (state: RootState) => ({
  product: selector.selectedProductSelector(state),
  loading: selector.productDetailsLoadingSelector(state),
  error: selector.productDetailsErrorSelector(state),
  saving: selector.productSavingSelector(state),
  options: selector.productOptionsSelector(state),
  optionsLoading: selector.productOptionsLoadingSelector(state),
  optionsError: selector.productOptionsErrorSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetch: (id: number) => dispatch(thunk.getProductThunk(id)),
  onSave: (id: number, data: UpdateProductInput) => dispatch(thunk.updateProductThunk(id, data)),
  onFetchOptions: () => dispatch(thunk.getProductOptionsThunk()),
  onDeleteImage: (productId: number, imageId: number) => dispatch(thunk.deleteProductImageThunk(productId, imageId)),
  onDeleteVariant: (productId: number, variantId: number) =>
    dispatch(thunk.deleteProductVariantThunk(productId, variantId)),
});

type EditProductProps = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

function EditProduct({
  product,
  loading,
  error,
  saving,
  options,
  optionsLoading,
  optionsError,
  onFetch,
  onSave,
  onFetchOptions,
  onDeleteImage,
  onDeleteVariant,
}: EditProductProps) {
  const { id } = useParams();
  const productId = Number(id);
  const navigate = useNavigate();

  const [form, setForm] = useState<UpdateProductInput>({});
  const [success, setSuccess] = useState(false);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const initializedProductId = useRef<number | null>(null);

  useEffect(() => {
    if (!options && !optionsLoading && !optionsError) {
      onFetchOptions().catch(() => {});
    }
  }, [options, optionsLoading, optionsError, onFetchOptions]);

  useEffect(() => {
    if (!Number.isSafeInteger(productId) || productId <= 0) return;
    onFetch(productId).catch(() => {});
  }, [productId, onFetch]);

  useEffect(() => {
    if (!product || product.id !== productId) return;
    if (initializedProductId.current === productId) return;

    initializedProductId.current = productId;
    setForm(createProductForm(product));
  }, [product, productId]);

  const updateField = (key: keyof UpdateProductInput, value: string | number | null) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setSuccess(false);
  };

  const changeCategory = (categoryId: number) => {
    setForm((previous) => ({
      ...previous,
      category_id: categoryId,
      subcategory_id: null,
    }));
    setSuccess(false);
  };

  const handleImageUploaded = (url: string) => {
    setForm((previous) => ({
      ...previous,
      images: [
        ...(previous.images ?? []),
        {
          image_url: url,
          color: null,
        },
      ],
    }));
    setSuccess(false);
  };

  const updateImage = (index: number, key: "image_url" | "color", value: string) => {
    setForm((previous) => ({
      ...previous,
      images: updateArrayItem(previous.images, index, (image) => ({
        ...image,
        [key]: value,
      })),
    }));
    setSuccess(false);
  };

  const updateVariant = (index: number, key: "size" | "color" | "stock", value: string | number) => {
    setForm((previous) => ({
      ...previous,
      variants: updateArrayItem(previous.variants, index, (variant) => ({
        ...variant,
        [key]: value,
      })),
    }));
    setSuccess(false);
  };

  const addVariant = () => {
    setForm((previous) => ({
      ...previous,
      variants: [...(previous.variants ?? []), { size: "", color: "", stock: 0 }],
    }));
    setSuccess(false);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!product || saving || deletingKey !== null) return;

    setSuccess(false);

    const payload: UpdateProductInput = {
      ...form,
      images: form.images?.map((image, index) => ({
        ...image,
        sort_order: index,
      })),
    };

    try {
      await onSave(productId, payload);
      navigate("/admin/products");
    } catch {
      // Error is stored in Redux.
    }
  };

  const moveImage = (from: number, to: number) => {
    setForm((previous) => ({
      ...previous,
      images: moveArrayItem(previous.images ?? [], from, to),
    }));

    setSuccess(false);
  };

  const removeImage = async (index: number) => {
    if (deletingKey !== null) return;

    const image = form.images?.[index];
    if (!image) return;

    if (image.id == null) {
      setForm((previous) => ({
        ...previous,
        images: removeArrayItem(previous.images, index),
      }));
      setSuccess(false);
      return;
    }

    if (!window.confirm("Delete this product image?")) return;

    setDeletingKey(`image-${image.id}`);
    setDeleteError(null);

    try {
      await onDeleteImage(productId, image.id);

      setForm((previous) => ({
        ...previous,
        images: previous.images?.filter((item) => item.id !== image.id),
      }));

      setSuccess(false);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Failed to delete image");
    } finally {
      setDeletingKey(null);
    }
  };

  const removeVariant = async (index: number) => {
    if (deletingKey !== null) return;

    const variant = form.variants?.[index];
    if (!variant) return;

    if (variant.id == null) {
      setForm((previous) => ({
        ...previous,
        variants: removeArrayItem(previous.variants, index),
      }));
      setSuccess(false);
      return;
    }

    if (!window.confirm("Delete this product variant?")) return;

    setDeletingKey(`variant-${variant.id}`);
    setDeleteError(null);

    try {
      await onDeleteVariant(productId, variant.id);

      setForm((previous) => ({
        ...previous,
        variants: previous.variants?.filter((item) => item.id !== variant.id),
      }));

      setSuccess(false);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Failed to delete variant");
    } finally {
      setDeletingKey(null);
    }
  };

  if (!Number.isSafeInteger(productId) || productId <= 0) {
    return <div className="alert alert-danger rounded-0">Invalid product ID</div>;
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-secondary"></div>
      </div>
    );
  }

  if (!product || product.id !== productId) {
    return <div className="alert alert-danger rounded-0">{error ?? "Product not found"}</div>;
  }

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mt-3 mb-1">EDIT PRODUCT</h5>

          <span className="small text-secondary">Product #{product.id}</span>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-dark rounded-0 px-4 py-2"
            onClick={() => navigate("/admin/products")}
          >
            <span className="small">CANCEL</span>
          </button>

          <button
            type="submit"
            form="edit-product-form"
            className="btn btn-dark rounded-0 btn-sm px-4 py-2 d-inline-flex align-items-center justify-content-center gap-2"
            disabled={saving || optionsLoading || !options || deletingKey !== null}
          >
            {saving ? <span className="spinner-border spinner-border-sm"></span> : <i className="bi bi-check-lg"></i>}

            {saving ? "SAVING..." : "SAVE CHANGES"}
          </button>
        </div>
      </div>

      {deleteError && <div className="alert alert-danger rounded-0 mb-4">{deleteError}</div>}

      {optionsLoading && (
        <div className="d-flex align-items-center gap-2 mb-3 small text-secondary">
          <span className="spinner-border spinner-border-sm"></span>
          Loading product options...
        </div>
      )}

      {optionsError && (
        <div className="alert alert-danger rounded-0 mb-4 d-flex align-items-center justify-content-between">
          <span>{optionsError}</span>

          <button
            type="button"
            className="btn btn-outline-danger btn-sm rounded-0"
            onClick={() => onFetchOptions().catch(() => {})}
            disabled={optionsLoading}
          >
            RETRY
          </button>
        </div>
      )}

      {error && <div className="alert alert-danger rounded-0 mb-4">{error}</div>}

      {success && <div className="alert alert-success rounded-0 mb-4">Product updated successfully</div>}

      <form id="edit-product-form" onSubmit={handleSave}>
        <ProductStatus status={form.status ?? "draft"} onChange={(status) => updateField("status", status)} />

        <ProductGeneralInfo form={form} options={options} onChange={updateField} onCategoryChange={changeCategory} />

        <ProductVariants
          variants={form.variants ?? []}
          deletingKey={deletingKey}
          onChange={updateVariant}
          onAdd={addVariant}
          onDelete={removeVariant}
        />

        <ProductImages
          images={form.images ?? []}
          deletingKey={deletingKey}
          onChange={updateImage}
          onDelete={removeImage}
          onUploaded={handleImageUploaded}
          onMove={moveImage}
        />
      </form>
    </div>
  );
}

export const EditProductContainer = connect(mapStateToProps, mapDispatchToProps)(EditProduct);
