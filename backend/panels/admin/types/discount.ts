export interface DiscountInput {
  name: string;
  percentage: number;
  start_date: Date;
  end_date: Date;
  product_ids: number[];
}

export interface DiscountProductInput {
  id: number;
  name: string;
  price: number;
  discount_id: number | null;
}
