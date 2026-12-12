import { useEffect, useMemo, useState } from "react";
import { connect } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import type { CollectionInput } from "../../api/collection.ts";
import { CollectionForm } from "../../components/collection/CollectionForm.tsx";
import {
  getCollectionProductsThunk,
  getCollectionThunk,
  updateCollectionThunk,
  uploadCollectionImageThunk,
} from "../../thunks/collection.ts";
import { setSelectedCollection } from "../../store/collection/reducer.ts";
import * as selector from "../../selectors/collection.ts";

const mapStateToProps = (state: RootState) => ({
  products: selector.collectionProductsSelector(state),
  productsLoading: selector.collectionProductsLoadingSelector(state),
  productsError: selector.collectionProductsErrorSelector(state),
  collection: selector.selectedCollectionSelector(state),
  loading: selector.collectionsLoadingSelector(state),
  saving: selector.collectionSavingSelector(state),
  error: selector.collectionsErrorSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetchProducts: () => dispatch(getCollectionProductsThunk()),
  onFetch: (id: number) => dispatch(getCollectionThunk(id)),
  onUpdate: (id: number, data: CollectionInput) => dispatch(updateCollectionThunk(id, data)),
  onUpload: (file: File) => dispatch(uploadCollectionImageThunk(file)),
  onClear: () => dispatch(setSelectedCollection(null)),
});

type Props = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

const imageKeys = ["image_1", "image_2", "image_3"] as const;

function EditCollection({
  products,
  productsLoading,
  productsError,
  onFetchProducts,
  collection,
  loading,
  saving,
  error,
  onFetch,
  onUpdate,
  onUpload,
  onClear,
}: Props) {
  const navigate = useNavigate();
  const { id } = useParams();
  const collectionId = Number(id);

  const [productsReady, setProductsReady] = useState(false);
  useEffect(() => {
    void onFetchProducts()
      .then(() => setProductsReady(true))
      .catch(() => setProductsReady(false));
  }, [onFetchProducts]);

  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    setLoadError(null);

    if (Number.isSafeInteger(collectionId) && collectionId > 0) {
      void onFetch(collectionId).catch((error) => {
        setLoadError(error instanceof Error ? error.message : "Collection not found.");
      });
    }

    return () => {
      onClear();
    };
  }, [collectionId, onFetch, onClear]);

  const collectionData = useMemo<CollectionInput | undefined>(() => {
    if (!collection || collection.id !== collectionId) {
      return undefined;
    }

    return {
      name: collection.name,
      image_1: collection.image_1 ?? null,
      image_2: collection.image_2 ?? null,
      image_3: collection.image_3 ?? null,
      is_active: collection.is_active,
      product_ids: collection.products?.map((product) => product.id) ?? [],
    };
  }, [collection, collectionId]);

  const handleSubmit = async (data: CollectionInput, imageFiles: (File | null)[]) => {
    if (!collection || collection.id !== collectionId) {
      throw new Error("Collection not found.");
    }

    const images = {
      image_1: data.image_1 ?? null,
      image_2: data.image_2 ?? null,
      image_3: data.image_3 ?? null,
    };

    for (let index = 0; index < imageKeys.length; index++) {
      const file = imageFiles[index];

      if (file) {
        const uploaded = await onUpload(file);
        images[imageKeys[index]] = uploaded.url;
      }
    }

    await onUpdate(collectionId, {
      ...data,
      ...images,
    });

    navigate("/admin/collections");
  };

  const invalidId = !Number.isSafeInteger(collectionId) || collectionId <= 0;

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mt-3 mb-1">EDIT COLLECTION</h5>

          <span className="small text-secondary">Collection #{collectionId}</span>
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
            form="edit-collection-form"
            className="btn btn-dark rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"
            disabled={
              saving || loading || !collectionData || productsLoading || !productsReady || Boolean(productsError)
            }
          >
            {saving ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-check-lg" />}

            <span className="small">{saving ? "SAVING..." : "SAVE CHANGES"}</span>
          </button>
        </div>
      </div>

      {invalidId ? (
        <div className="alert alert-danger rounded-0">Invalid collection ID.</div>
      ) : loadError || (error && !collectionData) ? (
        <div className="alert alert-danger rounded-0">{loadError || error}</div>
      ) : productsError ? (
        <div className="alert alert-danger rounded-0">{productsError}</div>
      ) : loading || !collectionData || productsLoading || !productsReady ? (
        <div className="bg-white text-center p-5">
          <div className="spinner-border text-secondary" />
        </div>
      ) : (
        <>
          {error && <div className="alert alert-danger rounded-0 mb-4">{error}</div>}

          <CollectionForm
            products={products}
            collectionId={collectionId}
            initialValues={collectionData}
            onSubmit={handleSubmit}
            onCancel={() => navigate("/admin/collections")}
            loading={saving}
            isEdit
          />
        </>
      )}
    </div>
  );
}

export const EditCollectionContainer = connect(mapStateToProps, mapDispatchToProps)(EditCollection);
