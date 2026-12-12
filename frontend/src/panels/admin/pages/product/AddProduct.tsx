import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { FormEvent } from "react";
import { connect } from "react-redux";
import type { AppDispatch, RootState } from "../../store";
import type { UpdateProductInput } from "../../store/product/types.ts";
import { createProductThunk, getProductOptionsThunk, getProductThunk } from "../../thunks/product.ts";
import * as selector from "../../selectors/product.ts";
import { ProductGeneralInfo } from "../../components/product/sections/ProductGeneralInfo.tsx";
import { ProductVariants } from "../../components/product/sections/ProductVariants.tsx";
import { ProductImages } from "../../components/product/sections/ProductImages.tsx";
import { createProductForm, moveArrayItem, removeArrayItem, updateArrayItem } from "../../common/helpers/product.ts";
import { ProductStatus } from "../../components/product/sections/ProductStatus.tsx";

const mapStateToProps = (state: RootState) => ({
  options: selector.productOptionsSelector(state),
  optionsLoading: selector.productOptionsLoadingSelector(state),
  optionsError: selector.productOptionsErrorSelector(state),
  saving: selector.productSavingSelector(state),
  error: selector.productDetailsErrorSelector(state),
  duplicateSource: selector.selectedProductSelector(state),
  duplicateLoading: selector.productDetailsLoadingSelector(state),
  duplicateError: selector.productDetailsErrorSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetchOptions: () => dispatch(getProductOptionsThunk()),
  onCreate: (data: UpdateProductInput) => dispatch(createProductThunk(data)),
  onFetchProduct: (id: number) => dispatch(getProductThunk(id)),
});

type AddProductProps = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

function AddProduct({
  options,
  optionsLoading,
  optionsError,
  saving,
  error,
  duplicateSource,
  duplicateLoading,
  duplicateError,
  onFetchOptions,
  onCreate,
  onFetchProduct,
}: AddProductProps) {
  const navigate = useNavigate();

  const location = useLocation();

  const duplicateFromId = (location.state as { duplicateFromId?: number } | null)?.duplicateFromId;

  const isDuplicate = duplicateFromId !== undefined;
  const initializedDuplicateId = useRef<number | null>(null);

  const [form, setForm] = useState<UpdateProductInput>({
    name: "",
    subtitle: "",
    price: "",
    category_id: undefined,
    subcategory_id: null,
    gender_id: null,
    collection_id: null,
    discount_id: null,
    description: "",
    material: "",
    care: "",
    origin: "",
    variants: [],
    images: [],
  });

  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!options && !optionsLoading && !optionsError) {
      onFetchOptions().catch(() => {});
    }
  }, [options, optionsLoading, optionsError, onFetchOptions]);

  useEffect(() => {
    if (!duplicateFromId) return;

    onFetchProduct(duplicateFromId).catch(() => {
      // Error is stored in Redux.
    });
  }, [duplicateFromId, onFetchProduct]);

  useEffect(() => {
    if (!duplicateFromId || !duplicateSource) return;
    if (duplicateSource.id !== duplicateFromId) return;
    if (initializedDuplicateId.current === duplicateFromId) return;

    const sourceForm = createProductForm(duplicateSource);

    setForm({
      ...sourceForm,
      name: `Copy of ${duplicateSource.name}`.slice(0, 150),
      status: "draft",

      images: (sourceForm.images ?? []).map((image, index) => ({
        image_url: image.image_url,
        color: image.color ?? null,
        sort_order: index,
      })),

      variants: (sourceForm.variants ?? []).map((variant) => ({
        size: variant.size,
        color: variant.color,
        stock: 0,
      })),
    });

    initializedDuplicateId.current = duplicateFromId;
  }, [duplicateFromId, duplicateSource]);

  const updateField = (key: keyof UpdateProductInput, value: string | number | null) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSubmitError(null);
  };

  const changeCategory = (categoryId: number) => {
    setForm((previous) => ({
      ...previous,
      category_id: categoryId,
      subcategory_id: null,
    }));

    setSubmitError(null);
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
  };

  const updateImage = (index: number, key: "image_url" | "color", value: string) => {
    setForm((previous) => ({
      ...previous,
      images: updateArrayItem(previous.images, index, (image) => ({
        ...image,
        [key]: value,
      })),
    }));
  };

  const removeImage = (index: number) => {
    setForm((previous) => ({
      ...previous,
      images: removeArrayItem(previous.images, index),
    }));
  };

  const updateVariant = (index: number, key: "size" | "color" | "stock", value: string | number) => {
    setForm((previous) => ({
      ...previous,
      variants: updateArrayItem(previous.variants, index, (variant) => ({
        ...variant,
        [key]: value,
      })),
    }));
  };

  const addVariant = () => {
    setForm((previous) => ({
      ...previous,
      variants: [...(previous.variants ?? []), { size: "", color: "", stock: 0 }],
    }));
  };

  const removeVariant = (index: number) => {
    setForm((previous) => ({
      ...previous,
      variants: removeArrayItem(previous.variants, index),
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving || !options || (isDuplicate && initializedDuplicateId.current !== duplicateFromId)) return;

    setSubmitError(null);

    const payload: UpdateProductInput = {
      ...form,
      images: form.images?.map((image, index) => ({
        ...image,
        sort_order: index,
      })),
    };

    try {
      await onCreate(payload);
      navigate("/admin/products", { replace: true });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to create product");
    }
  };

  const moveImage = (from: number, to: number) => {
    setForm((previous) => ({
      ...previous,
      images: moveArrayItem(previous.images ?? [], from, to),
    }));
  };

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mt-3 mb-1">{isDuplicate ? "DUPLICATE PRODUCT" : "ADD PRODUCT"}</h5>

          <span className="small text-secondary">
            {isDuplicate ? "Edit the product details before creating a copy" : "Create a new product"}
          </span>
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
            form="add-product-form"
            className="btn btn-dark rounded-0 btn-sm px-4 py-2 d-inline-flex align-items-center justify-content-center gap-2"
            disabled={
              saving ||
              !options ||
              optionsLoading ||
              (isDuplicate && (duplicateLoading || initializedDuplicateId.current !== duplicateFromId))
            }
          >
            {saving ? <span className="spinner-border spinner-border-sm"></span> : <i className="bi bi-plus-lg"></i>}

            {saving ? "CREATING..." : isDuplicate ? "CREATE DUPLICATE" : "CREATE PRODUCT"}
          </button>
        </div>
      </div>

      {isDuplicate && duplicateLoading && (
        <div className="d-flex align-items-center gap-2 mb-3 text-secondary small">
          <span className="spinner-border spinner-border-sm"></span>
          Loading product to duplicate...
        </div>
      )}

      {isDuplicate && duplicateError && <div className="alert alert-danger rounded-0 mb-4">{duplicateError}</div>}

      {optionsLoading && (
        <div className="d-flex align-items-center gap-2 mb-3 small text-secondary">
          <span className="spinner-border spinner-border-sm"></span>
          Loading product options...
        </div>
      )}

      {optionsError && (
        <div className="alert alert-danger rounded-0 mb-4 d-flex justify-content-between align-items-center">
          <span>{optionsError}</span>

          <button
            type="button"
            className="btn btn-outline-danger btn-sm rounded-0"
            disabled={optionsLoading}
            onClick={() => onFetchOptions().catch(() => {})}
          >
            RETRY
          </button>
        </div>
      )}

      {(submitError || (saving && error)) && (
        <div className="alert alert-danger rounded-0 mb-4">{submitError ?? error}</div>
      )}

      <form id="add-product-form" onSubmit={handleSubmit}>
        <ProductStatus status={form.status ?? "draft"} onChange={(status) => updateField("status", status)} />

        <ProductGeneralInfo form={form} options={options} onChange={updateField} onCategoryChange={changeCategory} />

        <ProductVariants
          variants={form.variants ?? []}
          deletingKey={null}
          onChange={updateVariant}
          onAdd={addVariant}
          onDelete={removeVariant}
        />

        <ProductImages
          images={form.images ?? []}
          deletingKey={null}
          onChange={updateImage}
          onDelete={removeImage}
          onUploaded={handleImageUploaded}
          onMove={moveImage}
        />
      </form>
    </div>
  );
}

export const AddProductContainer = connect(mapStateToProps, mapDispatchToProps)(AddProduct);
