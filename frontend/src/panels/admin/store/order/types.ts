import type { Order, OrderPage } from "../../api/order.ts";

export interface OrderState {
  data: Order[];
  total: number;
  totalPages: number;
  loading: boolean;
  selected: Order | null;
  detailsLoading: boolean;
  saving: boolean;
  error: string | null;
  image_url?: string | null;
}

export type { Order, OrderPage };
