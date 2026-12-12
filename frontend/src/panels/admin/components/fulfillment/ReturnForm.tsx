import { fulfillmentSavingSelector } from "../../selectors/fulfillment";
import type { Return } from "../../api/fulfillment";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "../../store";
import { updateReturnThunk } from "../../thunks/fulfillment";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorText, humanize, EditorHeader } from "../shared/AdminUI";

export function ReturnForm({ row }: { row: Return }) {
  const dispatch = useDispatch<AppDispatch>();
  const busy = useSelector(fulfillmentSavingSelector);
  const navigate = useNavigate(),
    [status, setStatus] = useState(""),
    [error, setError] = useState("");
  const options = row.status === "requested" ? ["approved", "rejected"] : row.status === "approved" ? ["received"] : [];
  return (
    <>
      <EditorHeader
        title="RETURN REQUEST"
        description={`Return #${row.id}`}
        back="/admin/fulfillment/returns"
        form={options.length ? "return-form" : undefined}
        busy={busy}
      />
      <ErrorText message={error} />
      <form
        id="return-form"
        className="bg-white p-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!options.includes(status)) return;
          setError("");
          try {
            await dispatch(updateReturnThunk(row.order_id, row.id, { status }));
            navigate("/admin/fulfillment/returns");
          } catch (e) {
            setError((e as Error).message);
          }
        }}
      >
        <h6 className="fw-semibold mb-4">RETURN INFORMATION</h6>
        <div className="small mb-3">
          <span className="text-secondary d-block mb-2">ORDER</span>
          <Link to={`/admin/orders/${row.order_id}`} className="text-dark">
            #{row.order_id}
          </Link>
        </div>
        <div className="small mb-3">
          <span className="text-secondary d-block mb-2">REASON</span>
          {row.reason}
        </div>
        <div className="small mb-4">
          <span className="text-secondary d-block mb-2">CURRENT STATUS</span>
          {humanize(row.status)}
        </div>
        {options.length > 0 && (
          <label className="d-block">
            <span className="text-secondary small d-block mb-2">CHANGE STATUS</span>
            <select
              className="form-select rounded-0"
              required
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">Select action</option>
              {options.map((x) => (
                <option key={x} value={x}>
                  {x === "received" ? "Mark received" : humanize(x)}
                </option>
              ))}
            </select>
          </label>
        )}
      </form>
    </>
  );
}
