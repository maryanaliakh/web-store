import { connect } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import type { CreateCategoryInput } from "../../api/category.ts";
import { CategoryForm } from "../../components/category/CategoryForm.tsx";
import * as selector from "../../selectors/category.ts";
import * as thunk from "../../thunks/category.ts";

const mapStateToProps = (state: RootState) => ({
  saving: selector.categorySavingSelector(state),
  error: selector.categoriesErrorSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onCreate: (data: CreateCategoryInput) => dispatch(thunk.createCategoryThunk(data)),
  onUploadImage: (file: File) => dispatch(thunk.uploadCategoryImageThunk(file)),
});

type AddCategoryProps = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

function AddCategory({ saving, error, onCreate, onUploadImage }: AddCategoryProps) {
  const navigate = useNavigate();

  const handleSubmit = async (data: CreateCategoryInput, imageFile: File | null) => {
    let image = data.image ?? null;

    if (imageFile) {
      const uploaded = await onUploadImage(imageFile);
      image = uploaded.url;
    }

    await onCreate({ ...data, image });
    navigate("/admin/categories");
  };

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mt-3 mb-1">ADD CATEGORY</h5>

          <span className="small text-secondary">Create a new category</span>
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
            form="add-category-form"
            className="btn btn-dark rounded-0 px-4 py-2 d-inline-flex align-items-center justify-content-center gap-2"
            disabled={saving}
          >
            {saving ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-plus-lg" />}

            <span className="small">{saving ? "CREATING..." : "CREATE CATEGORY"}</span>
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger rounded-0 mb-4">{error}</div>}

      <CategoryForm onSubmit={handleSubmit} onCancel={() => navigate("/admin/categories")} loading={saving} />
    </div>
  );
}

export const AddCategoryContainer = connect(mapStateToProps, mapDispatchToProps)(AddCategory);
