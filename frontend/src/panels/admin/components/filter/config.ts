import type { FilterConfig } from "./Filters.tsx";

export const productFilterConfig: FilterConfig[] = [
  {
    key: "stock",
    defaultValue: "all",
    options: [
      { value: "all", label: "ALL STOCK" },
      { value: "available", label: "IN STOCK" },
      { value: "low", label: "LOW STOCK (1–5)" },
      { value: "out", label: "OUT OF STOCK" },
    ],
  },
  {
    key: "status",
    defaultValue: "all",
    options: [
      { value: "all", label: "ALL STATUS" },
      { value: "published", label: "PUBLISHED" },
      { value: "draft", label: "DRAFT" },
      { value: "archived", label: "ARCHIVED" },
    ],
  },
  {
    key: "sort",
    defaultValue: "default",
    options: [
      { value: "default", label: "DEFAULT ORDER" },
      { value: "price-asc", label: "PRICE: LOW TO HIGH" },
      { value: "price-desc", label: "PRICE: HIGH TO LOW" },
      { value: "name-asc", label: "NAME: A–Z" },
      { value: "name-desc", label: "NAME: Z–A" },
    ],
  },
];

export const categoryFilterConfig: FilterConfig[] = [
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
    key: "sort",
    defaultValue: "default",
    options: [
      { value: "default", label: "DEFAULT ORDER" },
      { value: "name-asc", label: "NAME: A–Z" },
      { value: "name-desc", label: "NAME: Z–A" },
      { value: "products-asc", label: "PRODUCTS: LOW TO HIGH" },
      { value: "products-desc", label: "PRODUCTS: HIGH TO LOW" },
      { value: "subcategories-asc", label: "SUBCATEGORIES: LOW TO HIGH" },
      { value: "subcategories-desc", label: "SUBCATEGORIES: HIGH TO LOW" },
    ],
  },
];

export const subcategoryFilterConfig: FilterConfig[] = [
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
