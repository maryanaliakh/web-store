import { useEffect, useMemo, useState } from "react";
import { connect } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import type { DiscountInput } from "../../api/discount";
import { DiscountForm, toLocalDateTime } from "../../components/discount/DiscountForm";
import type { DiscountFormValues } from "../../components/discount/DiscountForm";
import * as selector from "../../selectors/discount";
import { fetchDiscountsThunk, saveDiscountThunk } from "../../thunks/discount";

const mapStateToProps = (state: RootState) => ({
  ...selector.discountStateSelector(state),
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onFetch: () => dispatch(fetchDiscountsThunk()),
  onUpdate: (id: number, data: DiscountInput) => dispatch(saveDiscountThunk(id, data)),
});

type Props = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

function EditDiscount({ items, products, loading, saving, error, onFetch, onUpdate }: Props) {
  const navigate = useNavigate();
  const { id } = useParams();
  const discountId = Number(id);

  const [loadError, setLoadError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoadError(null);
    setLoaded(false);

    if (!Number.isSafeInteger(discountId) || discountId <= 0) {
      return;
    }

    void onFetch()
      .catch((error) => {
        setLoadError(error instanceof Error ? error.message : "Discount not found.");
      })
      .finally(() => setLoaded(true));
  }, [discountId, onFetch]);

  const discount = useMemo(() => items.find((item) => item.id === discountId), [items, discountId]);

  const initialValues = useMemo<DiscountFormValues | undefined>(() => {
    if (!discount) return undefined;

    return {
      name: discount.name,
      percentage: String(discount.percentage),
      start_date: toLocalDateTime(discount.start_date),
      end_date: toLocalDateTime(discount.end_date),
      product_ids: [...discount.product_ids],
    };
  }, [discount]);

  const handleSubmit = async (data: DiscountInput) => {
    if (!discount) {
      throw new Error("Discount not found.");
    }

    await onUpdate(discount.id, data);

    navigate("/admin/discounts");
  };

  const invalidId = !Number.isSafeInteger(discountId) || discountId <= 0;

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mt-3 mb-1">EDIT DISCOUNT</h5>

          <span className="small text-secondary">Discount #{discountId}</span>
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
            form="edit-discount-form"
            className="btn btn-dark rounded-0 px-4 py-2 d-inline-flex align-items-center gap-2"
            disabled={saving || loading || !loaded || !initialValues || Boolean(loadError)}
          >
            {saving ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-check-lg" />}

            <span className="small">{saving ? "SAVING..." : "SAVE CHANGES"}</span>
          </button>
        </div>
      </div>

      {invalidId ? (
        <div className="alert alert-danger rounded-0">Invalid discount ID.</div>
      ) : loadError || (loaded && !discount && !loading) ? (
        <div className="alert alert-danger rounded-0">{loadError || "Discount not found."}</div>
      ) : loading || !loaded || !initialValues ? (
        <div className="bg-white text-center p-5">
          <div className="spinner-border text-secondary" />
        </div>
      ) : (
        <>
          {error && <div className="alert alert-danger rounded-0 mb-4">{error}</div>}

          <DiscountForm
            initialValues={initialValues}
            products={products}
            discountId={discountId}
            loading={saving}
            isEdit
            onSubmit={handleSubmit}
          />
        </>
      )}
    </div>
  );
}

export const EditDiscountContainer = connect(mapStateToProps, mapDispatchToProps)(EditDiscount);
