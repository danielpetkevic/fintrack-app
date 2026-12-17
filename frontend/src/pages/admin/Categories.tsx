import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import CategoriesTable from "@/components/categories/CategoriesTable";
import CategoryForm from "@/components/categories/CategoryForm";
import CategoryStatusDialog from "@/components/categories/CategoryStatusDialog";
import ManagementPageLayout from "@/components/shared/ManagementPageLayout";

import {
  getCategories,
  createCategory,
  updateCategory,
  updateCategoryStatus,
} from "@/services/categories";

import type { Category, CategoryPayload } from "@/types/category";
import { getErrorMessage, showErrorToast } from "@/lib/notifications";

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [statusCategory, setStatusCategory] = useState<Category | null>(null);

  const [saving, setSaving] = useState(false);
  const [changingStatus, setChangingStatus] = useState(false);

  const [actionError, setActionError] = useState("");

  const refresh = useCallback(async () => {
    const data = await getCategories();
    setCategories(data);
    setError("");
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const data = await getCategories();

        if (!cancelled) {
          setCategories(data);
          setError("");
        }
      } catch (caughtError) {
        if (!cancelled) {
          setError(getErrorMessage(caughtError, "Nepavyko gauti kategorijų."));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  function startCreate() {
    setEditingCategory(null);
    setActionError("");
    setFormOpen(true);
  }

  function startEdit(category: Category) {
    setEditingCategory(category);
    setActionError("");
    setFormOpen(true);
  }

  function startStatusChange(category: Category) {
    setStatusCategory(category);
    setActionError("");
  }

  async function handleSubmit(payload: CategoryPayload) {
    setSaving(true);
    setActionError("");

    try {
      const result = editingCategory
        ? await updateCategory(editingCategory.id, payload)
        : await createCategory(payload);

      setFormOpen(false);
      setEditingCategory(null);
      toast.success(result.message);

      try {
        await refresh();
      } catch (caughtError) {
        const message = getErrorMessage(
          caughtError,
          "Nepavyko atnaujinti kategorijų sąrašo.",
        );
        setError(message);
        showErrorToast(caughtError, message);
      }
    } catch (caughtError) {
      setActionError(
        getErrorMessage(caughtError, "Nepavyko išsaugoti kategorijos."),
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange() {
    if (!statusCategory) return;

    setChangingStatus(true);
    setActionError("");

    try {
      const nextStatus = !statusCategory.aktyvi;

      const result = await updateCategoryStatus(statusCategory.id, nextStatus);

      setStatusCategory(null);
      toast.success(result.message);

      try {
        await refresh();
      } catch (caughtError) {
        const message = getErrorMessage(
          caughtError,
          "Nepavyko atnaujinti kategorijų sąrašo.",
        );
        setError(message);
        showErrorToast(caughtError, message);
      }
    } catch (caughtError) {
      setActionError(
        getErrorMessage(
          caughtError,
          "Nepavyko pakeisti kategorijos būsenos.",
        ),
      );
    } finally {
      setChangingStatus(false);
    }
  }

  function retryCategories() {
    void refresh().catch((caughtError: unknown) =>
      showErrorToast(
        caughtError,
        "Nepavyko atnaujinti kategorijų sąrašo.",
      ),
    );
  }

  return (
    <>
      <ManagementPageLayout
        title="Kategorijų valdymas"
        description="Tvarkykite pajamų ir išlaidų kategorijas"
        actionLabel="Pridėti kategoriją"
        listTitle="Kategorijų sąrašas"
        error={error}
        onRetry={retryCategories}
        actionError={
          !formOpen && !statusCategory ? actionError : undefined
        }
        onAction={startCreate}
      >
        {loading ? (
          <p>Kraunamos kategorijos...</p>
        ) : (
          <CategoriesTable
            categories={categories}
            onEdit={startEdit}
            onStatusChange={startStatusChange}
          />
        )}
      </ManagementPageLayout>

      {formOpen && (
        <CategoryForm
          key={editingCategory?.id ?? "new"}
          initialCategory={editingCategory}
          saving={saving}
          error={actionError}
          onCancel={() => {
            setFormOpen(false);
            setEditingCategory(null);
            setActionError("");
          }}
          onSubmit={handleSubmit}
        />
      )}

      <CategoryStatusDialog
        category={statusCategory}
        saving={changingStatus}
        error={actionError}
        onCancel={() => {
          setStatusCategory(null);
          setActionError("");
        }}
        onConfirm={handleStatusChange}
      />
    </>
  );
}
