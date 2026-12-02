import { Check, Inbox, Trash, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { getErrorMessage } from "@/api/errors";
import {
  Avatar,
  Badge,
  Card,
  CellTitle,
  ConfirmDialog,
  DebouncedSearch,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  Pagination,
  Skeleton,
  Table,
  TableActions,
  Tabs,
  useToast,
  type BadgeTone,
} from "@/components/ui";
import { useDashboardStats } from "@/features/dashboard/hooks";
import {
  useApproveRequest,
  useDeleteRequest,
  useDownloadRequests,
  useRejectRequest,
} from "@/features/downloadRequests/hooks";
import { RejectModal } from "@/features/downloadRequests/RejectModal";
import listStyles from "@/features/lists/List.module.scss";
import type { DownloadRequest, RequestStatus } from "@/types/api";
import { DEFAULT_PAGE_SIZE, REQUEST_STATUS_LABELS } from "@/utils/constants";
import { formatDateTime, formatRelative, getDisplayName, getInitials } from "@/utils/format";
import { useListParams } from "@/utils/useListParams";

const FILTER_KEYS = ["status", "search"] as const;
type StatusTab = RequestStatus | "all";

const STATUS_TONES: Record<RequestStatus, BadgeTone> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

export default function DownloadRequestsPage() {
  const toast = useToast();
  const { values, page, setParam, setPage } = useListParams(FILTER_KEYS);
  const status: StatusTab = (["pending", "approved", "rejected", "all"] as const).includes(values.status as StatusTab)
    ? (values.status as StatusTab)
    : "pending";

  const [toReject, setToReject] = useState<DownloadRequest | null>(null);
  const [toDelete, setToDelete] = useState<DownloadRequest | null>(null);

  const { data, isLoading, isError, error, isPlaceholderData, refetch } = useDownloadRequests({
    status: status === "all" ? "" : status,
    search: values.search,
    page,
    page_size: DEFAULT_PAGE_SIZE,
  });
  const { data: stats } = useDashboardStats();
  const counts = stats?.download_requests.by_status;

  const approveMutation = useApproveRequest();
  const rejectMutation = useRejectRequest();
  const deleteMutation = useDeleteRequest();

  const approve = (request: DownloadRequest) => {
    approveMutation.mutate(request.id, {
      onSuccess: () => toast.success(`${request.user.username} uchun ruxsat berildi`),
      onError: (err) => toast.error(getErrorMessage(err)),
    });
  };

  const reject = (comment: string) => {
    if (!toReject) return;
    rejectMutation.mutate(
      { id: toReject.id, comment },
      {
        onSuccess: () => {
          toast.success("So'rov rad etildi");
          setToReject(null);
        },
        onError: (err) => toast.error(getErrorMessage(err)),
      },
    );
  };

  const remove = () => {
    if (!toDelete) return;
    deleteMutation.mutate(toDelete.id, {
      onSuccess: () => {
        toast.success("So'rov o'chirildi");
        setToDelete(null);
      },
      onError: (err) => toast.error(getErrorMessage(err)),
    });
  };

  const tabs = [
    { value: "pending" as const, label: "Kutilmoqda", count: counts?.pending },
    { value: "approved" as const, label: "Tasdiqlangan", count: counts?.approved },
    { value: "rejected" as const, label: "Rad etilgan", count: counts?.rejected },
    { value: "all" as const, label: "Hammasi" },
  ];

  return (
    <>
      <PageHeader title="Yuklab olish so'rovlari" description="Foydalanuvchilarning fayllarni yuklab olish uchun so'rovlari" />

      <Card>
        <div className={listStyles.toolbarRow}>
          <Tabs<StatusTab>
            label="So'rov holati"
            items={tabs}
            value={status}
            onChange={(value) => setParam("status", value === "pending" ? "" : value)}
          />
          <DebouncedSearch
            value={values.search}
            onCommit={(v) => setParam("search", v)}
            placeholder="User yoki nashr..."
            className={listStyles.search}
          />
        </div>

        {isLoading ? (
          <div className={listStyles.skeleton}>
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} height={48} />
            ))}
          </div>
        ) : isError ? (
          <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
        ) : !data || data.results.length === 0 ? (
          <EmptyState
            icon={<Inbox />}
            title={status === "pending" ? "Kutilayotgan so'rovlar yo'q" : "So'rovlar topilmadi"}
            description={status === "pending" ? "Yangi so'rov kelganda shu yerda ko'rinadi." : undefined}
          />
        ) : (
          <>
            <Table dimmed={isPlaceholderData}>
              <thead>
                <tr>
                  <th>Foydalanuvchi</th>
                  <th>Nashr</th>
                  <th>Izoh</th>
                  <th>Holati</th>
                  <th>Yuborilgan</th>
                  <th className="actionsCol">
                    <span className="visually-hidden">Amallar</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((request) => (
                  <tr key={request.id}>
                    <td>
                      <CellTitle
                        media={<Avatar initials={getInitials(request.user)} size={36} />}
                        title={getDisplayName(request.user)}
                        subtitle={request.user.email}
                      />
                    </td>
                    <td>
                      <Link to={`/publications/${request.publication}/edit`}>
                        <strong>{request.publication_title}</strong>
                      </Link>
                    </td>
                    <td>
                      <span className={`${listStyles.clamp} ${listStyles.textMuted}`} title={request.message}>
                        {request.message || "—"}
                      </span>
                    </td>
                    <td>
                      <div className={listStyles.stackSm}>
                        <Badge tone={STATUS_TONES[request.status]} dot>
                          {REQUEST_STATUS_LABELS[request.status]}
                        </Badge>
                        {request.reviewed_by && (
                          <span className={listStyles.textMuted} title={formatDateTime(request.reviewed_at)}>
                            {request.reviewed_by}, {formatRelative(request.reviewed_at)}
                          </span>
                        )}
                        {request.admin_comment && (
                          <span className={`${listStyles.textMuted} ${listStyles.clamp}`}>«{request.admin_comment}»</span>
                        )}
                      </div>
                    </td>
                    <td className="muted" title={formatDateTime(request.created_at)}>
                      {formatRelative(request.created_at)}
                    </td>
                    <td>
                      <TableActions>
                        {request.status === "pending" && (
                          <>
                            <IconButton
                              label="Tasdiqlash"
                              size="sm"
                              variant="secondary"
                              disabled={approveMutation.isPending && approveMutation.variables === request.id}
                              onClick={() => approve(request)}
                            >
                              <Check />
                            </IconButton>
                            <IconButton label="Rad etish" size="sm" onClick={() => setToReject(request)}>
                              <X />
                            </IconButton>
                          </>
                        )}
                        <IconButton label="O'chirish" size="sm" variant="danger" onClick={() => setToDelete(request)}>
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

      <RejectModal
        request={toReject}
        loading={rejectMutation.isPending}
        onConfirm={reject}
        onClose={() => setToReject(null)}
      />

      <ConfirmDialog
        open={toDelete !== null}
        title="So'rovni o'chirish"
        description={
          toDelete?.status === "approved"
            ? "Bu so'rov tasdiqlangan. O'chirilsa, foydalanuvchi faylni yuklab ololmay qoladi."
            : "So'rov butunlay o'chiriladi."
        }
        confirmLabel="O'chirish"
        danger
        loading={deleteMutation.isPending}
        onConfirm={remove}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
