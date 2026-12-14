import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__zeovusPrisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__zeovusPrisma = prisma;
}

export async function testDatabaseConnection(timeoutMs = 3000) {
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error(`Database check timed out after ${timeoutMs}ms`)), timeoutMs)
  );
  const pingPromise = prisma.$queryRaw`SELECT 1`;
  await Promise.race([pingPromise, timeoutPromise]);
  return true;
}
