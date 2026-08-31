import { prisma } from "@/lib/prisma";
import type { AuthRepository } from "./service";

export const prismaAuthRepository: AuthRepository = {
  async findByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, phone: true, passwordHash: true, status: true, role: true },
    });
  },
  async findByPhone(phone) {
    return prisma.user.findUnique({
      where: { phone },
      select: { id: true, email: true, phone: true, passwordHash: true, status: true, role: true },
    });
  },
  async createCustomer(input) {
    return prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone,
        passwordHash: input.passwordHash,
        role: input.role,
        status: input.status,
      },
      select: { id: true, email: true },
    });
  },
};
