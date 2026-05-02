export interface Product {
  id: string;
  sku: string;
  sku_name: string;
  category: string;
  supplier: string;
  order_item_name_ts: string;
  order_item_name_roundbox: string;
  inner_diameter_mm: number | null;
  length_mm: number | null;
  thickness_mm: number | null;
  weight_g: number | null;
  cost1: number | null;
  cost1_moq: number;
  for_sale: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  line_id: string;
  wechat_id: string;
  address: string;
  note: string;
  active: boolean;
  created_at: string;
}

export interface InventoryItem {
  id: string;
  product_id: string;
  sku: string;
  sku_name?: string;
  category?: string;
  supplier?: string;
  inner_diameter_mm?: number | null;
  length_mm?: number | null;
  qty_on_hand: number;
  unit_cost: number;
  reorder_point: number;
  updated_at: string;
}

export type MovementType = 'receive' | 'sale' | 'adjust' | 'damage' | 'return';

export interface StockMovement {
  id: string;
  date: string;
  product_id: string | null;
  sku: string;
  sku_name: string;
  category: string;
  movement_type: MovementType;
  qty_in: number;
  qty_out: number;
  unit_cost: number;
  total_value: number;
  reference_type: string | null;
  reference_id: string | null;
  reference: string;
  note: string;
  created_at: string;
}

export type OrderStatus = 'draft' | 'ordered' | 'partial' | 'received' | 'cancelled';

export interface FactoryOrderItem {
  id: string;
  factory_order_id: string;
  product_id: string;
  sku: string;
  sku_name: string;
  order_name: string;
  order_name_roundbox?: string;
  qty_ordered: number;
  qty_received: number;
  unit_cost: number;
  total_cost: number;
}

export interface FactoryOrder {
  id: string;
  order_no: string;
  supplier: string;
  order_date: string;
  status: OrderStatus;
  note: string;
  total_cost: number;
  items: FactoryOrderItem[];
  created_at: string;
  updated_at: string;
}
