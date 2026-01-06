import { db } from "./db";
import type { Client, ID } from "../domain/models";

export async function listClients(): Promise<Client[]> {
  return db.clients.orderBy("name").toArray();
}

export async function getClient(id: ID): Promise<Client | undefined> {
  return db.clients.get(id);
}

export async function upsertClient(input: Omit<Client, "createdAt" | "updatedAt"> & Partial<Pick<Client, "createdAt">>): Promise<void> {
  const now = new Date().toISOString();
  const existing = await db.clients.get(input.id);
  const createdAt = existing?.createdAt ?? input.createdAt ?? now;
  await db.clients.put({ ...existing, ...input, createdAt, updatedAt: now });
}

export async function deleteClient(id: ID): Promise<void> {
  await db.clients.delete(id);
}

