import type { FilterConfig } from "../filter/Filters.tsx";

export const collectionFilterConfig: FilterConfig[] = [
  {
    key: "status",
    defaultValue: "all",
    options: [
      { value: "all", label: "ALL STATUS" },
      { value: "active", label: "ACTIVE" },
      { value: "hidden", label: "HIDDEN" },
    ],
  },
  {
    key: "products",
    defaultValue: "all",
    options: [
      { value: "all", label: "ALL PRODUCTS" },
      { value: "with", label: "WITH PRODUCTS" },
      { value: "without", label: "WITHOUT PRODUCTS" },
    ],
  },
  {
    key: "images",
    defaultValue: "all",
    options: [
      { value: "all", label: "ALL IMAGES" },
      { value: "with", label: "WITH IMAGES" },
      { value: "without", label: "WITHOUT IMAGES" },
    ],
  },
  {
    key: "sort",
    defaultValue: "default",
    options: [
      { value: "default", label: "DEFAULT ORDER" },
      { value: "name-asc", label: "NAME: A–Z" },
      { value: "name-desc", label: "NAME: Z–A" },
      { value: "products-asc", label: "PRODUCTS: LOW TO HIGH" },
      { value: "products-desc", label: "PRODUCTS: HIGH TO LOW" },
    ],
  },
];
