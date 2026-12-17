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
import { toast } from "sonner";
import { getErrorMessage, showErrorToast } from "@/lib/notifications";

export default function Transactions() {
  const [filters, setFilters] = useState<TransactionFiltersValue>({
    ...emptyFilters,
  });
  const { transactions, categories, loading, error, refresh, retry } =
    useTransactions(filters);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [deletingTransaction, setDeletingTransaction] =
    useState<Transaction | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");

  function startCreate() {
    setEditingTransaction(null);
    setActionError("");
    setFormOpen(true);
  }

  function startEdit(transaction: Transaction) {
    setEditingTransaction(transaction);
    setActionError("");
    setFormOpen(true);
  }

  async function handleSubmit(payload: TransactionPayload) {
    setSaving(true);
    setActionError("");

    let succeeded = false;
    try {
      const result = editingTransaction
        ? await updateTransaction(editingTransaction.id, payload)
        : await createTransaction(payload);

      setFormOpen(false);
      toast.success(result.message);
      succeeded = true;
    } catch (caughtError) {
      setActionError(
        getErrorMessage(caughtError, "Nepavyko išsaugoti operacijos."),
      );
    } finally {
      setSaving(false);
    }

    if (succeeded) {
      try {
        await refresh();
      } catch (caughtError) {
        showErrorToast(
          caughtError,
          "Nepavyko atnaujinti operacijų sąrašo.",
        );
      }
    }
  }

  async function handleDelete() {
    if (!deletingTransaction) return;

    setDeleting(true);
    setActionError("");

    let succeeded = false;
    try {
      const result = await deleteTransaction(deletingTransaction.id);
      setDeletingTransaction(null);
      toast.success(result.message);
      succeeded = true;
    } catch (caughtError) {
      setActionError(
        getErrorMessage(caughtError, "Nepavyko ištrinti operacijos."),
      );
    } finally {
      setDeleting(false);
    }

    if (succeeded) {
      try {
        await refresh();
      } catch (caughtError) {
        showErrorToast(
          caughtError,
          "Nepavyko atnaujinti operacijų sąrašo.",
        );
      }
    }
  }

  function retryTransactions() {
    void retry().catch((caughtError: unknown) =>
      showErrorToast(caughtError, "Nepavyko atnaujinti operacijų sąrašo."),
    );
  }

  return (
    <>
      <ManagementPageLayout
        title="Finansinės operacijos"
        description="Tvarkykite savo pajamas ir išlaidas"
        actionLabel="Pridėti operaciją"
        listTitle="Operacijų sąrašas"
        error={error}
        onRetry={retryTransactions}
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
