import { Vendor } from "@/types";

export const ADMIN_STATS = {
  gmv: 45_800_000,
  gmvGrowth: 18.2,
  orders: 1_247,
  ordersGrowth: 22.1,
  vendors: 38,
  vendorsGrowth: 5,
  users: 8_420,
  usersGrowth: 31.4,
  commissionRevenue: 3_664_000,
};

export type AdminProductStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface AdminProduct {
  id: string;
  name: string;
  vendor: string;
  category: string;
  price: number;
  createdAt: string;
  status: AdminProductStatus;
}

export const ADMIN_PRODUCTS_PENDING: AdminProduct[] = [
  {
    id: "p1",
    name: "Climatiseur Midea 1.5 CV Inverter",
    vendor: "ElectroAbidjan",
    category: "Electromenager",
    price: 285_000,
    createdAt: "2026-05-26T09:15:00Z",
    status: "PENDING",
  },
  {
    id: "p2",
    name: "Sac a dos Laptop 15 pouces imperméable",
    vendor: "AfroBags CI",
    category: "Mode & Accessoires",
    price: 18_500,
    createdAt: "2026-05-26T11:30:00Z",
    status: "PENDING",
  },
  {
    id: "p3",
    name: "Huile de palme rouge bio 5L",
    vendor: "NaturesCote",
    category: "Alimentation",
    price: 7_200,
    createdAt: "2026-05-27T07:45:00Z",
    status: "PENDING",
  },
  {
    id: "p4",
    name: "Smartphone Itel A70 4G",
    vendor: "TechShopCI",
    category: "Electronique",
    price: 52_000,
    createdAt: "2026-05-27T08:00:00Z",
    status: "PENDING",
  },
  {
    id: "p5",
    name: "Chaise de bureau ergonomique mesh",
    vendor: "MeublesPro",
    category: "Maison & Bureau",
    price: 95_000,
    createdAt: "2026-05-27T10:20:00Z",
    status: "PENDING",
  },
  {
    id: "p6",
    name: "Casque audio Sony WH-1000XM5",
    vendor: "TechShopCI",
    category: "Electronique",
    price: 198_000,
    createdAt: "2026-05-25T14:00:00Z",
    status: "APPROVED",
  },
  {
    id: "p7",
    name: "Savon de Marseille naturel 300g",
    vendor: "NaturesCote",
    category: "Beaute & Sante",
    price: 2_500,
    createdAt: "2026-05-24T09:30:00Z",
    status: "APPROVED",
  },
  {
    id: "p8",
    name: 'Televiseur Samsung 43" 4K',
    vendor: "ElectroAbidjan",
    category: "Electronique",
    price: 320_000,
    createdAt: "2026-05-23T16:00:00Z",
    status: "REJECTED",
  },
];

export type AdminUserRole = "USER" | "VENDOR" | "ADMIN";
export type AdminUserStatus = "ACTIVE" | "SUSPENDED";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: AdminUserRole;
  createdAt: string;
  ordersCount: number;
  status: AdminUserStatus;
}

export const ADMIN_USERS: AdminUser[] = [
  {
    id: "u1",
    name: "Kouassi Jean-Baptiste",
    email: "jb.kouassi@gmail.com",
    phone: "+225 07 12 34 56",
    role: "USER",
    createdAt: "2026-01-15T08:00:00Z",
    ordersCount: 12,
    status: "ACTIVE",
  },
  {
    id: "u2",
    name: "Adjo Marie-Claire",
    email: "mc.adjo@yahoo.fr",
    phone: "+225 05 98 76 54",
    role: "USER",
    createdAt: "2026-02-03T10:30:00Z",
    ordersCount: 5,
    status: "ACTIVE",
  },
  {
    id: "u3",
    name: "Kone Ibrahim",
    email: "ibrahim.kone@hotmail.com",
    phone: "+225 01 23 45 67",
    role: "VENDOR",
    createdAt: "2026-01-20T09:15:00Z",
    ordersCount: 0,
    status: "ACTIVE",
  },
  {
    id: "u4",
    name: "Bamba Fatou",
    email: "fatou.bamba@gmail.com",
    phone: "+225 07 55 66 77",
    role: "USER",
    createdAt: "2026-03-10T14:00:00Z",
    ordersCount: 8,
    status: "SUSPENDED",
  },
  {
    id: "u5",
    name: "Yao Celestin",
    email: "yao.celestin@gmail.com",
    phone: "+225 05 11 22 33",
    role: "VENDOR",
    createdAt: "2026-01-05T07:30:00Z",
    ordersCount: 0,
    status: "ACTIVE",
  },
  {
    id: "u6",
    name: "Diallo Aminata",
    email: "aminata.diallo@orange.ci",
    phone: "+225 07 44 55 66",
    role: "USER",
    createdAt: "2026-04-18T11:45:00Z",
    ordersCount: 3,
    status: "ACTIVE",
  },
  {
    id: "u7",
    name: "N'Goran Serge",
    email: "serge.ngoran@gmail.com",
    phone: "+225 01 77 88 99",
    role: "USER",
    createdAt: "2026-05-01T09:00:00Z",
    ordersCount: 1,
    status: "ACTIVE",
  },
  {
    id: "u8",
    name: "Ouedraogo Paul",
    email: "paul.ouedraogo@gmail.com",
    phone: "+225 05 22 33 44",
    role: "ADMIN",
    createdAt: "2025-12-01T08:00:00Z",
    ordersCount: 0,
    status: "ACTIVE",
  },
];

export const ADMIN_VENDORS: Vendor[] = [
  {
    id: "v1",
    shopName: "TechShopCI",
    email: "contact@techshopci.com",
    phone: "+225 27 20 00 11",
    status: "VALIDATED",
    commission: 8,
    totalRevenue: 12_450_000,
    productCount: 48,
    createdAt: "2025-12-15T08:00:00Z",
  },
  {
    id: "v2",
    shopName: "ElectroAbidjan",
    email: "info@electroabidjan.ci",
    phone: "+225 27 21 33 44",
    status: "VALIDATED",
    commission: 10,
    totalRevenue: 8_720_000,
    productCount: 32,
    createdAt: "2026-01-10T09:00:00Z",
  },
  {
    id: "v3",
    shopName: "AfroBags CI",
    email: "afrobags@gmail.com",
    phone: "+225 07 88 99 00",
    status: "PENDING",
    commission: 12,
    totalRevenue: 0,
    productCount: 3,
    createdAt: "2026-05-20T14:00:00Z",
  },
  {
    id: "v4",
    shopName: "NaturesCote",
    email: "naturescote@gmail.com",
    phone: "+225 05 33 44 55",
    status: "SUSPENDED",
    commission: 8,
    totalRevenue: 1_250_000,
    productCount: 15,
    createdAt: "2026-02-01T10:00:00Z",
  },
  {
    id: "v5",
    shopName: "MeublesPro",
    email: "meubles.pro@orange.ci",
    phone: "+225 27 30 55 66",
    status: "PENDING",
    commission: 12,
    totalRevenue: 0,
    productCount: 7,
    createdAt: "2026-05-25T08:30:00Z",
  },
];

export const TOP_VENDORS = [
  { shopName: "TechShopCI", gmv: 12_450_000, orders: 487, commission: 996_000 },
  { shopName: "ElectroAbidjan", gmv: 8_720_000, orders: 312, commission: 872_000 },
  { shopName: "ModeCI", gmv: 6_340_000, orders: 198, commission: 507_200 },
  { shopName: "NaturesCote", gmv: 4_120_000, orders: 143, commission: 329_600 },
  { shopName: "AfroBags CI", gmv: 2_890_000, orders: 107, commission: 346_800 },
];

export const ORDER_STATUS_COUNTS = [
  { label: "Confirme", count: 312, color: "bg-blue-500" },
  { label: "En preparation", count: 198, color: "bg-yellow-500" },
  { label: "Expedie", count: 276, color: "bg-purple-500" },
  { label: "Livre", count: 389, color: "bg-green-500" },
  { label: "Annule", count: 57, color: "bg-red-400" },
  { label: "Retour", count: 15, color: "bg-gray-400" },
];
