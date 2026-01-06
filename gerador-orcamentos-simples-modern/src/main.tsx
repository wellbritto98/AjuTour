import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { registerSW } from "virtual:pwa-register";
import "./index.css";
import { App } from "./app/App";
import { appTheme } from "./app/theme";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
)

// Em dev, manter sem SW evita cache confuso.
if (import.meta.env.PROD) {
  registerSW({ immediate: true });
}
