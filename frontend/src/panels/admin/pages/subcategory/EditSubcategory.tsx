import { connect } from "react-redux";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import type { CreateSubcategoryInput } from "../../api/subcategory.ts";
import { SubcategoryForm } from "../../components/subcategory/SubcategoryForm.tsx";
import { getCategoriesThunk } from "../../thunks/category.ts";
import * as thunk from "../../thunks/subcategory.ts";
import * as categorySelector from "../../selectors/category.ts";
import * as selector from "../../selectors/subcategory.ts";
import { clearSubcategoryDetailsAction } from "../../store/subcategory/action.ts";

const mapStateToProps = (state: RootState) => ({
  categories: categorySelector.categoriesSelector(state),
  subcategory: selector.selectedSubcategorySelector(state),
  loading: selector.subcategoryDetailsLoadingSelector(state),
  saving: selector.subcategorySavingSelector(state),
  error: selector.subcategoryDetailsErrorSelector(state),
  savingError: selector.subcategoriesErrorSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetchCategories: () => dispatch(getCategoriesThunk()),
  onFetch: (id: number) => dispatch(thunk.getSubcategoryThunk(id)),
  onUpdate: (id: number, data: CreateSubcategoryInput) => dispatch(thunk.updateSubcategoryThunk(id, data)),
  onClear: () => dispatch(clearSubcategoryDetailsAction()),
});

type Props = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

function EditSubcategory({
  categories,
  subcategory,
  loading,
  saving,
  error,
  savingError,
  onFetchCategories,
  onFetch,
  onUpdate,
  onClear,
}: Props) {
  const navigate = useNavigate();
  const { id } = useParams();
  const subcategoryId = Number(id);

  useEffect(() => {
    onFetchCategories().catch(() => {});

    if (Number.isSafeInteger(subcategoryId) && subcategoryId > 0) {
      onFetch(subcategoryId).catch(() => {});
    }

    return () => {
      onClear();
    };
  }, [subcategoryId, onFetchCategories, onFetch, onClear]);

  const handleSubmit = async (data: CreateSubcategoryInput) => {
    if (!subcategory) return;

    await onUpdate(subcategory.id, data);
    navigate("/admin/subcategories");
  };

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mt-3 mb-1">EDIT SUBCATEGORY</h5>

          <span className="small text-secondary">Subcategory #{id}</span>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-dark rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"
            onClick={() => navigate("/admin/subcategories")}
            disabled={saving}
          >
            <span className="small">CANCEL</span>
          </button>

          <button
            type="submit"
            form="edit-subcategory-form"
            className="btn btn-dark rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"
            disabled={saving || loading || !subcategory || categories.length === 0}
          >
            {saving ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-check-lg" />}

            <span className="small">{saving ? "SAVING..." : "SAVE CHANGES"}</span>
          </button>
        </div>
      </div>

      {!Number.isSafeInteger(subcategoryId) || subcategoryId <= 0 ? (
        <div className="alert alert-danger rounded-0">Invalid subcategory ID.</div>
      ) : loading || !subcategory ? (
        <div className="bg-white text-center p-5">
          {error ? <div className="text-danger">{error}</div> : <div className="spinner-border text-secondary" />}
        </div>
      ) : (
        <SubcategoryForm
          key={subcategory.id}
          isEdit
          categories={categories}
          initialValues={{
            name: subcategory.name,
            category_id: subcategory.category_id,
            is_active: subcategory.is_active,
          }}
          loading={saving}
          error={savingError}
          onSubmit={handleSubmit}
          onCancel={() => navigate("/admin/subcategories")}
        />
      )}
    </div>
  );
}

export const EditSubcategoryContainer = connect(mapStateToProps, mapDispatchToProps)(EditSubcategory);
