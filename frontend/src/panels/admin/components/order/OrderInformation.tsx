import { useStoreConfig, CurrencyCode } from "../../../../common/StoreConfig";
type Props = {
  order: any;
};

const formatDate = (value?: string | null) => (value ? new Date(value).toLocaleString("pl-PL") : "—");

const formatPrice = (value?: number | string | null) =>
  new Intl.NumberFormat("pl-PL", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0));

const orderStatusColors: Record<string, string> = {
  pending: "text-warning-emphasis bg-warning-subtle border-warning-subtle",
  confirmed: "text-info-emphasis bg-info-subtle border-info-subtle",
  processing: "text-primary-emphasis bg-primary-subtle border-primary-subtle",
  shipped: "text-primary-emphasis bg-primary-subtle border-primary-subtle",
  delivered: "text-success-emphasis bg-success-subtle border-success-subtle",
  cancelled: "text-danger-emphasis bg-danger-subtle border-danger-subtle",
};

const paymentStatusColors: Record<string, string> = {
  pending: "text-warning-emphasis bg-warning-subtle border-warning-subtle",
  succeeded: "text-success-emphasis bg-success-subtle border-success-subtle",
  paid: "text-success-emphasis bg-success-subtle border-success-subtle",
  failed: "text-danger-emphasis bg-danger-subtle border-danger-subtle",
  refunded: "text-info-emphasis bg-info-subtle border-info-subtle",
  cancelled: "text-secondary bg-light border-secondary-subtle",
};

function StatusBadge({ status, type }: { status?: string | null; type: "order" | "payment" }) {
  const colors = type === "order" ? orderStatusColors : paymentStatusColors;
  const value = status ?? "—";

  return (
    <span
      className={`badge rounded-0 border px-3 py-2 fw-semibold text-uppercase ${colors[value.toLowerCase()] ?? "text-secondary bg-light border-secondary-subtle"}`}
    >
      {value}
    </span>
  );
}

function InfoField({
  label,
  value,
  strong = false,
}: {
  label: string;
  value?: string | number | null;
  strong?: boolean;
}) {
  return (
    <div>
      <div className="small text-secondary mb-2">{label}</div>
      <div className={`small text-break ${strong ? "fw-semibold" : ""}`}>
        {value === null || value === undefined || value === "" ? "—" : value}
      </div>
    </div>
  );
}

export function OrderInformation({ order }: Props) {
  const { currency } = useStoreConfig();
  const payment = order.payments?.[0] ?? null;
  const items = order.order_items ?? [];
  const address =
    [
      [order.shipping_street, order.shipping_building, order.shipping_apartment].filter(Boolean).join(" "),
      order.shipping_postal_code,
      order.shipping_city,
      order.shipping_country,
    ]
      .filter(Boolean)
      .join(", ") || "—";

  return (
    <>
      <section className="bg-white p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <h6 className="fw-semibold mb-4">ORDER INFORMATION</h6>
          <StatusBadge status={order.status} type="order" />
        </div>
        <div className="row g-4">
          <div className="col-12 col-md-4">
            <InfoField label="ORDER NUMBER" value={`#${order.id}`} />
          </div>
          <div className="col-12 col-md-8">
            <InfoField label="CREATED AT" value={formatDate(order.created_at)} />
          </div>
          <div className="col-12 col-md-4">
            <InfoField label="SHIPPING" value={formatPrice(order.shipping_price)} />
          </div>
          <div className="col-12 col-md-4">
            <InfoField label="SUBTOTAL" value={formatPrice(order.subtotal)} />
          </div>
          <div className="col-12 col-md-4">
            <InfoField label="TOTAL" value={`${formatPrice(order.total)} ${currency}`} />
          </div>
          <div className="col-12 col-md-4">
            <div className="small text-secondary mb-2">PAYMENT STATUS</div>
            <StatusBadge status={payment?.status} type="payment" />
          </div>
          <div className="col-12 col-md-4">
            <InfoField label="PAYMENT METHOD" value={payment?.method ?? order.payment_method} />
          </div>
          <div className="col-12 col-md-2">
            <InfoField label="SHIPPING METHOD" value={order.shipping_method} />
          </div>
        </div>
      </section>

      <section className="bg-white p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <h6 className="fw-semibold mb-0">ORDER ITEMS</h6>
          <span className="small text-secondary">
            {items.length} {items.length === 1 ? "item" : "items"}
          </span>
        </div>
        {items.length === 0 ? (
          <div className="small text-secondary">No products in this order</div>
        ) : (
          <>
            <div className="row g-3 small text-secondary mb-2 d-none d-lg-flex">
              <div className="col-lg-4">PRODUCT</div>
              <div className="col-lg-2">COLOR</div>
              <div className="col-lg-2">SIZE</div>
              <div className="col-lg-2">QUANTITY</div>
              <div className="col-lg-2 text-lg-end">PRICE</div>
            </div>
            {items.map((item: any, index: number) => (
              <div className="py-3" key={item.id ?? index}>
                <div className="row g-3 align-items-center small">
                  <div className="col-12 col-lg-4">
                    <div className="d-flex gap-3 align-items-center">
                      <div className="ratio ratio-1x1 flex-shrink-0 bg-light overflow-hidden" style={{ width: 64 }}>
                        {item.image_url ? (
                          <img src={item.image_url} alt={item.product_name} className="w-100 h-100 object-fit-cover" />
                        ) : (
                          <div className="d-flex justify-content-center align-items-center text-secondary">
                            <i className="bi bi-image fs-4" />
                          </div>
                        )}
                      </div>
                      <div className="flex-grow-1 text-break">
                        <div className="fw-semibold text-uppercase">{item.product_name}</div>
                        <div className="text-secondary">#{item.variant_id ?? item.id}</div>
                      </div>
                    </div>
                  </div>
                  <div className="col-6 col-lg-2">
                    <div className="d-lg-none small text-secondary mb-1">COLOR</div>
                    {item.color || "—"}
                  </div>
                  <div className="col-6 col-lg-2">
                    <div className="d-lg-none small text-secondary mb-1">SIZE</div>
                    {item.size || "—"}
                  </div>
                  <div className="col-6 col-lg-2">
                    <div className="d-lg-none small text-secondary mb-1">QUANTITY</div>
                    {item.quantity}
                  </div>
                  <div className="col-6 col-lg-2 text-lg-end">
                    <div className="d-lg-none small text-secondary mb-1">PRICE</div>
                    <span className="fw-semibold">
                      {formatPrice(item.price)} <CurrencyCode />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}
      </section>

      <section className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">CUSTOMER INFORMATION</h6>
        <div className="row g-4">
          <div className="col-12 col-md-4">
            <InfoField label="CUSTOMER NAME" value={order.customer_name} />
          </div>
          <div className="col-12 col-md-4">
            <InfoField label="EMAIL ADDRESS" value={order.customer_email} />
          </div>
          <div className="col-12 col-md-4">
            <InfoField label="PHONE NUMBER" value={order.customer_phone} />
          </div>
        </div>
      </section>

      <section className="bg-white p-4 mb-4">
        <h6 className="fw-semibold mb-4">DELIVERY INFORMATION</h6>
        <div className="row g-4">
          <div className="col-12">
            <InfoField label="SHIPPING ADDRESS" value={address} />
          </div>
          {order.pickup_point_name && (
            <div className="col-12 col-md-6">
              <InfoField label="PICKUP POINT" value={order.pickup_point_name} />
            </div>
          )}
          {order.store_name && (
            <div className="col-12 col-md-6">
              <InfoField label="STORE" value={order.store_name} />
            </div>
          )}
          {order.notes && (
            <div className="col-12">
              <InfoField label="CUSTOMER NOTES" value={order.notes} />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
