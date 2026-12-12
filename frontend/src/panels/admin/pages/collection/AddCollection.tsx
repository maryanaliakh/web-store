import { useEffect, useState } from "react";

import { connect } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import type { CollectionInput } from "../../api/collection.ts";
import { CollectionForm } from "../../components/collection/CollectionForm.tsx";
import * as selector from "../../selectors/collection.ts";
import * as thunk from "../../thunks/collection.ts";

const mapStateToProps = (state: RootState) => ({
  products: selector.collectionProductsSelector(state),
  productsLoading: selector.collectionProductsLoadingSelector(state),
  productsError: selector.collectionProductsErrorSelector(state),
  saving: selector.collectionSavingSelector(state),
  error: selector.collectionsErrorSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetchProducts: () => dispatch(thunk.getCollectionProductsThunk()),
  onCreate: (data: CollectionInput) => dispatch(thunk.createCollectionThunk(data)),

  onUploadImage: (file: File) => dispatch(thunk.uploadCollectionImageThunk(file)),
});

type AddCollectionProps = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

function AddCollection({
  products,
  productsLoading,
  productsError,
  onFetchProducts,
  saving,
  error,
  onCreate,
  onUploadImage,
}: AddCollectionProps) {
  const navigate = useNavigate();
  const [productsReady, setProductsReady] = useState(false);
  useEffect(() => {
    void onFetchProducts()
      .then(() => setProductsReady(true))
      .catch(() => setProductsReady(false));
  }, [onFetchProducts]);

  const handleSubmit = async (data: CollectionInput, imageFiles: (File | null)[]) => {
    const images = {
      image_1: data.image_1 ?? null,
      image_2: data.image_2 ?? null,
      image_3: data.image_3 ?? null,
    };

    const keys = ["image_1", "image_2", "image_3"] as const;

    for (let index = 0; index < keys.length; index++) {
      const file = imageFiles[index];

      if (file) {
        const uploaded = await onUploadImage(file);
        images[keys[index]] = uploaded.url;
      }
    }

    await onCreate({ ...data, ...images });
    navigate("/admin/collections");
  };

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mt-3 mb-1">ADD COLLECTION</h5>

          <span className="small text-secondary">Create a new collection</span>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-dark rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"
            onClick={() => navigate("/admin/collections")}
            disabled={saving}
          >
            <span className="small">CANCEL</span>
          </button>

          <button
            type="submit"
            form="add-collection-form"
            className="btn btn-dark rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"
            disabled={saving || productsLoading || !productsReady || Boolean(productsError)}
          >
            {saving ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-plus-lg" />}

            <span className="small">{saving ? "CREATING..." : "CREATE COLLECTION"}</span>
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger rounded-0 mb-4">{error}</div>}

      {productsError ? (
        <div className="alert alert-danger rounded-0">{productsError}</div>
      ) : !productsReady || productsLoading ? (
        <div className="bg-white text-center p-5">
          <div className="spinner-border text-secondary" />
        </div>
      ) : (
        <CollectionForm
          products={products}
          onSubmit={handleSubmit}
          onCancel={() => navigate("/admin/collections")}
          loading={saving}
        />
      )}
    </div>
  );
}

export const AddCollectionContainer = connect(mapStateToProps, mapDispatchToProps)(AddCollection);
