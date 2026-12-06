import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ data: [] });
}

export async function POST() {
  return NextResponse.json({ id: `banner-${Date.now()}`, active: true }, { status: 201 });
}
