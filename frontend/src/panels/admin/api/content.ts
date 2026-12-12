import { adminRequest } from "./request";
export type ContentRow = {
  id?: number;
  kind: string;
  slug: string;
  title: string;
  body: string;
  image_url: string;
  link_url: string;
  enabled: boolean;
  sort_order: number;
  seo_title: string;
  seo_description: string;
};
export const getContent = () => adminRequest<ContentRow[]>("/content");
export const saveContent = (data: ContentRow) => adminRequest("/content", "POST", data);
export const uploadContentImage = (data: FormData) => adminRequest<{ url: string }>("/content/upload", "POST", data);
export const deleteContent = (id: string) => adminRequest(`/content/${encodeURIComponent(id)}`, "DELETE");
