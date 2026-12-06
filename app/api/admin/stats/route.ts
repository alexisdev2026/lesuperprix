import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    gmv: 4_850_000,
    gmvGrowth: 12.5,
    orders: 134,
    ordersGrowth: 8.3,
    vendors: 23,
    vendorsGrowth: 4.0,
    users: 512,
    usersGrowth: 21.7,
    commissionRevenue: 242_500,
    pendingVendors: 3,
    topVendors: [
      { shopName: "Électro Abidjan", gmv: 1_200_000, orders: 34, commission: 60_000 },
      { shopName: "Mode Cocody",     gmv: 980_000,   orders: 28, commission: 49_000 },
      { shopName: "Maison Plateau",  gmv: 760_000,   orders: 19, commission: 38_000 },
    ],
    orderStatusCounts: [
      { label: "En attente",    count: 18, color: "#6b7280" },
      { label: "Confirmée",     count: 32, color: "#3b82f6" },
      { label: "En prépa.",     count: 24, color: "#f59e0b" },
      { label: "En livraison",  count: 15, color: "#1A3A5C" },
      { label: "Livrée",        count: 42, color: "#16a34a" },
      { label: "Annulée",       count: 3,  color: "#dc2626" },
    ],
  });
}
