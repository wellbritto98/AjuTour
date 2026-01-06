import { Navigate, Route, Routes } from "react-router-dom";
import { BudgetEditorPage } from "../pages/BudgetEditorPage";
import { BudgetViewPage } from "../pages/BudgetViewPage";
import { ClientFormPage } from "../pages/ClientFormPage";
import { ClientsPage } from "../pages/ClientsPage";
import { DashboardPage } from "../pages/DashboardPage";
import { NotFoundPage } from "../pages/NotFoundPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />

      <Route path="/clientes" element={<ClientsPage />} />
      <Route path="/clientes/novo" element={<ClientFormPage mode="new" />} />
      <Route path="/clientes/:id" element={<ClientFormPage mode="edit" />} />

      <Route path="/orcamentos/novo" element={<BudgetEditorPage mode="new" />} />
      <Route path="/orcamentos/:id/editar" element={<BudgetEditorPage mode="edit" />} />
      <Route path="/orcamentos/:id" element={<BudgetViewPage />} />

      <Route path="/dashboard" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

