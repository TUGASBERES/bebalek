import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getUserSession } from "./server-session";

const currentUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  emailVerifiedAt: true,
  phoneVerifiedAt: true,
  role: true,
  status: true,
  createdAt: true,
} as const;

export async function getCurrentUser() {
  const session = await getUserSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({ where: { id: session.userId }, select: currentUserSelect });
  if (!user || user.status !== "ACTIVE" || user.role !== "CUSTOMER") return null;
  return user;
}

export async function requireCurrentUser(locale: string, returnPath: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/auth/login?return_url=${encodeURIComponent(returnPath)}`);
  return user;
}
