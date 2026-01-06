export type ID = string;

export type BudgetStatus = "draft" | "final";

export type AdjustmentMode = "percent" | "fixed";

export type Adjustment = {
  mode: AdjustmentMode;
  value: number; // percent (0-100) ou valor fixo em reais
};

export type Client = {
  id: ID;
  name: string;
  phone?: string;
  email?: string;
  notes?: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

export type BudgetItem = {
  id: ID;
  description: string;
  quantity: number;
  unitPrice: number;
};

export type Budget = {
  id: ID;
  clientId: ID;
  date: string; // ISO (yyyy-mm-dd)
  validityDays: number;
  deliveryTime?: string;
  notes?: string;
  items: BudgetItem[];
  discount: Adjustment;
  surcharge: Adjustment;
  status: BudgetStatus;
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

export type AppSettings = {
  id: "default";
  businessName: string;
  businessPhone?: string;
  businessEmail?: string;
  updatedAt: string; // ISO
};

