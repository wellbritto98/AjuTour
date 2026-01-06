import Dexie, { type Table } from "dexie";
import type { AppSettings, Budget, Client } from "../domain/models";

export class GOSDatabase extends Dexie {
  clients!: Table<Client, string>;
  budgets!: Table<Budget, string>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super("gos_db");
    this.version(1).stores({
      clients: "id, name, createdAt, updatedAt",
      budgets: "id, clientId, date, status, updatedAt",
      settings: "id, updatedAt"
    });
  }
}

export const db = new GOSDatabase();

export async function ensureDefaultSettings(): Promise<AppSettings> {
  const existing = await db.settings.get("default");
  if (existing) return existing;

  const now = new Date().toISOString();
  const created: AppSettings = {
    id: "default",
    businessName: "Seu negócio",
    businessPhone: "",
    businessEmail: "",
    updatedAt: now
  };
  await db.settings.put(created);
  return created;
}

