import { PrismaClient } from "@prisma/client";

// Mencegah terlalu banyak koneksi Prisma saat hot-reload di dev,
// dan juga membantu di lingkungan serverless Vercel.
const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
