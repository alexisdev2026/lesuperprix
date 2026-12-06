import { NextResponse } from "next/server";

const MOCK_CATEGORIES = [
  { id: "cat-1", name: "Électronique",    slug: "electronique",    icon: "📱" },
  { id: "cat-2", name: "Mode & Beauté",   slug: "mode-beaute",     icon: "👗" },
  { id: "cat-3", name: "Maison & Jardin", slug: "maison-jardin",   icon: "🏠" },
  { id: "cat-4", name: "Alimentation",    slug: "alimentation",    icon: "🛒" },
  { id: "cat-5", name: "Sport & Loisirs", slug: "sport-loisirs",   icon: "⚽" },
  { id: "cat-6", name: "Auto & Moto",     slug: "auto-moto",       icon: "🚗" },
];

export async function GET() {
  return NextResponse.json({ data: MOCK_CATEGORIES });
}

export async function POST() {
  return NextResponse.json({ id: `cat-${Date.now()}` }, { status: 201 });
}
