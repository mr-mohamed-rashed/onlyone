import { supabase } from "@/integrations/supabase/client";

export interface CheckoutCustomer {
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  notes?: string | null;
}

export interface CheckoutItem {
  product_id: string;
  product_name: string;
  product_image?: string;
  quantity: number;
  price: number;
}

export async function createOrder(input: { userId?: string | null; total: number; customer: CheckoutCustomer; items: CheckoutItem[] }) {
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: input.userId || null,
      total: input.total,
      status: "pending",
      payment_method: "cod",
      ...input.customer,
    })
    .select()
    .single();

  if (orderError) throw orderError;

  const rows = input.items.map((item) => ({ ...item, order_id: order.id }));
  const { error: itemsError } = await supabase.from("order_items").insert(rows);
  if (itemsError) throw itemsError;

  return order;
}

export async function fetchAdminOrders(status: string) {
  let query = supabase
    .from("orders")
    .select("*, order_items(quantity, product_name, price)")
    .order("created_at", { ascending: false });

  if (status !== "all") query = query.eq("status", status);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function updateOrderStatus(orderId: string, status: string) {
  const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
  if (error) throw error;
}

export async function deleteOrder(orderId: string) {
  const { error } = await supabase.from("orders").delete().eq("id", orderId);
  if (error) throw error;
}
