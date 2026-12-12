export interface Subcategory {
  id: number;
  name: string;
  category_id: number;
  image: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface CreateSubcategoryInput {
  name: string;
  category_id: number;
  image?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export interface UpdateSubcategoryInput {
  name?: string;
  category_id?: number;
  image?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export interface ReorderSubcategoriesInput {
  categoryId: number;
  ids: number[];
}
