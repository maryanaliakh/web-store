import { useEffect, useState } from "react";
import { connect } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import type { DiscountInput } from "../../api/discount";
import { DiscountForm, emptyDiscountFormValues } from "../../components/discount/DiscountForm";
import * as selector from "../../selectors/discount";
import { fetchDiscountsThunk, saveDiscountThunk } from "../../thunks/discount";

const mapStateToProps = (state: RootState) => ({
  ...selector.discountStateSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetch: () => dispatch(fetchDiscountsThunk()),
  onCreate: (data: DiscountInput) => dispatch(saveDiscountThunk(null, data)),
});

type Props = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

function AddDiscount({ products, loading, saving, error, onFetch, onCreate }: Props) {
  const navigate = useNavigate();
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    void onFetch().catch((reason) => {
      setLoadError(reason instanceof Error ? reason.message : "Could not load products.");
    });
  }, [onFetch]);

  const handleSubmit = async (data: DiscountInput) => {
    await onCreate(data);
    navigate("/admin/discounts");
  };

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mt-3 mb-1">ADD DISCOUNT</h5>
          <span className="small text-secondary">Create a new discount</span>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-dark rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"
            onClick={() => navigate("/admin/discounts")}
            disabled={saving}
          >
            <span className="small">CANCEL</span>
          </button>
          <button
            type="submit"
            form="add-discount-form"
            className="btn btn-dark rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"
            disabled={saving || loading || Boolean(loadError)}
          >
            {saving ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-check-lg" />}
            <span className="small">{saving ? "SAVING..." : "CREATE DISCOUNT"}</span>
          </button>
        </div>
      </div>

      {loadError ? (
        <div className="alert alert-danger rounded-0">{loadError}</div>
      ) : loading ? (
        <div className="bg-white text-center p-5">
          <div className="spinner-border text-secondary" />
        </div>
      ) : (
        <>
          {error && <div className="alert alert-danger rounded-0 mb-4">{error}</div>}
          <DiscountForm
            initialValues={emptyDiscountFormValues}
            products={products}
            loading={saving}
            onSubmit={handleSubmit}
          />
        </>
      )}
    </div>
  );
}

export const AddDiscountContainer = connect(mapStateToProps, mapDispatchToProps)(AddDiscount);
