import type { Adjustment, BudgetItem } from "./models";

export function calcItemsSubtotal(items: BudgetItem[]): number {
  return items.reduce((acc, it) => {
    const qty = Number.isFinite(it.quantity) ? it.quantity : 0;
    const unit = Number.isFinite(it.unitPrice) ? it.unitPrice : 0;
    return acc + Math.max(0, qty) * Math.max(0, unit);
  }, 0);
}

export function calcAdjustmentAmount(subtotal: number, adj: Adjustment): number {
  const base = Number.isFinite(subtotal) ? subtotal : 0;
  const value = Number.isFinite(adj.value) ? adj.value : 0;
  if (adj.mode === "percent") {
    return base * (Math.max(0, value) / 100);
  }
  return Math.max(0, value);
}

export function calcTotal(subtotal: number, discount: Adjustment, surcharge: Adjustment): {
  subtotal: number;
  discountAmount: number;
  surchargeAmount: number;
  total: number;
} {
  const sub = Math.max(0, Number.isFinite(subtotal) ? subtotal : 0);
  const disc = Math.min(sub, calcAdjustmentAmount(sub, discount));
  const sur = calcAdjustmentAmount(sub, surcharge);
  const total = Math.max(0, sub - disc + sur);
  return { subtotal: sub, discountAmount: disc, surchargeAmount: sur, total };
}

