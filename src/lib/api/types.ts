export type Role = "account_holder" | "operator" | "administrator";
export type OrderStatus = "uploaded" | "awaiting_payment" | "paid" | "printing" | "ready_for_collection" | "collected" | "expired";
export interface User { user_id: string; full_name: string; role: Role; must_change_password?: boolean }
export interface Tokens { access_token: string; refresh_token: string }
export interface OrderRow { order_id: string; status: OrderStatus; payment_status: "unpaid" | "paid"; contact_name: string | null; contact_phone: string | null; item_count: number; total: string; created_at: string }
export interface Item { item_id: string; original_filename: string; page_count: number; printed: boolean; line_price: string; settings: Record<string, string | number> }
export interface Order { order_id: string; status: OrderStatus; payment_status: "unpaid" | "paid"; items: Item[]; pricing: { currency: string; total: string }; contact?: { name?: string; phone?: string } }
export interface Printer { printer_id: string; name: string; status: string }
export interface PrintJob { item_id: string; flagged_settings: { setting: string; value: string; reason: string }[] }
