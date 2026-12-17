import { useState } from "react";
import DeleteTransactionDialog from "@/components/transactions/DeleteTransactionDialog";
import TransactionForm from "@/components/transactions/TransactionForm";
import TransactionsTable from "@/components/transactions/TransactionsTable";
import ManagementPageLayout from "@/components/shared/ManagementPageLayout";
import useTransactions from "@/hooks/useTransactions";
import {
  createTransaction,
  deleteTransaction,
  updateTransaction,
} from "@/services/transactions";
import {
  emptyFilters,
  type Transaction,
  type TransactionFiltersValue,
  type TransactionPayload,
} from "@/types/transaction";
import TransactionFilters from "@/components/transactions/TransactionFilters";

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function Transactions() {
  const [filters, setFilters] = useState<TransactionFiltersValue>({
    ...emptyFilters,
  });
  const { transactions, categories, loading, error, refresh } =
    useTransactions(filters);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [deletingTransaction, setDeletingTransaction] =
    useState<Transaction | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");

  function startCreate() {
    setEditingTransaction(null);
    setActionError("");
    setMessage("");
    setFormOpen(true);
  }

  function startEdit(transaction: Transaction) {
    setEditingTransaction(transaction);
    setActionError("");
    setMessage("");
    setFormOpen(true);
  }

  async function handleSubmit(payload: TransactionPayload) {
    setSaving(true);
    setActionError("");
    setMessage("");

    try {
      const result = editingTransaction
        ? await updateTransaction(editingTransaction.id, payload)
        : await createTransaction(payload);

      setFormOpen(false);
      setMessage(result.message);
      await refresh();
    } catch (caughtError) {
      setActionError(
        errorMessage(caughtError, "Nepavyko išsaugoti operacijos."),
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deletingTransaction) return;

    setDeleting(true);
    setActionError("");
    setMessage("");

    try {
      const result = await deleteTransaction(deletingTransaction.id);
      setDeletingTransaction(null);
      setMessage(result.message);
      await refresh();
    } catch (caughtError) {
      setActionError(
        errorMessage(caughtError, "Nepavyko ištrinti operacijos."),
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <ManagementPageLayout
        title="Finansinės operacijos"
        description="Tvarkykite savo pajamas ir išlaidas"
        actionLabel="Pridėti operaciją"
        listTitle="Operacijų sąrašas"
        message={message}
        error={error}
        actionError={
          !formOpen && !deletingTransaction ? actionError : undefined
        }
        onAction={startCreate}
      >
        {loading ? (
          <p>Kraunamos operacijos...</p>
        ) : (
          <>
            <TransactionFilters
              filters={filters}
              categories={categories}
              onChange={setFilters}
            />
            <TransactionsTable
              transactions={transactions}
              onEdit={startEdit}
              onDelete={(transaction) => {
                setActionError("");
                setMessage("");
                setDeletingTransaction(transaction);
              }}
            />
          </>
        )}
      </ManagementPageLayout>

      {formOpen && (
        <TransactionForm
          key={editingTransaction?.id ?? "new"}
          categories={categories}
          initialTransaction={editingTransaction}
          saving={saving}
          error={actionError}
          onCancel={() => {
            setFormOpen(false);
            setEditingTransaction(null);
            setActionError("");
          }}
          onSubmit={handleSubmit}
        />
      )}

      <DeleteTransactionDialog
        transaction={deletingTransaction}
        deleting={deleting}
        error={actionError}
        onCancel={() => {
          setDeletingTransaction(null);
          setActionError("");
        }}
        onConfirm={handleDelete}
      />
    </>
  );
}
