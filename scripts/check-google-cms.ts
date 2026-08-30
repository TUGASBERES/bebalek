import "dotenv/config";
import { getGoogleConnectionStatus } from "../src/lib/google/status";

const result = await getGoogleConnectionStatus();
console.log(JSON.stringify(result, null, 2));
process.exit(result.sheets.connected && result.drive.connected ? 0 : 1);
