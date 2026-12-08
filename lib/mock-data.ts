import { OrderStatus } from "@/types";

export interface MockOrder {
  id: string;
  createdAt: string;
  items: { product: { name: string } }[];
  total: number;
  status: OrderStatus;
}
