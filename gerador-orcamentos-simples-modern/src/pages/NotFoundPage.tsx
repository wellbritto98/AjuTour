import { Button, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <Stack spacing={2} alignItems="flex-start">
      <Typography variant="h5">Página não encontrada</Typography>
      <Typography color="text.secondary">O endereço acessado não existe neste app.</Typography>
      <Button component={Link} to="/" variant="contained">
        Voltar ao Dashboard
      </Button>
    </Stack>
  );
}

