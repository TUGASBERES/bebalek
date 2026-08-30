import { NextResponse } from "next/server";
import { regions } from "@/data/regions";

export function GET() {
  return NextResponse.json({ data: regions });
}
