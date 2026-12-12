import { useParams } from "react-router-dom";
import { useContent } from "../../hooks/useContent";
import { ContentForm } from "../../components/content/ContentForm";
import { EditorHeader, ErrorText } from "../../components/shared/AdminUI";

export function EditContent() {
  const { id } = useParams();
  const result = useContent();
  const item = result.data.find((row) => String(row.id) === id);

  if (!result.loading && !result.error && item) {
    return <ContentForm key={id} initial={item} />;
  }

  return (
    <div className="container-fluid px-3 px-xl-5 pb-5 operations-page">
      <EditorHeader title="EDIT CONTENT" back="/admin/content" />
      <ErrorText message={result.error || (!result.loading && !item ? "Content not found." : "")} />
      {result.loading && <span className="spinner-border text-secondary" />}
    </div>
  );
}
