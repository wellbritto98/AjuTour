import { Add, Delete, Edit } from "@mui/icons-material";
import {
  Alert,
  Button,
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
import { db } from "../lib/db";
import { deleteClient, listClients } from "../lib/repoClients";
import type { Client } from "../domain/models";

export function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  async function refresh() {
    setClients(await listClients());
    setError(null);
  }

  useEffect(() => {
    refresh().catch((e: unknown) => setError(e instanceof Error ? e.message : "Falha ao carregar clientes"));
  }, []);

  const clientById = useMemo(() => new Map(clients.map((c) => [c.id, c])), [clients]);

  async function handleDelete(id: string) {
    const budgetsCount = await db.budgets.where("clientId").equals(id).count();
    if (budgetsCount > 0) {
      setError("Não é possível excluir: existem orçamentos vinculados a este cliente.");
      return;
    }
    await deleteClient(id);
    await refresh();
  }

  return (
    <Stack spacing={2.5}>
      {error ? <Alert severity="error">{error}</Alert> : null}

      <SectionCard title="Clientes" subtitle="Cadastre clientes para selecionar ao criar um orçamento.">
        <Stack direction="row" justifyContent="flex-end">
          <Button component={Link} to="/clientes/novo" startIcon={<Add />} variant="contained">
            Novo cliente
          </Button>
        </Stack>

        <Paper variant="outlined" sx={{ overflowX: "auto" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Nome</TableCell>
                <TableCell>Telefone</TableCell>
                <TableCell>E-mail</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {clients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Typography color="text.secondary">
                      Nenhum cliente cadastrado ainda. Clique em <strong>Novo cliente</strong>.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                clients.map((c) => (
                  <TableRow key={c.id} hover>
                    <TableCell>{c.name}</TableCell>
                    <TableCell>{c.phone || "—"}</TableCell>
                    <TableCell>{c.email || "—"}</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" justifyContent="flex-end" spacing={0.5}>
                        <IconButton component={Link} to={`/clientes/${c.id}`} aria-label="Editar" size="small">
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton
                          onClick={() => setConfirmDeleteId(c.id)}
                          aria-label="Excluir"
                          size="small"
                          color="error"
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Paper>
      </SectionCard>

      <ConfirmDialog
        open={!!confirmDeleteId}
        title="Excluir cliente?"
        description={`Você está prestes a excluir "${clientById.get(confirmDeleteId ?? "")?.name ?? ""}".`}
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

