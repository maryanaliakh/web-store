import { useEffect, useState } from "react";
import { connect } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import type { AppDispatch, RootState } from "../../store";
import * as sel from "../../selectors/order.ts";
import { getOrderThunk, saveOrderThunk } from "../../thunks/order.ts";
import { setSelectedOrder } from "../../store/order/reducer.ts";
import { OrderActions } from "../../components/order/OrderActions.tsx";

const mapState = (state: RootState) => ({
  order: sel.selectedOrderSelector(state),
  loading: sel.orderDetailsLoadingSelector(state),
  saving: sel.orderSavingSelector(state),
  error: sel.ordersErrorSelector(state),
});

const mapDispatch = (dispatch: AppDispatch) => ({
  fetch: (id: number) => dispatch(getOrderThunk(id)),
  save: <T,>(fn: () => Promise<T>) => dispatch(saveOrderThunk(fn)),
  clear: () => {
    dispatch(setSelectedOrder(null));
  },
});

type Props = ReturnType<typeof mapState> & ReturnType<typeof mapDispatch>;

function OrderManage({ order, loading, saving, error, fetch, save, clear }: Props) {
  const navigate = useNavigate();
  const { id: paramId } = useParams();
  const id = Number(paramId);
  const [localError, setLocalError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setLocalError(null);
    setSuccess(null);
    if (Number.isSafeInteger(id) && id > 0) {
      void fetch(id).catch(() => {});
    }

    return () => {
      clear();
    };
  }, [id, fetch, clear]);

  const perform = async (fn: () => Promise<unknown>, successMessage: string) => {
    setLocalError(null);
    setSuccess(null);

    try {
      await save(fn);
      await fetch(id);
      setSuccess(successMessage);
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : "Operation failed");
    }
  };

  if (!Number.isSafeInteger(id) || id < 1) {
    return <div className="alert alert-danger rounded-0">Invalid order ID</div>;
  }

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-semibold mt-3 mb-1">MANAGE ORDER</h5>
          <span className="small text-secondary">Order #{id}</span>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-dark rounded-0 px-4 py-2"
            onClick={() => navigate("/admin/orders")}
          >
            <span className="small">CANCEL</span>
          </button>
        </div>
      </div>

      {(error || localError) && <div className="alert alert-danger rounded-0 mb-4">{localError || error}</div>}

      {success && <div className="alert alert-success rounded-0 mb-4">{success}</div>}

      {loading || !order || order.id !== id ? (
        <div className="bg-white text-center p-5">
          {error || localError ? (
            <span className="text-danger">Unable to load order actions</span>
          ) : (
            <div className="spinner-border text-secondary" />
          )}
        </div>
      ) : (
        <OrderActions order={order} saving={saving} perform={perform} />
      )}
    </div>
  );
}

export const OrderManageContainer = connect(mapState, mapDispatch)(OrderManage);
