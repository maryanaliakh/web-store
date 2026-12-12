import type { Subcategory } from "../../api/subcategory.ts";

export interface SubcategoryFilterParams {
  search: string;
  status: string;
  category: string;
  products: string;
  sort: string;
}

export function filterSubcategories(items: Subcategory[], filters: SubcategoryFilterParams): Subcategory[] {
  const result = items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(filters.search.trim().toLowerCase());

    const matchesStatus =
      filters.status === "all" ||
      (filters.status === "active" && item.is_active) ||
      (filters.status === "hidden" && !item.is_active);

    const matchesCategory = filters.category === "all" || item.category_id === Number(filters.category);

    const matchesProducts =
      filters.products === "all" ||
      (filters.products === "with" && item._count.products > 0) ||
      (filters.products === "without" && item._count.products === 0);

    return matchesSearch && matchesStatus && matchesCategory && matchesProducts;
  });

  switch (filters.sort) {
    case "name-asc":
      return result.sort((a, b) => a.name.localeCompare(b.name));

    case "name-desc":
      return result.sort((a, b) => b.name.localeCompare(a.name));

    case "products-asc":
      return result.sort((a, b) => a._count.products - b._count.products);

    case "products-desc":
      return result.sort((a, b) => b._count.products - a._count.products);

    default:
      return result;
  }
}
