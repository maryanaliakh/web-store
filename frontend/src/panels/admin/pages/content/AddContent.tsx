import type { ContentRow } from "../../api/content";
import { ContentForm } from "../../components/content/ContentForm";

const blankContent: ContentRow = {
  kind: "banner",
  slug: "",
  title: "",
  body: "",
  image_url: "",
  link_url: "",
  enabled: false,
  sort_order: 0,
  seo_title: "",
  seo_description: "",
};

export function AddContent() {
  return <ContentForm initial={{ ...blankContent }} />;
}
