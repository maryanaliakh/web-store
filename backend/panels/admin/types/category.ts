export interface Category {
  id: number;
  name: string;
  image: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface CategoryWithCounts extends Category {
  _count: {
    products: number;
    subcategories: number;
  };
}

export interface CreateCategoryInput {
  name: string;
  image?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export interface UpdateCategoryInput {
  name?: string;
  image?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export interface ReorderCategoriesInput {
  ids: number[];
}
