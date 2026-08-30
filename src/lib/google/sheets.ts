import { google } from "googleapis";
import { getGoogleAuth, getGoogleCmsConfig } from "./auth";

export type SheetRow = Record<string, unknown>;

export async function getSpreadsheetInfo() {
  const { spreadsheetId } = getGoogleCmsConfig();
  if (!spreadsheetId) throw new Error("GOOGLE_MASTER_SHEET_ID belum diatur.");

  const sheets = google.sheets({ version: "v4", auth: getGoogleAuth() });
  const response = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "properties.title,sheets.properties.title",
  });

  return {
    title: response.data.properties?.title ?? "Google Sheet",
    sheetNames: (response.data.sheets ?? [])
      .map((item) => item.properties?.title)
      .filter((value): value is string => Boolean(value)),
  };
}

export async function readSheetTable(sheetName: string): Promise<SheetRow[]> {
  const { spreadsheetId } = getGoogleCmsConfig();
  if (!spreadsheetId) throw new Error("GOOGLE_MASTER_SHEET_ID belum diatur.");

  const sheets = google.sheets({ version: "v4", auth: getGoogleAuth() });
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    // The Bebalek template uses row 1 = title, row 2 = description, row 3 = headers.
    range: `'${sheetName.replaceAll("'", "''")}'!A3:AZ`,
    valueRenderOption: "UNFORMATTED_VALUE",
    dateTimeRenderOption: "FORMATTED_STRING",
  });

  const values = response.data.values ?? [];
  if (!values.length) return [];

  const headers = (values[0] ?? []).map((header) => String(header ?? "").trim());
  return values.slice(1).flatMap((row) => {
    if (!row.some((value) => value !== "" && value !== null && value !== undefined)) return [];
    const object: SheetRow = {};
    headers.forEach((header, index) => {
      if (header) object[header] = row[index] ?? "";
    });
    return [object];
  });
}
