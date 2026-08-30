import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getGoogleConnectionStatus } from "@/lib/google/status";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const connection = await getGoogleConnectionStatus();
  if (!connection.sheets.connected || !connection.drive.connected) {
    return NextResponse.json({
      error: "Google Sheets/Drive belum terhubung. Periksa API, sharing service account, dan Environment Variables.",
      connection,
    }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "DATABASE_URL belum diatur." }, { status: 503 });
  }

  const { syncGoogleCms } = await import("@/lib/google/sync");
  const result = await syncGoogleCms();
  return NextResponse.json(result, { status: result.status === "FAILED" ? 500 : 200 });
}
