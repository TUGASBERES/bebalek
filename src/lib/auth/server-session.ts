import { cookies } from "next/headers";
import { userCookie, verifyUserToken } from "./session";

export async function getUserSession() {
  const store = await cookies();
  return verifyUserToken(store.get(userCookie.name)?.value);
}
