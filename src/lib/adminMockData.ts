export type AdminOrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Packed"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export interface AdminOrder {
  id: string;
  customerName: string;
  customerEmail: string;
  dateISO: string;
  amount: number;
  status: AdminOrderStatus;
  itemCount: number;
  city: string;
}

export interface AdminProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  sales: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  status: "active" | "blocked";
  totalOrders: number;
  totalSpend: number;
}

export const ADMIN_ORDER_STATUSES: AdminOrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Packed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export const ADMIN_ORDERS: AdminOrder[] = [
  { id: "OC-7H2K9P1D", customerName: "Riya Sharma", customerEmail: "riya@demo.com", dateISO: "2026-05-26", amount: 5698, status: "Shipped", itemCount: 2, city: "Jaipur" },
  { id: "OC-3Q8M1Z6A", customerName: "Aman Gupta", customerEmail: "aman@demo.com", dateISO: "2026-05-27", amount: 1799, status: "Pending", itemCount: 1, city: "Mumbai" },
  { id: "OC-9L4N2D8S", customerName: "Neha Jain", customerEmail: "neha@demo.com", dateISO: "2026-05-20", amount: 4899, status: "Delivered", itemCount: 2, city: "Delhi" },
  { id: "OC-4T6Y1W0Q", customerName: "Kabir Mehta", customerEmail: "kabir@demo.com", dateISO: "2026-05-23", amount: 2299, status: "Packed", itemCount: 1, city: "Pune" },
  { id: "OC-5M2P7R4V", customerName: "Sara Khan", customerEmail: "sara@demo.com", dateISO: "2026-05-21", amount: 1299, status: "Cancelled", itemCount: 1, city: "Bengaluru" },
  { id: "OC-2B8X3H7N", customerName: "Vikram Arora", customerEmail: "vikram@demo.com", dateISO: "2026-05-22", amount: 3899, status: "Processing", itemCount: 2, city: "Ahmedabad" },
  { id: "OC-6C1J9K5L", customerName: "Diya Sharma", customerEmail: "diya@demo.com", dateISO: "2026-05-24", amount: 2599, status: "Confirmed", itemCount: 1, city: "Indore" },
];

export const ADMIN_PRODUCTS: AdminProduct[] = [
  { id: "P-101", name: "Artisan Table Lamp Classic", category: "Lamps", price: 2499, stock: 14, image: "/products/lamps/table-lamps/1.jpg", sales: 42 },
  { id: "P-102", name: "Minimal Geometric Clock", category: "Decor", price: 1799, stock: 26, image: "/products/home-decor/decorative-pieces/1.jpg", sales: 58 },
  { id: "P-103", name: "Walnut Wall Triptych", category: "Wall Art", price: 3199, stock: 8, image: "/products/temples/mandir-designs/2.jpg", sales: 31 },
  { id: "P-104", name: "Temple Bell Wooden Frame", category: "Temples", price: 2899, stock: 11, image: "/products/temples/mandir-designs/3.jpg", sales: 27 },
  { id: "P-105", name: "Premium Photo Frame Set", category: "Frames", price: 1499, stock: 33, image: "/products/photo-frames/family-photo-frames/1.jpg", sales: 74 },
];

export const ADMIN_USERS: AdminUser[] = [
  { id: "U-101", name: "Riya Sharma", email: "riya@demo.com", status: "active", totalOrders: 6, totalSpend: 18499 },
  { id: "U-102", name: "Aman Gupta", email: "aman@demo.com", status: "active", totalOrders: 3, totalSpend: 7497 },
  { id: "U-103", name: "Neha Jain", email: "neha@demo.com", status: "blocked", totalOrders: 2, totalSpend: 9198 },
  { id: "U-104", name: "Kabir Mehta", email: "kabir@demo.com", status: "active", totalOrders: 4, totalSpend: 10299 },
];

export const MONTHLY_REVENUE = [
  { month: "Jan", revenue: 94000, orders: 63 },
  { month: "Feb", revenue: 101000, orders: 69 },
  { month: "Mar", revenue: 98000, orders: 65 },
  { month: "Apr", revenue: 121000, orders: 82 },
  { month: "May", revenue: 136000, orders: 91 },
  { month: "Jun", revenue: 149000, orders: 98 },
];

