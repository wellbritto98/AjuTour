import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { addDays, format } from "date-fns";
import type { AppSettings, Budget, Client } from "./models";
import { calcItemsSubtotal, calcTotal } from "./calcs";
import { formatBRL } from "../lib/money";

function safeText(value: string | undefined | null): string {
  return (value ?? "").toString().trim();
}

export function downloadBudgetPdf(params: {
  budget: Budget;
  client: Client;
  settings: AppSettings;
}): void {
  const { budget, client, settings } = params;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const marginX = 40;
  let cursorY = 44;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(safeText(settings.businessName) || "Seu negócio", marginX, cursorY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  cursorY += 16;

  const contactLine = [safeText(settings.businessPhone), safeText(settings.businessEmail)]
    .filter(Boolean)
    .join(" • ");
  if (contactLine) {
    doc.text(contactLine, marginX, cursorY);
    cursorY += 14;
  }

  const date = budget.date ? new Date(budget.date) : new Date();
  const validity = Number.isFinite(budget.validityDays) ? budget.validityDays : 0;
  const validUntil = addDays(date, Math.max(0, validity));

  doc.setDrawColor(200);
  doc.line(marginX, cursorY + 6, 555, cursorY + 6);
  cursorY += 22;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Orçamento", marginX, cursorY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  cursorY += 16;
  doc.text(`Cliente: ${safeText(client.name)}`, marginX, cursorY);
  cursorY += 14;
  doc.text(`Data: ${format(date, "dd/MM/yyyy")}`, marginX, cursorY);
  cursorY += 14;
  doc.text(`Validade: ${Math.max(0, validity)} dias (até ${format(validUntil, "dd/MM/yyyy")})`, marginX, cursorY);
  cursorY += 14;
  if (budget.deliveryTime?.trim()) {
    doc.text(`Prazo de entrega: ${safeText(budget.deliveryTime)}`, marginX, cursorY);
    cursorY += 14;
  }

  if (client.phone?.trim() || client.email?.trim()) {
    const clientContact = [safeText(client.phone), safeText(client.email)].filter(Boolean).join(" • ");
    doc.text(`Contato: ${clientContact}`, marginX, cursorY);
    cursorY += 14;
  }

  const tableY = cursorY + 6;
  const items = budget.items ?? [];
  autoTable(doc, {
    startY: tableY,
    head: [["Descrição", "Qtd", "Vlr Unit.", "Subtotal"]],
    body: items.map((it) => [
      safeText(it.description),
      String(it.quantity ?? 0),
      formatBRL(it.unitPrice ?? 0),
      formatBRL((it.quantity ?? 0) * (it.unitPrice ?? 0))
    ]),
    styles: { fontSize: 10, cellPadding: 6 },
    headStyles: { fillColor: [17, 26, 46] },
    columnStyles: {
      0: { cellWidth: 280 },
      1: { halign: "right", cellWidth: 60 },
      2: { halign: "right", cellWidth: 90 },
      3: { halign: "right", cellWidth: 90 }
    }
  });

  const afterTableY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? tableY;
  const subtotal = calcItemsSubtotal(items);
  const totals = calcTotal(subtotal, budget.discount, budget.surcharge);

  let totalsY = afterTableY + 18;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  const line = (label: string, value: string, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.text(label, marginX, totalsY);
    doc.text(value, 555, totalsY, { align: "right" });
    totalsY += 14;
  };

  line("Subtotal", formatBRL(totals.subtotal));
  line("Desconto", `- ${formatBRL(totals.discountAmount)}`);
  line("Acréscimo", `+ ${formatBRL(totals.surchargeAmount)}`);
  totalsY += 4;
  doc.line(marginX, totalsY, 555, totalsY);
  totalsY += 14;
  line("Total", formatBRL(totals.total), true);

  const notes: string[] = [];
  if (budget.notes?.trim()) notes.push(`Observações do orçamento: ${safeText(budget.notes)}`);
  if (client.notes?.trim()) notes.push(`Observações do cliente: ${safeText(client.notes)}`);

  if (notes.length) {
    totalsY += 10;
    doc.setFont("helvetica", "bold");
    doc.text("Observações", marginX, totalsY);
    totalsY += 14;
    doc.setFont("helvetica", "normal");
    const text = notes.join("\n\n");
    const wrapped = doc.splitTextToSize(text, 515);
    doc.text(wrapped, marginX, totalsY);
  }

  doc.save(`orcamento-${budget.id}.pdf`);
}

