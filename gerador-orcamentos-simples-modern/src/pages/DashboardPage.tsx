import { Delete, Edit, PictureAsPdf, Visibility } from "@mui/icons-material";
import {
  Alert,
  IconButton,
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
import { Link } from "react-router-dom";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SectionCard } from "../components/SectionCard";
import { calcItemsSubtotal, calcTotal } from "../domain/calcs";
import type { Budget, Client } from "../domain/models";
import { downloadBudgetPdf } from "../domain/pdf";
import { ensureDefaultSettings } from "../lib/db";
import { formatBRL } from "../lib/money";
import { deleteBudget, listBudgets } from "../lib/repoBudgets";
import { listClients } from "../lib/repoClients";

export function DashboardPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  async function refresh() {
    const [b, c] = await Promise.all([listBudgets(), listClients()]);
    setBudgets(b);
    setClients(c);
    setError(null);
  }

  useEffect(() => {
    refresh().catch((e: unknown) => setError(e instanceof Error ? e.message : "Falha ao carregar dados"));
  }, []);

  const clientById = useMemo(() => new Map(clients.map((c) => [c.id, c])), [clients]);

  async function handleExportPdf(budget: Budget) {
    const client = clientById.get(budget.clientId);
    if (!client) {
      setError("Cliente não encontrado para este orçamento.");
      return;
    }
    const settings = await ensureDefaultSettings();
    downloadBudgetPdf({ budget, client, settings });
  }

  async function handleDelete(id: string) {
    await deleteBudget(id);
    await refresh();
  }

  return (
    <Stack spacing={2.5}>
      {error ? <Alert severity="error">{error}</Alert> : null}

      <SectionCard title="Orçamentos" subtitle="Crie, edite, visualize e exporte em PDF — tudo offline e salvo no dispositivo.">
        <Paper variant="outlined" sx={{ overflowX: "auto" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Cliente</TableCell>
                <TableCell>Data</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {budgets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Typography color="text.secondary">
                      Nenhum orçamento ainda. Clique em <strong>Novo orçamento</strong> para começar.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                budgets.map((b) => {
                  const clientName = clientById.get(b.clientId)?.name ?? "—";
                  const totals = calcTotal(calcItemsSubtotal(b.items ?? []), b.discount, b.surcharge);
                  return (
                    <TableRow key={b.id} hover>
                      <TableCell>{clientName}</TableCell>
                      <TableCell>{b.date || "—"}</TableCell>
                      <TableCell align="right">{formatBRL(totals.total)}</TableCell>
                      <TableCell>{b.status === "final" ? "Finalizado" : "Rascunho"}</TableCell>
                      <TableCell align="right">
                        <Stack direction="row" justifyContent="flex-end" spacing={0.5}>
                          <IconButton
                            component={Link}
                            to={`/orcamentos/${b.id}/editar`}
                            aria-label="Editar"
                            size="small"
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                          <IconButton component={Link} to={`/orcamentos/${b.id}`} aria-label="Visualizar" size="small">
                            <Visibility fontSize="small" />
                          </IconButton>
                          <IconButton onClick={() => handleExportPdf(b)} aria-label="Exportar PDF" size="small">
                            <PictureAsPdf fontSize="small" />
                          </IconButton>
                          <IconButton
                            onClick={() => setConfirmDeleteId(b.id)}
                            aria-label="Excluir"
                            size="small"
                            color="error"
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Paper>
      </SectionCard>

      <ConfirmDialog
        open={!!confirmDeleteId}
        title="Excluir orçamento?"
        description="Essa ação não pode ser desfeita (o dado é removido do dispositivo)."
        confirmText="Excluir"
        tone="danger"
        onConfirm={() => {
          const id = confirmDeleteId;
          if (!id) return;
          handleDelete(id).catch((e: unknown) => setError(e instanceof Error ? e.message : "Falha ao excluir"));
        }}
        onClose={() => setConfirmDeleteId(null)}
      />
    </Stack>
  );
}

