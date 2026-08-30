import { NextResponse } from "next/server";
import { getDriveFile } from "@/lib/google/drive";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ fileId: string }> }) {
  try {
    const { fileId } = await context.params;
    if (!/^[A-Za-z0-9_-]{10,}$/.test(fileId)) {
      return NextResponse.json({ error: "Invalid Google Drive file ID" }, { status: 400 });
    }
    const file = await getDriveFile(fileId);
    return new Response(file.data, {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(file.name)}`,
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
        ...(file.modifiedTime ? { "Last-Modified": new Date(file.modifiedTime).toUTCString() } : {}),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Google Drive file unavailable";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}
