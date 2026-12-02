import { FolderTree, Pencil, Plus, Trash } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";

import { getErrorMessage } from "@/api/errors";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  SearchInput,
  Skeleton,
  Table,
  TableActions,
  useToast,
} from "@/components/ui";
import { CategoryFormModal } from "@/features/categories/CategoryFormModal";
import { useCategories, useDeleteCategory } from "@/features/categories/hooks";
import listStyles from "@/features/lists/List.module.scss";
import type { Category } from "@/types/api";
import { formatNumber } from "@/utils/format";

export default function CategoriesPage() {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [toDelete, setToDelete] = useState<Category | null>(null);

  const { data = [], isLoading, isError, error, refetch } = useCategories();
  const deleteMutation = useDeleteCategory();

  // kategoriyalar kam, shuning uchun qidiruv brauzerning o'zida
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query ? data.filter((c) => c.name.toLowerCase().includes(query)) : data;
  }, [data, search]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleDelete = () => {
    if (!toDelete) return;
    deleteMutation.mutate(toDelete.id, {
      onSuccess: () => {
        toast.success("Kategoriya o'chirildi");
        setToDelete(null);
      },
      onError: (err) => toast.error(getErrorMessage(err)),
    });
  };

  return (
    <>
      <PageHeader
        title="Kategoriyalar"
        description="Nashrlar guruhlanadigan bo'limlar"
        actions={
          <Button icon={<Plus />} onClick={openCreate}>
            Yangi kategoriya
          </Button>
        }
      />

      <Card>
        <div className={listStyles.toolbar}>
          <SearchInput value={search} onChange={setSearch} placeholder="Kategoriya nomi..." className={listStyles.search} />
        </div>

        {isLoading ? (
          <div className={listStyles.skeleton}>
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} height={40} />
            ))}
          </div>
        ) : isError ? (
          <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<FolderTree />}
            title={search ? "Kategoriya topilmadi" : "Hali kategoriyalar yo'q"}
            action={
              !search && (
                <Button size="sm" icon={<Plus />} onClick={openCreate}>
                  Yangi kategoriya
                </Button>
              )
            }
          />
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Nomi</th>
                <th>Tavsif</th>
                <th className="num">Nashrlar</th>
                <th className="actionsCol">
                  <span className="visually-hidden">Amallar</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((category) => (
                <tr key={category.id}>
                  <td>
                    <strong>{category.name}</strong>
                  </td>
                  <td>
                    <span className={`${listStyles.clamp} ${listStyles.textMuted}`}>{category.description || "—"}</span>
                  </td>
                  <td className="num">
                    {category.publications_count ? (
                      <Link to={`/publications?category=${category.id}`}>{formatNumber(category.publications_count)}</Link>
                    ) : (
                      "0"
                    )}
                  </td>
                  <td>
                    <TableActions>
                      <IconButton
                        label="Tahrirlash"
                        size="sm"
                        onClick={() => {
                          setEditing(category);
                          setFormOpen(true);
                        }}
                      >
                        <Pencil />
                      </IconButton>
                      <IconButton label="O'chirish" size="sm" variant="danger" onClick={() => setToDelete(category)}>
                        <Trash />
                      </IconButton>
                    </TableActions>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <CategoryFormModal
        open={formOpen}
        category={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
      />

      <ConfirmDialog
        open={toDelete !== null}
        title="Kategoriyani o'chirish"
        description={
          <>
            <strong>{toDelete?.name}</strong> o'chiriladi. Undagi nashrlar o'chmaydi, faqat kategoriyasiz qoladi.
          </>
        }
        confirmLabel="O'chirish"
        danger
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
