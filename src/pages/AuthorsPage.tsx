import { Pencil, Plus, Trash, UserPen } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { getErrorMessage } from "@/api/errors";
import {
  Avatar,
  Button,
  Card,
  CellTitle,
  ConfirmDialog,
  DebouncedSearch,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  Pagination,
  Select,
  Skeleton,
  Table,
  TableActions,
  useToast,
} from "@/components/ui";
import { AuthorFormModal } from "@/features/authors/AuthorFormModal";
import { useAuthors, useDeleteAuthor } from "@/features/authors/hooks";
import listStyles from "@/features/lists/List.module.scss";
import type { Author } from "@/types/api";
import { DEFAULT_PAGE_SIZE } from "@/utils/constants";
import { formatDate, formatNumber } from "@/utils/format";
import { useListParams } from "@/utils/useListParams";

const FILTER_KEYS = ["search", "ordering", "new"] as const;
const ORDERING_OPTIONS = [
  { value: "full_name", label: "Ismi (A–Z)" },
  { value: "-created_at", label: "Avval yangilari" },
  { value: "-publications_count", label: "Ko'p nashrli" },
];

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  return `${parts[0]?.charAt(0) ?? ""}${parts[1]?.charAt(0) ?? ""}`.toUpperCase() || "?";
}

export default function AuthorsPage() {
  const toast = useToast();
  const { values, page, setParam, setPage } = useListParams(FILTER_KEYS);
  const [editing, setEditing] = useState<Author | null>(null);
  const [formOpen, setFormOpen] = useState(values.new === "1");
  const [toDelete, setToDelete] = useState<Author | null>(null);

  const { data, isLoading, isError, error, isPlaceholderData, refetch } = useAuthors({
    search: values.search,
    ordering: values.ordering,
    page,
    page_size: DEFAULT_PAGE_SIZE,
  });
  const deleteMutation = useDeleteAuthor();

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    if (values.new) setParam("new", "");
  };

  const handleDelete = () => {
    if (!toDelete) return;
    deleteMutation.mutate(toDelete.id, {
      onSuccess: () => {
        toast.success("Muallif o'chirildi");
        setToDelete(null);
        if (data && data.results.length === 1 && page > 1) setPage(page - 1);
      },
      onError: (err) => toast.error(getErrorMessage(err)),
    });
  };

  return (
    <>
      <PageHeader
        title="Mualliflar"
        description="Kitob va maqolalar mualliflari"
        actions={
          <Button icon={<Plus />} onClick={openCreate}>
            Yangi muallif
          </Button>
        }
      />

      <Card>
        <div className={listStyles.toolbar}>
          <DebouncedSearch
            value={values.search}
            onCommit={(v) => setParam("search", v)}
            placeholder="Muallif ismi..."
            className={listStyles.search}
          />
          <Select
            aria-label="Tartiblash"
            options={ORDERING_OPTIONS}
            value={values.ordering || "full_name"}
            onChange={(e) => setParam("ordering", e.target.value === "full_name" ? "" : e.target.value)}
            fieldClassName={listStyles.filter}
          />
        </div>

        {isLoading ? (
          <div className={listStyles.skeleton}>
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} height={44} />
            ))}
          </div>
        ) : isError ? (
          <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
        ) : !data || data.results.length === 0 ? (
          <EmptyState
            icon={<UserPen />}
            title={values.search ? "Muallif topilmadi" : "Hali mualliflar yo'q"}
            action={
              !values.search && (
                <Button size="sm" icon={<Plus />} onClick={openCreate}>
                  Yangi muallif
                </Button>
              )
            }
          />
        ) : (
          <>
            <Table dimmed={isPlaceholderData}>
              <thead>
                <tr>
                  <th>Muallif</th>
                  <th>Biografiya</th>
                  <th className="num">Nashrlar</th>
                  <th>Qo'shilgan</th>
                  <th className="actionsCol">
                    <span className="visually-hidden">Amallar</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((author) => (
                  <tr key={author.id}>
                    <td>
                      <CellTitle
                        media={<Avatar initials={initialsOf(author.full_name)} src={author.photo} size={38} />}
                        title={author.full_name}
                      />
                    </td>
                    <td>
                      <span className={`${listStyles.clamp} ${listStyles.textMuted}`}>{author.bio || "—"}</span>
                    </td>
                    <td className="num">
                      {author.publications_count ? (
                        <Link to={`/publications?search=${encodeURIComponent(author.full_name)}`}>
                          {formatNumber(author.publications_count)}
                        </Link>
                      ) : (
                        "0"
                      )}
                    </td>
                    <td className="muted">{formatDate(author.created_at)}</td>
                    <td>
                      <TableActions>
                        <IconButton
                          label="Tahrirlash"
                          size="sm"
                          onClick={() => {
                            setEditing(author);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil />
                        </IconButton>
                        <IconButton label="O'chirish" size="sm" variant="danger" onClick={() => setToDelete(author)}>
                          <Trash />
                        </IconButton>
                      </TableActions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <Pagination page={page} pageSize={DEFAULT_PAGE_SIZE} count={data.count} onChange={setPage} />
          </>
        )}
      </Card>

      <AuthorFormModal open={formOpen} author={editing} onClose={closeForm} />

      <ConfirmDialog
        open={toDelete !== null}
        title="Muallifni o'chirish"
        description={
          <>
            <strong>{toDelete?.full_name}</strong> o'chiriladi. Uning nashrlari o'chmaydi, faqat ulardan muallif sifatida
            olib tashlanadi.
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
