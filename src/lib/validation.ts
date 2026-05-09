import { z } from "zod";

export const cartLineSchema = z.object({
  id: z.string().min(1).max(64),
  qty: z.number().int().min(1).max(99),
});

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Укажите имя").max(80),
  phone: z
    .string()
    .trim()
    .min(7, "Укажите телефон")
    .max(32)
    .regex(/^[+()\-\s0-9]+$/, "Телефон содержит недопустимые символы"),
  email: z.string().trim().toLowerCase().email("Некорректный email").max(120),
  comment: z.string().trim().max(500).optional().default(""),
  delivery: z.enum(["pickup", "courier"]).default("pickup"),
  address: z.string().trim().max(200).optional().default(""),
  items: z.array(cartLineSchema).min(1, "Корзина пуста").max(50),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const searchQuerySchema = z.object({
  q: z.string().trim().max(80),
});

export const sanitizeText = (input: string): string =>
  input
    .replace(/[<>]/g, (m) => (m === "<" ? "&lt;" : "&gt;"))
    .replace(/&/g, "&amp;")
    .slice(0, 1000);
