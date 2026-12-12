import type { Category } from "../../api/category.ts";

export interface CategoryFilterParams {
  search: string;
  status: string;
  products: string;
  subcategories: string;
  sort: string;
}

export function filterCategories(categories: Category[], filters: CategoryFilterParams): Category[] {
  const query = filters.search.trim().toLowerCase();
  const result = categories.filter((category) => {
    if (query && !category.name.toLowerCase().includes(query)) return false;
    if (filters.status === "active" && !category.is_active) return false;
    if (filters.status === "hidden" && category.is_active) return false;
    if (filters.products === "with" && category._count.products === 0) return false;
    if (filters.products === "without" && category._count.products > 0) return false;
    if (filters.subcategories === "with" && category._count.subcategories === 0) return false;
    if (filters.subcategories === "without" && category._count.subcategories > 0) return false;
    return true;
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
    case "subcategories-asc":
      return result.sort((a, b) => a._count.subcategories - b._count.subcategories);
    case "subcategories-desc":
      return result.sort((a, b) => b._count.subcategories - a._count.subcategories);
    default:
      return result;
  }
}
