import { connect } from "react-redux";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import type { CreateSubcategoryInput } from "../../api/subcategory.ts";
import { SubcategoryForm } from "../../components/subcategory/SubcategoryForm.tsx";
import { getCategoriesThunk } from "../../thunks/category.ts";
import * as thunk from "../../thunks/subcategory.ts";
import * as categorySelector from "../../selectors/category.ts";
import * as selector from "../../selectors/subcategory.ts";

const mapStateToProps = (state: RootState) => ({
  categories: categorySelector.categoriesSelector(state),
  categoriesLoading: categorySelector.categoriesLoadingSelector(state),
  saving: selector.subcategorySavingSelector(state),
  error: selector.subcategoriesErrorSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetchCategories: () => dispatch(getCategoriesThunk()),
  onCreate: (data: CreateSubcategoryInput) => dispatch(thunk.createSubcategoryThunk(data)),
});

type Props = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

function AddSubcategory({ categories, categoriesLoading, saving, error, onFetchCategories, onCreate }: Props) {
  const navigate = useNavigate();

  useEffect(() => {
    onFetchCategories().catch(() => {});
  }, [onFetchCategories]);

  const handleSubmit = async (data: CreateSubcategoryInput) => {
    await onCreate(data);
    navigate("/admin/subcategories");
  };

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mt-3 mb-1">ADD SUBCATEGORY</h5>

          <span className="small text-secondary">Create a new subcategory</span>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-dark rounded-0 px-4 py-2"
            onClick={() => navigate("/admin/subcategories")}
          >
            <span className="small">CANCEL</span>
          </button>

          <button
            type="submit"
            form="add-subcategory-form"
            className="btn btn-dark rounded-0 px-4 py-2 d-inline-flex align-items-center justify-content-center gap-2"
            disabled={saving || categoriesLoading || categories.length === 0}
          >
            {saving ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-plus-lg" />}

            <span className="small">{saving ? "CREATING..." : "CREATE SUBCATEGORY"}</span>
          </button>
        </div>
      </div>

      {categoriesLoading ? (
        <div className="bg-white text-center p-5">
          <div className="spinner-border text-secondary" />
        </div>
      ) : (
        <SubcategoryForm
          categories={categories}
          loading={saving}
          error={error}
          onSubmit={handleSubmit}
          onCancel={() => navigate("/admin/subcategories")}
        />
      )}
    </div>
  );
}

export const AddSubcategoryContainer = connect(mapStateToProps, mapDispatchToProps)(AddSubcategory);
