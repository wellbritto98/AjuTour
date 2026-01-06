import { Add, Delete } from "@mui/icons-material";
import {
  Button,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@mui/material";
import type { BudgetItem } from "../domain/models";
import { formatBRL, toNumberOrZero } from "../lib/money";

export function BudgetItemsEditor(props: {
  items: BudgetItem[];
  onChange: (items: BudgetItem[]) => void;
}) {
  const { items, onChange } = props;

  function patchItem(id: string, patch: Partial<BudgetItem>) {
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  }

  function addItem() {
    const id = crypto.randomUUID();
    onChange([
      ...items,
      {
        id,
        description: "",
        quantity: 1,
        unitPrice: 0
      }
    ]);
  }

  function removeItem(id: string) {
    onChange(items.filter((it) => it.id !== id));
  }

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} flexWrap="wrap">
        <Typography variant="body2" color="text.secondary">
          Subtotal por item é calculado automaticamente.
        </Typography>
        <Button startIcon={<Add />} onClick={addItem} variant="contained">
          Adicionar item
        </Button>
      </Stack>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Descrição</TableCell>
            <TableCell width={110} align="right">
              Quantidade
            </TableCell>
            <TableCell width={140} align="right">
              Valor unitário
            </TableCell>
            <TableCell width={140} align="right">
              Subtotal
            </TableCell>
            <TableCell width={60} />
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((it) => {
            const subtotal = Math.max(0, toNumberOrZero(it.quantity)) * Math.max(0, toNumberOrZero(it.unitPrice));
            return (
              <TableRow key={it.id}>
                <TableCell>
                  <TextField
                    value={it.description}
                    onChange={(e) => patchItem(it.id, { description: e.target.value })}
                    placeholder="Serviço / produto"
                    fullWidth
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  <TextField
                    type="number"
                    value={Number.isFinite(it.quantity) ? it.quantity : 0}
                    onChange={(e) => patchItem(it.id, { quantity: toNumberOrZero(e.target.value) })}
                    size="small"
                    inputProps={{ min: 0, step: "1" }}
                  />
                </TableCell>
                <TableCell align="right">
                  <TextField
                    type="number"
                    value={Number.isFinite(it.unitPrice) ? it.unitPrice : 0}
                    onChange={(e) => patchItem(it.id, { unitPrice: toNumberOrZero(e.target.value) })}
                    size="small"
                    inputProps={{ min: 0, step: "0.01" }}
                  />
                </TableCell>
                <TableCell align="right">{formatBRL(subtotal)}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => removeItem(it.id)} color="error" aria-label="Remover item">
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Stack>
  );
}

