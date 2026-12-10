import 'dotenv/config';
import { neonConfig } from '@neondatabase/serverless';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '@prisma/client';

export const databaseUrl =
  process.env.DATABASE_URL?.trim() || process.env.NEON_DATABASE_URL?.trim() || '';

if (typeof globalThis.WebSocket !== 'undefined') {
  neonConfig.webSocketConstructor = globalThis.WebSocket;
}

declare global {
  var _prismaClient: PrismaClient | undefined;
}

function getPrisma(): PrismaClient {
  if (!databaseUrl) {
    // Thrown on first use instead of at module load so route handlers can
    // answer with a JSON error instead of crashing before their try/catch.
    throw new Error(
      'DATABASE_URL must be configured for Neon PostgreSQL via Prisma.'
    );
  }
  if (!globalThis._prismaClient) {
    const adapter = new PrismaNeon({ connectionString: databaseUrl });
    globalThis._prismaClient = new PrismaClient({ adapter });
  }
  return globalThis._prismaClient;
}

/**
 * Lazily resolved Prisma client. Accessing a property initializes the client on
 * demand, so a misconfigured production environment fails inside the handler
 * (with a readable error) rather than when the route module is imported.
 */
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getPrisma();
    const value = Reflect.get(client, property, client);
    return typeof value === 'function' ? value.bind(client) : value;
  },
  has(_target, property) {
    return property in getPrisma();
  },
});
