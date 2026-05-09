import crypto from "node:crypto";

export type StoredOrder = {
  orderId: string;
  status: "created" | "pending" | "succeeded" | "canceled";
  totalRub: number;
  items: Array<{ id: string; name: string; price: number; qty: number }>;
  customer: { name: string; phone: string; email: string; comment?: string };
  delivery: { type: "pickup" | "courier"; address?: string };
  paymentId?: string;
  createdAt: string;
  updatedAt: string;
};

const orders = new Map<string, StoredOrder>();
const paymentToOrder = new Map<string, string>();

export const createOrder = (order: Omit<StoredOrder, "orderId" | "createdAt" | "updatedAt" | "status"> & { status?: StoredOrder["status"] }): StoredOrder => {
  const orderId = crypto.randomUUID();
  const now = new Date().toISOString();
  const stored: StoredOrder = {
    ...order,
    orderId,
    status: order.status ?? "created",
    createdAt: now,
    updatedAt: now,
  };
  orders.set(orderId, stored);
  return stored;
};

export const setOrderPaymentId = (orderId: string, paymentId: string) => {
  const order = orders.get(orderId);
  if (!order) return;
  order.paymentId = paymentId;
  order.status = "pending";
  order.updatedAt = new Date().toISOString();
  paymentToOrder.set(paymentId, orderId);
};

export const updateOrderStatusByPaymentId = (paymentId: string, status: StoredOrder["status"]) => {
  const orderId = paymentToOrder.get(paymentId);
  if (!orderId) return undefined;
  const order = orders.get(orderId);
  if (!order) return undefined;
  order.status = status;
  order.updatedAt = new Date().toISOString();
  return order;
};

export const getOrder = (orderId: string): StoredOrder | undefined => orders.get(orderId);
