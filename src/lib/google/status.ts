import { getGoogleCmsConfig } from "./auth";
import { getDriveRootInfo } from "./drive";
import { getSpreadsheetInfo } from "./sheets";

export type GoogleConnectionStatus = {
  sheets: { configured: boolean; connected: boolean; detail: string };
  drive: { configured: boolean; connected: boolean; detail: string };
};

export async function getGoogleConnectionStatus(): Promise<GoogleConnectionStatus> {
  const config = getGoogleCmsConfig();
  const credentialConfigured = Boolean(config.email && config.privateKey);

  const sheetsConfigured = credentialConfigured && Boolean(config.spreadsheetId);
  const driveConfigured = credentialConfigured && Boolean(config.driveRootFolderId);

  const [sheetResult, driveResult] = await Promise.allSettled([
    sheetsConfigured ? getSpreadsheetInfo() : Promise.reject(new Error("Konfigurasi belum lengkap")),
    driveConfigured ? getDriveRootInfo() : Promise.reject(new Error("Konfigurasi belum lengkap")),
  ]);

  return {
    sheets: {
      configured: sheetsConfigured,
      connected: sheetResult.status === "fulfilled",
      detail:
        sheetResult.status === "fulfilled"
          ? `${sheetResult.value.title} · ${sheetResult.value.sheetNames.length} sheet`
          : sheetsConfigured
            ? sheetResult.reason instanceof Error ? sheetResult.reason.message : "Koneksi gagal"
            : "Environment variable belum lengkap",
    },
    drive: {
      configured: driveConfigured,
      connected: driveResult.status === "fulfilled",
      detail:
        driveResult.status === "fulfilled"
          ? driveResult.value.name
          : driveConfigured
            ? driveResult.reason instanceof Error ? driveResult.reason.message : "Koneksi gagal"
            : "Environment variable belum lengkap",
    },
  };
}
