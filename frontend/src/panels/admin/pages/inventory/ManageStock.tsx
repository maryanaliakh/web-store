import { useVariant } from "../../hooks/useInventory";
import { useParams } from "react-router-dom";
import { ErrorText, EditorHeader } from "../../components/shared/AdminUI";
import { StockForm } from "../../components/inventory/StockForm";

export function ManageStock() {
  const { id } = useParams();
  const r = useVariant(id ?? "");
  return (
    <div className="container-fluid px-3 px-xl-5 pb-5 operations-page">
      <ErrorText message={r.error} />
      {r.loading ? (
        <div className="text-center py-5">
          <span className="spinner-border text-secondary" />
        </div>
      ) : r.data && !r.error ? (
        <StockForm key={r.data.id} variant={r.data} />
      ) : (
        <EditorHeader title="MANAGE STOCK" back="/admin/inventory" />
      )}
    </div>
  );
}
