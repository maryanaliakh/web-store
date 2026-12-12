import { useReturn } from "../../hooks/useFulfillment";
import { useParams } from "react-router-dom";
import { ErrorText, EditorHeader } from "../../components/shared/AdminUI";
import { ReturnForm } from "../../components/fulfillment/ReturnForm";

export function ReturnDetails() {
  const { id } = useParams();
  const r = useReturn(id ?? "");
  return (
    <div className="container-fluid px-3 px-xl-5 pb-5 operations-page">
      {r.data && !r.loading && !r.error ? (
        <ReturnForm key={id} row={r.data} />
      ) : (
        <>
          <EditorHeader title="RETURN REQUEST" back="/admin/fulfillment/returns" />
          <ErrorText message={r.error} />
          {r.loading && <span className="spinner-border text-secondary" />}
        </>
      )}
    </div>
  );
}
