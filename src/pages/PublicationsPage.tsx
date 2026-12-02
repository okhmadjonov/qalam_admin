import { Download, Eye, EyeOff, Pencil, Plus, RotateCcw, Trash } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { getErrorMessage } from "@/api/errors";
import {
  Badge,
  ButtonLink,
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
import listStyles from "@/features/lists/List.module.scss";
import { useCategories } from "@/features/categories/hooks";
import { CoverThumb } from "@/features/publications/CoverThumb";
import {
  useDeletePublication,
  useDownloadPublication,
  usePublications,
  useTogglePublished,
} from "@/features/publications/hooks";
import { PublishedBadge } from "@/features/publications/PublishedBadge";
import type { PublicationListItem } from "@/types/api";
import { DEFAULT_PAGE_SIZE, LANGUAGE_LABELS, PUBLICATION_TYPE_LABELS } from "@/utils/constants";
import { formatDate, formatFileSize, formatNumber } from "@/utils/format";
import { useListParams } from "@/utils/useListParams";

const FILTER_KEYS = ["search", "type", "category", "language", "is_published", "ordering"] as const;

const TYPE_OPTIONS = Object.entries(PUBLICATION_TYPE_LABELS).map(([value, label]) => ({ value, label }));
const LANGUAGE_OPTIONS = Object.entries(LANGUAGE_LABELS).map(([value, label]) => ({ value, label }));
const STATUS_OPTIONS = [
  { value: "true", label: "Saytda" },
  { value: "false", label: "Yashirin" },
];
const ORDERING_OPTIONS = [
  { value: "-created_at", label: "Avval yangilari" },
  { value: "created_at", label: "Avval eskilari" },
  { value: "title", label: "Nomi (A–Z)" },
  { value: "-downloads_count", label: "Ko'p yuklab olingan" },
  { value: "-views_count", label: "Ko'p ko'rilgan" },
  { value: "-published_year", label: "Nashr yili (yangi)" },
];

export default function PublicationsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { values, page, setParam, setPage, reset, hasFilters } = useListParams(FILTER_KEYS);
  const [toDelete, setToDelete] = useState<PublicationListItem | null>(null);

  const { data, isLoading, isError, error, isPlaceholderData, refetch } = usePublications({
    ...values,
    page,
    page_size: DEFAULT_PAGE_SIZE,
  });
  const { data: categories = [] } = useCategories();

  const deleteMutation = useDeletePublication();
  const toggleMutation = useTogglePublished();
  const downloadMutation = useDownloadPublication();

  const handleDelete = () => {
    if (!toDelete) return;
    deleteMutation.mutate(toDelete.id, {
      onSuccess: () => {
        toast.success("Nashr o'chirildi");
        setToDelete(null);
        // oxirgi sahifadagi yagona element o'chsa, oldingi sahifaga o'tamiz
        if (data && data.results.length === 1 && page > 1) setPage(page - 1);
      },
      onError: (err) => toast.error(getErrorMessage(err)),
    });
  };

  const handleToggle = (item: PublicationListItem) => {
    toggleMutation.mutate(
      { id: item.id, isPublished: !item.is_published },
      {
        onSuccess: () => toast.success(item.is_published ? "Nashr yashirildi" : "Nashr saytga chiqarildi"),
        onError: (err) => toast.error(getErrorMessage(err)),
      },
    );
  };

  const handleDownload = (item: PublicationListItem) => {
    downloadMutation.mutate(
      { id: item.id, name: `${item.title}.${item.file_format}` },
      { onError: (err) => toast.error(getErrorMessage(err)) },
    );
  };

  return (
    <>
      <PageHeader
        title="Nashrlar"
        description="Kitoblar, maqolalar va jurnallar"
        actions={
          <ButtonLink to="/publications/new" icon={<Plus />}>
            Yangi nashr
          </ButtonLink>
        }
      />

      <Card>
        <div className={listStyles.toolbar}>
          <DebouncedSearch
            value={values.search}
            onCommit={(v) => setParam("search", v)}
            placeholder="Sarlavha, muallif, nashriyot..."
            className={listStyles.search}
          />
          <Select
            aria-label="Turi"
            placeholder="Barcha turlar"
            options={TYPE_OPTIONS}
            value={values.type}
            onChange={(e) => setParam("type", e.target.value)}
            fieldClassName={listStyles.filter}
          />
          <Select
            aria-label="Kategoriya"
            placeholder="Barcha kategoriyalar"
            options={categories.map((c) => ({ value: String(c.id), label: c.name }))}
            value={values.category}
            onChange={(e) => setParam("category", e.target.value)}
            fieldClassName={listStyles.filter}
          />
          <Select
            aria-label="Til"
            placeholder="Barcha tillar"
            options={LANGUAGE_OPTIONS}
            value={values.language}
            onChange={(e) => setParam("language", e.target.value)}
            fieldClassName={listStyles.filter}
          />
          <Select
            aria-label="Holati"
            placeholder="Barcha holatlar"
            options={STATUS_OPTIONS}
            value={values.is_published}
            onChange={(e) => setParam("is_published", e.target.value)}
            fieldClassName={listStyles.filter}
          />
          <Select
            aria-label="Tartiblash"
            options={ORDERING_OPTIONS}
            value={values.ordering || "-created_at"}
            onChange={(e) => setParam("ordering", e.target.value === "-created_at" ? "" : e.target.value)}
            fieldClassName={listStyles.filter}
          />
          {hasFilters && (
            <Button variant="ghost" size="sm" icon={<RotateCcw />} onClick={reset}>
              Tozalash
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className={listStyles.skeleton}>
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} height={48} />
            ))}
          </div>
        ) : isError ? (
          <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
        ) : !data || data.results.length === 0 ? (
          <EmptyState
            title={hasFilters ? "Hech narsa topilmadi" : "Hali nashrlar yo'q"}
            description={hasFilters ? "Filtrlarni o'zgartirib ko'ring." : "Birinchi kitob yoki maqolani qo'shing."}
            action={
              hasFilters ? (
                <Button variant="secondary" size="sm" onClick={reset}>
                  Filtrlarni tozalash
                </Button>
              ) : (
                <ButtonLink to="/publications/new" size="sm" icon={<Plus />}>
                  Yangi nashr
                </ButtonLink>
              )
            }
          />
        ) : (
          <>
            <Table dimmed={isPlaceholderData}>
              <thead>
                <tr>
                  <th>Nashr</th>
                  <th>Turi</th>
                  <th>Kategoriya</th>
                  <th>Fayl</th>
                  <th>Holati</th>
                  <th className="num">Ko'rish / Yuklash</th>
                  <th>Qo'shilgan</th>
                  <th className="actionsCol">
                    <span className="visually-hidden">Amallar</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link to={`/publications/${item.id}/edit`}>
                        <CellTitle
                          media={<CoverThumb cover={item.cover} type={item.type} />}
                          title={item.title}
                          subtitle={item.authors.map((a) => a.full_name).join(", ") || "Muallif ko'rsatilmagan"}
                        />
                      </Link>
                    </td>
                    <td>
                      <Badge>{PUBLICATION_TYPE_LABELS[item.type]}</Badge>
                    </td>
                    <td className="muted">{item.category?.name ?? "—"}</td>
                    <td className="muted">
                      {item.file_format.toUpperCase()} · {formatFileSize(item.file_size)}
                    </td>
                    <td>
                      <PublishedBadge published={item.is_published} />
                    </td>
                    <td className="num">
                      {formatNumber(item.views_count)} / {formatNumber(item.downloads_count)}
                    </td>
                    <td className="muted">{formatDate(item.created_at)}</td>
                    <td>
                      <TableActions>
                        <IconButton label="Faylni yuklab olish" size="sm" onClick={() => handleDownload(item)}>
                          <Download />
                        </IconButton>
                        <IconButton
                          label={item.is_published ? "Saytdan yashirish" : "Saytga chiqarish"}
                          size="sm"
                          onClick={() => handleToggle(item)}
                        >
                          {item.is_published ? <EyeOff /> : <Eye />}
                        </IconButton>
                        <IconButton label="Tahrirlash" size="sm" onClick={() => navigate(`/publications/${item.id}/edit`)}>
                          <Pencil />
                        </IconButton>
                        <IconButton label="O'chirish" size="sm" variant="danger" onClick={() => setToDelete(item)}>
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

      <ConfirmDialog
        open={toDelete !== null}
        title="Nashrni o'chirish"
        description={
          <>
            <strong>{toDelete?.title}</strong> butunlay o'chiriladi: fayli, muqovasi va unga kelgan yuklab olish
            so'rovlari ham. Bu amalni qaytarib bo'lmaydi.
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
