import { useEffect } from "react";
import { connect } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import type { UpdateCategoryInput } from "../../api/category.ts";
import { CategoryForm } from "../../components/category/CategoryForm.tsx";
import * as selector from "../../selectors/category.ts";
import * as thunk from "../../thunks/category.ts";
import { clearCategoryDetailsAction } from "../../store/category/action.ts";

const mapStateToProps = (state: RootState) => ({
  category: selector.selectedCategorySelector(state),
  loading: selector.categoryDetailsLoadingSelector(state),
  error: selector.categoryDetailsErrorSelector(state),
  saving: selector.categorySavingSelector(state),
  savingError: selector.categoriesErrorSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetch: (id: number) => dispatch(thunk.getCategoryThunk(id)),
  onUpdate: (id: number, data: UpdateCategoryInput) => dispatch(thunk.updateCategoryThunk(id, data)),
  onUploadImage: (file: File) => dispatch(thunk.uploadCategoryImageThunk(file)),
  onClear: () => dispatch(clearCategoryDetailsAction()),
});

type EditCategoryProps = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

function EditCategory({
  category,
  loading,
  error,
  saving,
  savingError,
  onFetch,
  onUpdate,
  onUploadImage,
  onClear,
}: EditCategoryProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const categoryId = Number(id);
  const validId = !!id && Number.isSafeInteger(categoryId) && categoryId > 0;

  useEffect(() => {
    if (!validId) return;

    onFetch(categoryId).catch(() => {});

    return () => {
      onClear();
    };
  }, [categoryId, validId, onFetch, onClear]);

  const handleSubmit = async (data: UpdateCategoryInput, imageFile: File | null) => {
    let image = data.image ?? null;

    if (imageFile) {
      const uploaded = await onUploadImage(imageFile);
      image = uploaded.url;
    }

    await onUpdate(categoryId, { ...data, image });
    navigate("/admin/categories");
  };

  if (!validId) {
    return <div className="alert alert-danger rounded-0">Invalid category ID</div>;
  }

  if (loading || (!category && !error)) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-secondary"></div>
      </div>
    );
  }

  if (error || !category || category.id !== categoryId) {
    return <div className="alert alert-danger rounded-0">{error ?? "Category not found"}</div>;
  }

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mt-3 mb-1">EDIT CATEGORY</h5>

          <span className="small text-secondary">Category #{categoryId}</span>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-dark rounded-0 px-4 py-2"
            onClick={() => navigate("/admin/categories")}
          >
            <span className="small">CANCEL</span>
          </button>

          <button
            type="submit"
            form="edit-category-form"
            className="btn btn-dark rounded-0 btn-sm px-4 py-2 d-inline-flex align-items-center justify-content-center gap-2"
            disabled={saving}
          >
            {saving ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-check-lg" />}

            {saving ? "SAVING..." : "SAVE CHANGES"}
          </button>
        </div>
      </div>

      {savingError && <div className="alert alert-danger rounded-0 mb-4">{savingError}</div>}

      <CategoryForm
        key={category.id}
        isEdit
        initialValues={{
          name: category.name,
          image: category.image,
          is_active: category.is_active,
        }}
        loading={saving}
        onSubmit={handleSubmit}
        onCancel={() => navigate("/admin/categories")}
      />
    </div>
  );
}

export const EditCategoryContainer = connect(mapStateToProps, mapDispatchToProps)(EditCategory);
