import { ProductDetails, UpdateProductInput } from "../../store/product/types.ts";

export const createProductForm = (product: ProductDetails): UpdateProductInput => ({
  name: product.name,
  subtitle: product.subtitle,
  price: product.price.toFixed(2),
  category_id: product.categoryId,
  subcategory_id: product.subcategoryId,
  collection_id: product.collectionId,
  discount_id: product.discountId,
  gender_id: product.genderId,
  description: product.description,
  material: product.material,
  care: product.care,
  origin: product.origin,
  images: product.images.map((image) => ({
    id: image.id,
    image_url: image.image_url,
    color: image.color,
  })),
  variants: product.variants.map((variant) => ({
    id: variant.id,
    size: variant.size,
    color: variant.color,
    stock: variant.stock,
  })),
});

export const updateArrayItem = <T>(items: T[] | undefined, index: number, update: (item: T) => T): T[] =>
  (items ?? []).map((item, i) => (i === index ? update(item) : item));

export const removeArrayItem = <T>(items: T[] | undefined, index: number): T[] =>
  (items ?? []).filter((_, i) => i !== index);

export const removeArrayItemById = <T extends { id?: number }>(items: T[] | undefined, id: number): T[] =>
  (items ?? []).filter((item) => item.id !== id);

export const appendArrayItem = <T>(items: T[] | undefined, item: T): T[] => [...(items ?? []), item];

export const moveArrayItem = <T>(items: T[], fromIndex: number, toIndex: number): T[] => {
  if (fromIndex < 0 || toIndex < 0 || fromIndex >= items.length || toIndex >= items.length) {
    return items;
  }

  const result = [...items];
  const [item] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, item);

  return result;
};
