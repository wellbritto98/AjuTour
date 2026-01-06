import { db } from "./db";
import type { Budget, ID } from "../domain/models";

export async function listBudgets(): Promise<Budget[]> {
  return db.budgets.orderBy("updatedAt").reverse().toArray();
}

export async function getBudget(id: ID): Promise<Budget | undefined> {
  return db.budgets.get(id);
}

export async function upsertBudget(input: Omit<Budget, "createdAt" | "updatedAt"> & Partial<Pick<Budget, "createdAt">>): Promise<void> {
  const now = new Date().toISOString();
  const existing = await db.budgets.get(input.id);
  const createdAt = existing?.createdAt ?? input.createdAt ?? now;
  await db.budgets.put({ ...existing, ...input, createdAt, updatedAt: now });
}

export async function deleteBudget(id: ID): Promise<void> {
  await db.budgets.delete(id);
}

