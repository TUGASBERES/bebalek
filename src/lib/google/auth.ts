import { google } from "googleapis";

const READONLY_SCOPES = [
  "https://www.googleapis.com/auth/spreadsheets.readonly",
  "https://www.googleapis.com/auth/drive.readonly",
];

function normalizePrivateKey(raw?: string) {
  if (!raw) return "";
  let value = raw.trim();

  // Supports pasting either the private_key value or, accidentally, the whole JSON credential.
  if (value.startsWith("{")) {
    try {
      const parsed = JSON.parse(value) as { private_key?: string };
      value = parsed.private_key ?? value;
    } catch {
      // Keep the raw value; GoogleAuth will surface a useful credential error.
    }
  }

  if (value.startsWith('"') && value.endsWith('"')) {
    try {
      value = JSON.parse(value) as string;
    } catch {
      value = value.slice(1, -1);
    }
  }

  return value.replace(/\\n/g, "\n");
}

export function getGoogleCmsConfig() {
  return {
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() ?? "",
    privateKey: normalizePrivateKey(process.env.GOOGLE_PRIVATE_KEY),
    spreadsheetId: process.env.GOOGLE_MASTER_SHEET_ID?.trim() ?? "",
    driveRootFolderId: process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID?.trim() ?? "",
  };
}

export function getGoogleAuth() {
  const config = getGoogleCmsConfig();
  if (!config.email) throw new Error("GOOGLE_SERVICE_ACCOUNT_EMAIL belum diatur.");
  if (!config.privateKey) throw new Error("GOOGLE_PRIVATE_KEY belum diatur.");

  return new google.auth.GoogleAuth({
    credentials: {
      client_email: config.email,
      private_key: config.privateKey,
    },
    scopes: READONLY_SCOPES,
  });
}
