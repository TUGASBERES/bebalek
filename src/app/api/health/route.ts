import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    ok: true,
    service: "bebalek-v2",
    timestamp: new Date().toISOString(),
  });
}
