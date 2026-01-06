import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import type { AppSettings } from "../domain/models";
import { db, ensureDefaultSettings } from "../lib/db";

export function SettingsDialog(props: { open: boolean; onClose: () => void }) {
  const { open, onClose } = props;
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const disabled = useMemo(() => !settings?.businessName?.trim(), [settings?.businessName]);

  useEffect(() => {
    if (!open) return;
    ensureDefaultSettings()
      .then((s) => {
        setSettings(s);
        setError(null);
        setSaving(false);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Falha ao carregar configurações"));
  }, [open]);

  async function handleSave() {
    if (!settings) return;
    try {
      setSaving(true);
      setError(null);
      await db.settings.put({ ...settings, businessName: settings.businessName.trim(), updatedAt: new Date().toISOString() });
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Falha ao salvar configurações");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Configurações do negócio</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <TextField
            label="Nome do negócio"
            value={settings?.businessName ?? ""}
            onChange={(e) => setSettings((prev) => (prev ? { ...prev, businessName: e.target.value } : prev))}
            required
            fullWidth
          />
          <TextField
            label="Telefone"
            value={settings?.businessPhone ?? ""}
            onChange={(e) => setSettings((prev) => (prev ? { ...prev, businessPhone: e.target.value } : prev))}
            fullWidth
          />
          <TextField
            label="E-mail"
            value={settings?.businessEmail ?? ""}
            onChange={(e) => setSettings((prev) => (prev ? { ...prev, businessEmail: e.target.value } : prev))}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Cancelar
        </Button>
        <Button onClick={handleSave} variant="contained" disabled={disabled || saving}>
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

