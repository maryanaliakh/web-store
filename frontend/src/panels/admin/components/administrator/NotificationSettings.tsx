import { useNotifications } from "../../hooks/useAdministrator";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "../../store";
import { updateNotificationsThunk } from "../../thunks/administrator";
import { administratorSavingSelector } from "../../selectors/administrator";
import { ErrorText } from "../shared/AdminUI";

export function NotificationSettings() {
  const r = useNotifications();
  const dispatch = useDispatch<AppDispatch>();
  const busy = useSelector(administratorSavingSelector);
  const [error, setError] = useState("");

  async function action(fn: () => Promise<unknown>) {
    setError("");

    try {
      await fn();
      r.reload();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <ErrorText message={error || r.error} />

      {r.loading ? (
        <div className="bg-white text-center py-5 mb-3">
          <div className="spinner-border text-secondary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : r.error ? null : r.data ? (
        <section className="bg-white p-4 border-0">
          <h6 className="fw-semibold mb-3">EMAIL NOTIFICATIONS</h6>

          <p className="small text-secondary mb-4">
            Choose which emails are sent automatically. Changes are saved when you switch an option. An email service
            must be configured.
          </p>

          {(["order_confirmation", "status_notification"] as const).map((key) => (
            <label key={key} className="d-flex align-items-start gap-2 small mb-3 border-0">
              <input
                className="form-check-input rounded-0 flex-shrink-0"
                type="checkbox"
                disabled={busy}
                checked={r.data![key]}
                onChange={(e) =>
                  void action(() =>
                    dispatch(
                      updateNotificationsThunk({
                        ...r.data!,
                        [key]: e.target.checked,
                      })
                    )
                  )
                }
              />

              <span>
                <span className="fw-semibold">
                  {key === "order_confirmation" ? "Order confirmation" : "Order status updates"}
                </span>

                <small className="text-secondary d-block mt-1">
                  {key === "order_confirmation"
                    ? "Send a confirmation when an order is placed."
                    : "Notify customers when their order status changes."}
                </small>
              </span>
            </label>
          ))}
        </section>
      ) : null}
    </>
  );
}
