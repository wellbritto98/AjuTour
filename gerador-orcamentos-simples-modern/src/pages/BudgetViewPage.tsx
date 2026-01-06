import { Edit, PictureAsPdf } from "@mui/icons-material";
import {
  Alert,
  Button,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { SectionCard } from "../components/SectionCard";
import { calcItemsSubtotal, calcTotal } from "../domain/calcs";
import type { Budget, Client } from "../domain/models";
import { downloadBudgetPdf } from "../domain/pdf";
import { ensureDefaultSettings } from "../lib/db";
import { formatBRL } from "../lib/money";
import { getBudget } from "../lib/repoBudgets";
import { getClient } from "../lib/repoClients";

export function BudgetViewPage() {
  const params = useParams();
  const navigate = useNavigate();
  const budgetId = params.id;
  const invalidId = !budgetId;

  const [error, setError] = useState<string | null>(null);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [client, setClient] = useState<Client | null>(null);

  useEffect(() => {
    if (invalidId) return;
    getBudget(budgetId)
      .then(async (b) => {
        if (!b) {
          setError("Orçamento não encontrado.");
          return;
        }
        setError(null);
        setBudget(b);
        const c = await getClient(b.clientId);
        setClient(c ?? null);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Falha ao carregar orçamento"));
  }, [budgetId, invalidId]);

  const totals = useMemo(() => {
    if (!budget) return null;
    return calcTotal(calcItemsSubtotal(budget.items ?? []), budget.discount, budget.surcharge);
  }, [budget]);

  async function handlePdf() {
    if (!budget || !client) {
      setError("Dados insuficientes para gerar PDF.");
      return;
    }
    const settings = await ensureDefaultSettings();
    downloadBudgetPdf({ budget, client, settings });
  }

  if (invalidId) {
    return (
      <Stack spacing={2}>
        <Alert severity="error">Orçamento inválido.</Alert>
        <Button onClick={() => navigate(-1)} color="inherit">
          Voltar
        </Button>
      </Stack>
    );
  }

  if (!budget) {
    return (
      <Stack spacing={2}>
        {error ? <Alert severity="error">{error}</Alert> : <Alert severity="info">Carregando...</Alert>}
      </Stack>
    );
  }

  return (
    <Stack spacing={2.5}>
      {error ? <Alert severity="error">{error}</Alert> : null}

      <SectionCard title="Visualização do orçamento" subtitle={`Status: ${budget.status === "final" ? "Finalizado" : "Rascunho"}`}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between" alignItems={{ sm: "center" }}>
          <Stack spacing={0.5}>
            <Typography variant="body2" color="text.secondary">
              Cliente
            </Typography>
            <Typography>{client?.name ?? "—"}</Typography>
          </Stack>
          <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="flex-end">
            <Button component={Link} to={`/orcamentos/${budget.id}/editar`} variant="contained" startIcon={<Edit />}>
              Editar
            </Button>
            <Button onClick={handlePdf} variant="contained" startIcon={<PictureAsPdf />}>
              Exportar PDF
            </Button>
            <Button onClick={() => navigate(-1)} color="inherit">
              Voltar
            </Button>
          </Stack>
        </Stack>

        <Divider sx={{ my: 2 }} />

        <Stack spacing={1}>
          <Typography variant="body2" color="text.secondary">
            Data: <strong>{budget.date || "—"}</strong> • Validade: <strong>{budget.validityDays} dias</strong>
          </Typography>
          {budget.deliveryTime?.trim() ? (
            <Typography variant="body2" color="text.secondary">
              Prazo de entrega: <strong>{budget.deliveryTime}</strong>
            </Typography>
          ) : null}
          {budget.notes?.trim() ? (
            <Typography variant="body2" color="text.secondary">
              Observações: <strong>{budget.notes}</strong>
            </Typography>
          ) : null}
        </Stack>
      </SectionCard>

      <SectionCard title="Itens">
        <Paper variant="outlined" sx={{ overflowX: "auto" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Descrição</TableCell>
                <TableCell align="right">Qtd</TableCell>
                <TableCell align="right">Vlr unit.</TableCell>
                <TableCell align="right">Subtotal</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(budget.items ?? []).length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Typography color="text.secondary">Nenhum item.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                (budget.items ?? []).map((it) => (
                  <TableRow key={it.id}>
                    <TableCell>{it.description}</TableCell>
                    <TableCell align="right">{it.quantity}</TableCell>
                    <TableCell align="right">{formatBRL(it.unitPrice)}</TableCell>
                    <TableCell align="right">{formatBRL(it.quantity * it.unitPrice)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Paper>
      </SectionCard>

      {totals ? (
        <SectionCard title="Resumo">
          <Stack spacing={1}>
            <Stack direction="row" justifyContent="space-between">
              <Typography color="text.secondary">Subtotal</Typography>
              <Typography>{formatBRL(totals.subtotal)}</Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between">
              <Typography color="text.secondary">Desconto</Typography>
              <Typography>- {formatBRL(totals.discountAmount)}</Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between">
              <Typography color="text.secondary">Acréscimo</Typography>
              <Typography>+ {formatBRL(totals.surchargeAmount)}</Typography>
            </Stack>
            <Divider />
            <Stack direction="row" justifyContent="space-between" alignItems="baseline">
              <Typography variant="subtitle1">Total</Typography>
              <Typography variant="h6">{formatBRL(totals.total)}</Typography>
            </Stack>
          </Stack>
        </SectionCard>
      ) : null}
    </Stack>
  );
}

