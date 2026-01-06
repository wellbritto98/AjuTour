import { PictureAsPdf, Save } from "@mui/icons-material";
import {
  Alert,
  Button,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BudgetItemsEditor } from "../components/BudgetItemsEditor";
import { SectionCard } from "../components/SectionCard";
import { calcItemsSubtotal, calcTotal } from "../domain/calcs";
import type { AdjustmentMode, Budget, BudgetItem, Client } from "../domain/models";
import { downloadBudgetPdf } from "../domain/pdf";
import { ensureDefaultSettings } from "../lib/db";
import { formatBRL, toNumberOrZero } from "../lib/money";
import { getBudget, upsertBudget } from "../lib/repoBudgets";
import { getClient, listClients } from "../lib/repoClients";

type Mode = "new" | "edit";

function todayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function newBudget(): Budget {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    clientId: "",
    date: todayISO(),
    validityDays: 7,
    deliveryTime: "",
    notes: "",
    items: [],
    discount: { mode: "fixed", value: 0 },
    surcharge: { mode: "fixed", value: 0 },
    status: "draft",
    createdAt: now,
    updatedAt: now
  };
}

export function BudgetEditorPage(props: { mode: Mode }) {
  const { mode } = props;
  const params = useParams();
  const navigate = useNavigate();

  const budgetId = mode === "edit" ? params.id : undefined;
  const [error, setError] = useState<string | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [budget, setBudget] = useState<Budget>(() => newBudget());
  const [loading, setLoading] = useState(mode === "edit");

  useEffect(() => {
    listClients()
      .then(setClients)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Falha ao carregar clientes"));
  }, []);

  useEffect(() => {
    if (mode !== "edit") return;
    if (!budgetId) return;
    setLoading(true);
    getBudget(budgetId)
      .then((b) => {
        if (!b) {
          setError("Orçamento não encontrado.");
          return;
        }
        setError(null);
        setBudget(b);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Falha ao carregar orçamento"))
      .finally(() => setLoading(false));
  }, [mode, budgetId]);

  const subtotal = useMemo(() => calcItemsSubtotal(budget.items ?? []), [budget.items]);
  const totals = useMemo(() => calcTotal(subtotal, budget.discount, budget.surcharge), [subtotal, budget.discount, budget.surcharge]);

  const selectedClient = useMemo(
    () => clients.find((c) => c.id === budget.clientId),
    [clients, budget.clientId]
  );

  function setAdjustment(kind: "discount" | "surcharge", patch: Partial<{ mode: AdjustmentMode; value: number }>) {
    setBudget((prev) => ({
      ...prev,
      [kind]: { ...prev[kind], ...patch }
    }));
  }

  function normalizeItems(items: BudgetItem[]): BudgetItem[] {
    return items.map((it) => ({
      ...it,
      description: it.description ?? "",
      quantity: Math.max(0, toNumberOrZero(it.quantity)),
      unitPrice: Math.max(0, toNumberOrZero(it.unitPrice))
    }));
  }

  async function handleSave(nextStatus?: Budget["status"]) {
    if (!budget.clientId) {
      setError("Selecione um cliente.");
      return;
    }
    setError(null);
    const toSave: Budget = {
      ...budget,
      status: nextStatus ?? budget.status,
      items: normalizeItems(budget.items ?? [])
    };
    await upsertBudget(toSave);
    setBudget(toSave);
    if (mode === "new") {
      navigate(`/orcamentos/${toSave.id}/editar`, { replace: true });
    }
  }

  async function handlePdf() {
    if (!budget.clientId) {
      setError("Selecione um cliente para gerar o PDF.");
      return;
    }
    const client = selectedClient ?? (await getClient(budget.clientId));
    if (!client) {
      setError("Cliente não encontrado.");
      return;
    }
    const settings = await ensureDefaultSettings();
    downloadBudgetPdf({ budget, client, settings });
  }

  if (mode === "edit" && !budgetId) {
    return (
      <Stack spacing={2.5}>
        <Alert severity="error">Orçamento inválido.</Alert>
        <Button onClick={() => navigate(-1)} color="inherit">
          Voltar
        </Button>
      </Stack>
    );
  }

  return (
    <Stack spacing={2.5}>
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Stack direction={{ xs: "column", md: "row" }} spacing={2.5} alignItems="stretch">
        <Stack spacing={2.5} sx={{ flex: 1.3 }}>
          <SectionCard
            title={mode === "new" ? "Criação de orçamento" : "Edição de orçamento"}
            subtitle={loading ? "Carregando..." : "Preencha os dados gerais, itens e ajustes financeiros."}
          >
            <Stack spacing={2}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <FormControl fullWidth>
                  <InputLabel id="cliente-label">Cliente</InputLabel>
                  <Select
                    labelId="cliente-label"
                    value={budget.clientId}
                    label="Cliente"
                    onChange={(e) => setBudget((p) => ({ ...p, clientId: String(e.target.value) }))}
                  >
                    {clients.map((c) => (
                      <MenuItem key={c.id} value={c.id}>
                        {c.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  label="Data do orçamento"
                  type="date"
                  value={budget.date}
                  onChange={(e) => setBudget((p) => ({ ...p, date: e.target.value }))}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <FormControl fullWidth>
                  <InputLabel id="validade-label">Validade</InputLabel>
                  <Select
                    labelId="validade-label"
                    value={budget.validityDays}
                    label="Validade"
                    onChange={(e) => setBudget((p) => ({ ...p, validityDays: toNumberOrZero(e.target.value) }))}
                  >
                    {[7, 15, 30].map((d) => (
                      <MenuItem key={d} value={d}>
                        {d} dias
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  label="Prazo de entrega"
                  value={budget.deliveryTime ?? ""}
                  onChange={(e) => setBudget((p) => ({ ...p, deliveryTime: e.target.value }))}
                  placeholder="Ex: 5 dias úteis"
                  fullWidth
                />
              </Stack>

              <TextField
                label="Observações gerais"
                value={budget.notes ?? ""}
                onChange={(e) => setBudget((p) => ({ ...p, notes: e.target.value }))}
                multiline
                minRows={3}
              />
            </Stack>
          </SectionCard>

          <SectionCard title="Itens do orçamento" subtitle="Adicione produtos/serviços com quantidade e valor unitário.">
            <BudgetItemsEditor items={budget.items ?? []} onChange={(items) => setBudget((p) => ({ ...p, items }))} />
          </SectionCard>

          <SectionCard title="Ajustes financeiros" subtitle="Desconto e acréscimo podem ser percentual ou valor fixo.">
            <Stack spacing={2}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <FormControl fullWidth>
                  <InputLabel id="desconto-modo">Desconto</InputLabel>
                  <Select
                    labelId="desconto-modo"
                    value={budget.discount.mode}
                    label="Desconto"
                    onChange={(e) => setAdjustment("discount", { mode: e.target.value as AdjustmentMode })}
                  >
                    <MenuItem value="fixed">Valor (R$)</MenuItem>
                    <MenuItem value="percent">Percentual (%)</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label={budget.discount.mode === "percent" ? "Desconto (%)" : "Desconto (R$)"}
                  type="number"
                  value={budget.discount.value}
                  onChange={(e) => setAdjustment("discount", { value: toNumberOrZero(e.target.value) })}
                  inputProps={{ min: 0, step: budget.discount.mode === "percent" ? "0.1" : "0.01" }}
                  fullWidth
                />
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <FormControl fullWidth>
                  <InputLabel id="acrescimo-modo">Acréscimo</InputLabel>
                  <Select
                    labelId="acrescimo-modo"
                    value={budget.surcharge.mode}
                    label="Acréscimo"
                    onChange={(e) => setAdjustment("surcharge", { mode: e.target.value as AdjustmentMode })}
                  >
                    <MenuItem value="fixed">Valor (R$)</MenuItem>
                    <MenuItem value="percent">Percentual (%)</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label={budget.surcharge.mode === "percent" ? "Acréscimo (%)" : "Acréscimo (R$)"}
                  type="number"
                  value={budget.surcharge.value}
                  onChange={(e) => setAdjustment("surcharge", { value: toNumberOrZero(e.target.value) })}
                  inputProps={{ min: 0, step: budget.surcharge.mode === "percent" ? "0.1" : "0.01" }}
                  fullWidth
                />
              </Stack>
            </Stack>
          </SectionCard>
        </Stack>

        <Stack spacing={2.5} sx={{ flex: 0.7 }}>
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, position: { md: "sticky" }, top: { md: 92 } }}>
            <Stack spacing={1.5}>
              <Typography variant="h6" sx={{ fontSize: 16 }}>
                Resumo do orçamento
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Cliente: <strong>{selectedClient?.name ?? "—"}</strong>
              </Typography>
              <Divider />
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">Subtotal</Typography>
                  <Typography>{formatBRL(totals.subtotal)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">Descontos</Typography>
                  <Typography>- {formatBRL(totals.discountAmount)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">Acréscimos</Typography>
                  <Typography>+ {formatBRL(totals.surchargeAmount)}</Typography>
                </Stack>
                <Divider />
                <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                  <Typography variant="subtitle1">Total</Typography>
                  <Typography variant="h6">{formatBRL(totals.total)}</Typography>
                </Stack>
              </Stack>

              <Divider />
              <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="flex-end">
                <Button onClick={() => navigate(-1)} color="inherit">
                  Voltar
                </Button>
                <Button startIcon={<Save />} variant="outlined" onClick={() => handleSave()}>
                  Salvar
                </Button>
                <Button startIcon={<Save />} color="success" variant="contained" onClick={() => handleSave("final")}>
                  Finalizar
                </Button>
                <Button startIcon={<PictureAsPdf />} variant="contained" onClick={handlePdf}>
                  Gerar PDF
                </Button>
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      </Stack>
    </Stack>
  );
}

