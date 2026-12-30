import { PrismaClient } from "@prisma/client";

// Reuse one client, otherwise dev hot-reload opens a new one on every change.
const store = globalThis as unknown as { prisma?: PrismaClient };
export const db = (store.prisma ??= new PrismaClient());
