export const googleCmsConfig = {
  serviceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ?? "",
  privateKey: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n") ?? "",
  masterSheetId: process.env.GOOGLE_MASTER_SHEET_ID ?? "",
  driveRootFolderId: process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID ?? "",
};

export function isGoogleCmsConfigured() {
  return Boolean(
    googleCmsConfig.serviceAccountEmail &&
      googleCmsConfig.privateKey &&
      googleCmsConfig.masterSheetId &&
      googleCmsConfig.driveRootFolderId,
  );
}
