import { PrismaClient } from '@prisma/client';

/**
 * Prisma Client Singleton
 * * This ensures we only have one instance of PrismaClient
 * throughout the application lifecycle, preventing connection pool exhaustion.
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

/**
 * Helper function to handle Prisma errors
 * Translates database codes into human-readable messages.
 */
export function handlePrismaError(error: any): string {
  const errorMap: Record<string, string> = {
    P2002: 'A record with this information already exists.',
    P2025: 'Record not found.',
    P2003: 'Invalid reference to related record.',
  };

  return errorMap[error.code] || 'Database operation failed. Please try again.';
}

/**
 * Disconnect Prisma client
 * Useful for cleanup in tests or manual script terminations.
 */
export async function disconnectPrisma() {
  await prisma.$disconnect();
}