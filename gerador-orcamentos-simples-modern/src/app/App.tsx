import { Add, Settings } from "@mui/icons-material";
import { AppBar, Box, Button, Chip, Container, Stack, Toolbar, Typography } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { SettingsDialog } from "../components/SettingsDialog";
import { ensureDefaultSettings } from "../lib/db";
import { AppRoutes } from "./routes";

export function App() {
  const location = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [online, setOnline] = useState<boolean>(navigator.onLine);

  const active = useMemo(() => {
    const p = location.pathname;
    if (p.startsWith("/clientes")) return "clientes";
    return "dashboard";
  }, [location.pathname]);

  useEffect(() => {
    ensureDefaultSettings().catch(() => {
      // sem UI aqui; telas exibem erro caso necessário
    });
  }, []);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar position="sticky" elevation={0} color="transparent" sx={{ borderBottom: "1px solid", borderColor: "divider" }}>
        <Toolbar>
          <Container maxWidth="lg" sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mr: 1 }}>
              Gerador de Orçamentos
            </Typography>

            <Stack direction="row" spacing={1} sx={{ flex: 1, alignItems: "center", flexWrap: "wrap" }}>
              <Button
                component={Link}
                to="/"
                color={active === "dashboard" ? "primary" : "inherit"}
                variant={active === "dashboard" ? "contained" : "text"}
              >
                Dashboard
              </Button>
              <Button
                component={Link}
                to="/clientes"
                color={active === "clientes" ? "primary" : "inherit"}
                variant={active === "clientes" ? "contained" : "text"}
              >
                Clientes
              </Button>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                size="small"
                label={online ? "Offline-ready" : "Sem internet"}
                color={online ? "default" : "warning"}
                variant="outlined"
              />
              <Button component={Link} to="/orcamentos/novo" variant="contained" startIcon={<Add />}>
                Novo orçamento
              </Button>
              <Button variant="outlined" startIcon={<Settings />} onClick={() => setSettingsOpen(true)}>
                Negócio
              </Button>
            </Stack>
          </Container>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        <AppRoutes />
      </Container>

      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </Box>
  );
}

