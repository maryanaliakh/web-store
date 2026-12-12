import { useEffect, useState } from "react";
import * as api from "../../api/order.ts";
import * as sel from "../../selectors/order.ts";

type Order = NonNullable<ReturnType<typeof sel.selectedOrderSelector>>;

type Props = {
  order: Order;
  saving: boolean;
  perform: (fn: () => Promise<unknown>, successMessage: string) => Promise<void>;
};

const statusColors: Record<string, string> = {
  requested: "text-warning-emphasis bg-warning-subtle border-warning-subtle",
  approved: "text-success-emphasis bg-success-subtle border-success-subtle",
  rejected: "text-danger-emphasis bg-danger-subtle border-danger-subtle",
  received: "text-info-emphasis bg-info-subtle border-info-subtle",
};

function StatusBadge({ status }: { status: string | null | undefined }) {
  const value = status ?? "—";

  return (
    <span
      className={`badge rounded-0 border px-3 py-2 fw-semibold ${statusColors[value.toLowerCase()] ?? "text-secondary bg-light border-secondary-subtle"}`}
    >
      {value.toUpperCase()}
    </span>
  );
}

export function OrderActions({ order, saving, perform }: Props) {
  const id = order.id;
  const [status, setStatus] = useState(order.status);
  const [note, setNote] = useState("");
  const [tracking, setTracking] = useState(order.tracking_number ?? "");
  const [carrier, setCarrier] = useState(order.tracking_carrier ?? "");
  const [returnReason, setReturnReason] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setStatus(order.status);
    setTracking(order.tracking_number ?? "");
    setCarrier(order.tracking_carrier ?? "");
  }, [order.id, order.status, order.tracking_number, order.tracking_carrier]);

  return (
    <div className="d-flex flex-column">
      {/* UPDATE STATUS */}
      <section className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">UPDATE ORDER STATUS</h6>

        <div className="mb-4">
          <label className="text-secondary small mb-2 d-block">ORDER STATUS</label>

          <select
            className="form-select form-select-sm rounded-0 py-2"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            disabled={saving}
          >
            {["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map((value) => (
              <option key={value} value={value}>
                {value.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="text-secondary small mb-2 d-block">INTERNAL NOTE</label>

          <textarea
            className="form-control form-control-sm rounded-0 py-2"
            rows={3}
            maxLength={1000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            disabled={saving}
          />
        </div>

        <div className="d-flex justify-content-end">
          <button
            type="button"
            className="btn btn-dark rounded-0 px-4 py-2"
            disabled={saving || status === order.status}
            onClick={() => void perform(() => api.changeOrderStatus(id, status, note), "Order status updated")}
          >
            <i className="bi bi-check-lg me-2" />
            <span className="small">SAVE STATUS</span>
          </button>
        </div>
      </section>

      {/* TRACKING */}
      <section className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">SHIPPING & TRACKING</h6>

        <div className="row g-4 mb-4">
          <div className="col-12 col-md-6">
            <label className="text-secondary small mb-2 d-block">CARRIER</label>

            <input
              className="form-control form-control-sm rounded-0 py-2"
              maxLength={100}
              value={carrier}
              onChange={(event) => setCarrier(event.target.value)}
              disabled={saving}
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="text-secondary small mb-2 d-block">TRACKING NUMBER</label>

            <input
              className="form-control form-control-sm rounded-0 py-2"
              maxLength={150}
              value={tracking}
              onChange={(event) => setTracking(event.target.value)}
              disabled={saving}
            />
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button
            type="button"
            className="btn btn-dark rounded-0 px-4 py-2"
            disabled={saving}
            onClick={() => void perform(() => api.updateOrderTracking(id, tracking, carrier), "Tracking saved")}
          >
            <i className="bi bi-check-lg me-2" />
            <span className="small">SAVE TRACKING</span>
          </button>
        </div>
      </section>

      {/* CANCELLATION & RETURNS */}
      <section className="bg-white p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
          <div>
            <h6 className="fw-semibold mb-4">CANCELLATION & RETURNS</h6>
            <div className="small text-secondary mb-3">
              Cancel an order before shipment. Cancelling does not automatically issue a refund.
            </div>
          </div>

          <div className="d-inline-flex flex-shrink-0 align-self-start">
            <button
              type="button"
              className=" btn btn-outline-danger rounded-0 px-4 py-2"
              disabled={saving || ["cancelled", "shipped", "delivered"].includes(order.status)}
              onClick={() => {
                const reason = window.prompt("Cancellation reason");

                if (
                  reason?.trim() &&
                  window.confirm("Cancel this order? This does not refund payment automatically.")
                ) {
                  void perform(() => api.cancelOrder(id, reason), "Order cancelled (refund not processed)");
                }
              }}
            >
              <span className="small">CANCEL ORDER</span>
            </button>
          </div>
        </div>

        <div className="pt-4">
          <label className="text-secondary small mb-2 d-block">RETURN REQUEST REASON</label>

          <textarea
            className="form-control form-control-sm rounded-0 py-2 mb-3"
            rows={3}
            maxLength={1000}
            value={returnReason}
            onChange={(event) => setReturnReason(event.target.value)}
            disabled={saving}
          />

          <div className="d-flex justify-content-end">
            <button
              type="button"
              className="btn btn-outline-dark rounded-0 px-4 py-2"
              disabled={saving || !returnReason.trim() || !["shipped", "delivered"].includes(order.status)}
              onClick={() =>
                void perform(
                  () => api.requestOrderReturn(id, returnReason),
                  "Return request recorded (no refund issued)"
                )
              }
            >
              <i className="bi bi-arrow-return-left me-2" />
              <span className="small">RECORD RETURN REQUEST</span>
            </button>
          </div>
        </div>

        {Boolean(order.return_requests?.length) && (
          <div className="border-top mt-4 pt-4">
            <h6 className="fw-semibold mb-3">RETURN REQUESTS</h6>

            {order.return_requests?.map((request) => (
              <div className="border-bottom pb-3 mb-3" key={request.id}>
                <div className="d-flex flex-wrap align-items-center gap-3 mb-2">
                  <StatusBadge status={request.status} />
                  <span className="small">{request.reason}</span>
                </div>

                <div className="d-flex flex-wrap gap-2">
                  {request.status === "requested" && (
                    <>
                      <button
                        type="button"
                        className="btn btn-outline-success rounded-0 px-3 py-2"
                        disabled={saving}
                        onClick={() =>
                          void perform(() => api.updateReturnStatus(id, request.id, "approved"), "Return approved")
                        }
                      >
                        <i className="bi bi-check-lg me-2" />
                        <span className="small">APPROVE</span>
                      </button>

                      <button
                        type="button"
                        className="btn btn-outline-danger rounded-0 px-3 py-2"
                        disabled={saving}
                        onClick={() =>
                          void perform(() => api.updateReturnStatus(id, request.id, "rejected"), "Return rejected")
                        }
                      >
                        <i className="bi bi-x-lg me-2" />
                        <span className="small">REJECT</span>
                      </button>
                    </>
                  )}

                  {request.status === "approved" && (
                    <button
                      type="button"
                      className="btn btn-outline-dark rounded-0 px-3 py-2"
                      disabled={saving}
                      onClick={() =>
                        void perform(() => api.updateReturnStatus(id, request.id, "received"), "Return marked received")
                      }
                    >
                      <i className="bi bi-box-seam me-2" />
                      <span className="small">MARK RECEIVED</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MESSAGE CUSTOMER */}
      <section className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">MESSAGE CUSTOMER</h6>

        <div className="small text-secondary mb-4">Send an email to {order.customer_email}</div>

        <div className="mb-4">
          <label className="text-secondary small mb-2 d-block">EMAIL SUBJECT</label>

          <input
            className="form-control form-control-sm rounded-0 py-2"
            maxLength={200}
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            disabled={saving}
          />
        </div>

        <div className="mb-4">
          <label className="text-secondary small mb-2 d-block">MESSAGE</label>

          <textarea
            className="form-control form-control-sm rounded-0 py-2"
            rows={5}
            maxLength={5000}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            disabled={saving}
          />
        </div>

        <div className="d-flex justify-content-end">
          <button
            type="button"
            className="btn btn-dark rounded-0 px-4 py-2"
            disabled={saving || !subject.trim() || !message.trim()}
            onClick={() => {
              if (window.confirm(`Send email to ${order.customer_email}?`)) {
                void perform(() => api.sendOrderMessage(id, subject, message), "Message sent");
              }
            }}
          >
            <i className="bi bi-envelope me-2" />
            <span className="small">SEND EMAIL</span>
          </button>
        </div>
      </section>
    </div>
  );
}
