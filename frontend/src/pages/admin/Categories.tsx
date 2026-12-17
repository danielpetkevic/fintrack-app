import { useCallback, useEffect, useState } from "react";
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

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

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
  const [message, setMessage] = useState("");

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
          setError(errorMessage(caughtError, "Nepavyko gauti kategorijų."));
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
    setMessage("");
    setFormOpen(true);
  }

  function startEdit(category: Category) {
    setEditingCategory(category);
    setActionError("");
    setMessage("");
    setFormOpen(true);
  }

  function startStatusChange(category: Category) {
    setStatusCategory(category);
    setActionError("");
    setMessage("");
  }

  async function handleSubmit(payload: CategoryPayload) {
    setSaving(true);
    setActionError("");
    setMessage("");

    try {
      const result = editingCategory
        ? await updateCategory(editingCategory.id, payload)
        : await createCategory(payload);

      setFormOpen(false);
      setEditingCategory(null);
      setMessage(result.message);

      try {
        await refresh();
      } catch (caughtError) {
        setError(errorMessage(caughtError, "Nepavyko atnaujinti sąrašo."));
      }
    } catch (caughtError) {
      setActionError(
        errorMessage(caughtError, "Nepavyko išsaugoti kategorijos."),
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange() {
    if (!statusCategory) return;

    setChangingStatus(true);
    setActionError("");
    setMessage("");

    try {
      const nextStatus = !statusCategory.aktyvi;

      const result = await updateCategoryStatus(statusCategory.id, nextStatus);

      setStatusCategory(null);
      setMessage(result.message);

      try {
        await refresh();
      } catch (caughtError) {
        setError(errorMessage(caughtError, "Nepavyko atnaujinti sąrašo."));
      }
    } catch (caughtError) {
      setActionError(
        errorMessage(caughtError, "Nepavyko pakeisti kategorijos būsenos."),
      );
    } finally {
      setChangingStatus(false);
    }
  }

  return (
    <>
      <ManagementPageLayout
        title="Kategorijų valdymas"
        description="Tvarkykite pajamų ir išlaidų kategorijas"
        actionLabel="Pridėti kategoriją"
        listTitle="Kategorijų sąrašas"
        message={message}
        error={error}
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
