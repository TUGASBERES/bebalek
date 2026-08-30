import { google } from "googleapis";
import { getGoogleAuth, getGoogleCmsConfig } from "./auth";

export async function getDriveRootInfo() {
  const { driveRootFolderId } = getGoogleCmsConfig();
  if (!driveRootFolderId) throw new Error("GOOGLE_DRIVE_ROOT_FOLDER_ID belum diatur.");

  const drive = google.drive({ version: "v3", auth: getGoogleAuth() });
  const response = await drive.files.get({
    fileId: driveRootFolderId,
    fields: "id,name,mimeType,trashed",
    supportsAllDrives: true,
  });

  if (response.data.trashed) throw new Error("Folder Google Drive Bebalek berada di Trash.");
  return {
    id: response.data.id ?? driveRootFolderId,
    name: response.data.name ?? "BEBALEK",
    mimeType: response.data.mimeType ?? "",
  };
}

export async function getDriveFile(fileId: string) {
  const drive = google.drive({ version: "v3", auth: getGoogleAuth() });
  const metadata = await drive.files.get({
    fileId,
    fields: "id,name,mimeType,size,modifiedTime,trashed",
    supportsAllDrives: true,
  });
  if (metadata.data.trashed) throw new Error("File Google Drive sudah berada di Trash.");

  const media = await drive.files.get(
    { fileId, alt: "media", supportsAllDrives: true },
    { responseType: "arraybuffer" },
  );

  return {
    data: new Uint8Array(media.data as ArrayBuffer),
    name: metadata.data.name ?? fileId,
    mimeType: metadata.data.mimeType ?? "application/octet-stream",
    modifiedTime: metadata.data.modifiedTime ?? undefined,
  };
}
