import { Alert, Button, Stack, TextField } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { SectionCard } from "../components/SectionCard";
import type { Client } from "../domain/models";
import { getClient, upsertClient } from "../lib/repoClients";

type Mode = "new" | "edit";

export function ClientFormPage(props: { mode: Mode }) {
  const { mode } = props;
  const params = useParams();
  const navigate = useNavigate();

  const clientId = mode === "edit" ? params.id : undefined;
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  const title = useMemo(() => (mode === "new" ? "Cadastro de cliente" : "Editar cliente"), [mode]);

  useEffect(() => {
    if (mode !== "edit") return;
    if (!clientId) return;
    getClient(clientId)
      .then((c) => {
        if (!c) {
          setError("Cliente não encontrado.");
          return;
        }
        setError(null);
        setName(c.name);
        setPhone(c.phone ?? "");
        setEmail(c.email ?? "");
        setNotes(c.notes ?? "");
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Falha ao carregar cliente"));
  }, [mode, clientId]);

  async function handleSave() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Nome do cliente é obrigatório.");
      return;
    }
    setError(null);
    const now = new Date().toISOString();
    const client: Client = {
      id: mode === "new" ? crypto.randomUUID() : (clientId as string),
      name: trimmed,
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      notes: notes.trim() || undefined,
      createdAt: now,
      updatedAt: now
    };
    await upsertClient(client);
    navigate("/clientes");
  }

  if (mode === "edit" && !clientId) {
    return (
      <Stack spacing={2.5}>
        <Alert severity="error">Cliente inválido.</Alert>
        <Button onClick={() => navigate(-1)} color="inherit">
          Voltar
        </Button>
      </Stack>
    );
  }

  return (
    <Stack spacing={2.5}>
      {error ? <Alert severity="error">{error}</Alert> : null}

      <SectionCard title={title} subtitle="Campos opcionais ajudam a compor o PDF e a identificação do cliente.">
        <Stack spacing={2}>
          <TextField label="Nome do cliente" value={name} onChange={(e) => setName(e.target.value)} required />
          <TextField label="Telefone (opcional)" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <TextField label="E-mail (opcional)" value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField
            label="Observações"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            multiline
            minRows={3}
          />
          <Stack direction="row" spacing={1} justifyContent="flex-end" flexWrap="wrap">
            <Button onClick={() => navigate(-1)} color="inherit">
              Cancelar
            </Button>
            <Button onClick={handleSave} variant="contained">
              Salvar
            </Button>
          </Stack>
        </Stack>
      </SectionCard>
    </Stack>
  );
}

