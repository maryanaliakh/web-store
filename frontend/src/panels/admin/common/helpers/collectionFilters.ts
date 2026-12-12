import type { Collection } from "../../api/collection.ts";

export interface CollectionFilterParams {
  search: string;
  status: string;
  products: string;
  images: string;
  sort: string;
}

export function filterCollections(items: Collection[], filters: CollectionFilterParams): Collection[] {
  const result = items.filter((item) => {
    const imageCount = [item.image_1, item.image_2, item.image_3].filter(Boolean).length;

    const matchesSearch = item.name.toLowerCase().includes(filters.search.trim().toLowerCase());

    const matchesStatus =
      filters.status === "all" ||
      (filters.status === "active" && item.is_active) ||
      (filters.status === "hidden" && !item.is_active);

    const matchesProducts =
      filters.products === "all" ||
      (filters.products === "with" && item._count.products > 0) ||
      (filters.products === "without" && item._count.products === 0);

    const matchesImages =
      filters.images === "all" ||
      (filters.images === "with" && imageCount > 0) ||
      (filters.images === "without" && imageCount === 0);

    return matchesSearch && matchesStatus && matchesProducts && matchesImages;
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
