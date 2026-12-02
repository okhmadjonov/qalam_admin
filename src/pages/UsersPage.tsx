import { Pencil, Plus, Trash, Users } from "lucide-react";
import { useState } from "react";

import { getErrorMessage } from "@/api/errors";
import {
  Avatar,
  Badge,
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
  Tabs,
  useToast,
  type BadgeTone,
} from "@/components/ui";
import { useCurrentUser } from "@/features/auth/useAuth";
import { useDashboardStats } from "@/features/dashboard/hooks";
import listStyles from "@/features/lists/List.module.scss";
import { useDeleteUser, useUsers } from "@/features/users/hooks";
import { UserFormModal } from "@/features/users/UserFormModal";
import type { AdminUser, Role } from "@/types/api";
import { DEFAULT_PAGE_SIZE, ROLE_LABELS } from "@/utils/constants";
import { formatDate, formatRelative, getDisplayName, getInitials } from "@/utils/format";
import { useListParams } from "@/utils/useListParams";

const FILTER_KEYS = ["role", "is_active", "search"] as const;
type RoleTab = Role | "all";

const ROLE_TONES: Record<Role, BadgeTone> = {
  superadmin: "info",
  operator: "warning",
  user: "neutral",
};

const ACTIVE_OPTIONS = [
  { value: "true", label: "Faol" },
  { value: "false", label: "Bloklangan" },
];

export default function UsersPage() {
  const toast = useToast();
  const currentUser = useCurrentUser();
  const { values, page, setParam, setPage } = useListParams(FILTER_KEYS);
  const role: RoleTab = (["superadmin", "operator", "user"] as const).includes(values.role as Role)
    ? (values.role as Role)
    : "all";

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [toDelete, setToDelete] = useState<AdminUser | null>(null);

  const { data, isLoading, isError, error, isPlaceholderData, refetch } = useUsers({
    role: role === "all" ? "" : role,
    is_active: values.is_active,
    search: values.search,
    page,
    page_size: DEFAULT_PAGE_SIZE,
  });
  const { data: stats } = useDashboardStats();
  const byRole = stats?.users.by_role;
  const deleteMutation = useDeleteUser();

  const tabs = [
    { value: "all" as const, label: "Hammasi", count: stats?.users.total },
    { value: "superadmin" as const, label: "Super adminlar", count: byRole?.superadmin },
    { value: "operator" as const, label: "Operatorlar", count: byRole?.operator },
    { value: "user" as const, label: "Foydalanuvchilar", count: byRole?.user },
  ];

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleDelete = () => {
    if (!toDelete) return;
    deleteMutation.mutate(toDelete.id, {
      onSuccess: () => {
        toast.success("Foydalanuvchi o'chirildi");
        setToDelete(null);
        if (data && data.results.length === 1 && page > 1) setPage(page - 1);
      },
      onError: (err) => toast.error(getErrorMessage(err)),
    });
  };

  return (
    <>
      <PageHeader
        title="Foydalanuvchilar"
        description="Super adminlar, operatorlar va sayt foydalanuvchilari"
        actions={
          <Button icon={<Plus />} onClick={openCreate}>
            Yangi foydalanuvchi
          </Button>
        }
      />

      <Card>
        <div className={listStyles.toolbarRow}>
          <Tabs<RoleTab>
            label="Rol"
            items={tabs}
            value={role}
            onChange={(value) => setParam("role", value === "all" ? "" : value)}
          />
        </div>
        <div className={listStyles.toolbar}>
          <DebouncedSearch
            value={values.search}
            onCommit={(v) => setParam("search", v)}
            placeholder="Login, email, ism, telefon..."
            className={listStyles.search}
          />
          <Select
            aria-label="Holati"
            placeholder="Barcha holatlar"
            options={ACTIVE_OPTIONS}
            value={values.is_active}
            onChange={(e) => setParam("is_active", e.target.value)}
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
          <EmptyState icon={<Users />} title="Foydalanuvchi topilmadi" />
        ) : (
          <>
            <Table dimmed={isPlaceholderData}>
              <thead>
                <tr>
                  <th>Foydalanuvchi</th>
                  <th>Rol</th>
                  <th>Holati</th>
                  <th>Telefon</th>
                  <th>Ro'yxatdan o'tgan</th>
                  <th>Oxirgi kirish</th>
                  <th className="actionsCol">
                    <span className="visually-hidden">Amallar</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((user) => {
                  const isSelf = user.id === currentUser.id;
                  return (
                    <tr key={user.id}>
                      <td>
                        <CellTitle
                          media={<Avatar initials={getInitials(user)} size={36} />}
                          title={
                            <>
                              {getDisplayName(user)}
                              {isSelf && <span className={listStyles.textMuted}> (siz)</span>}
                            </>
                          }
                          subtitle={`@${user.username} · ${user.email}`}
                        />
                      </td>
                      <td>
                        <Badge tone={ROLE_TONES[user.role]}>{ROLE_LABELS[user.role]}</Badge>
                      </td>
                      <td>
                        {user.is_active ? (
                          <Badge tone="success" dot>
                            Faol
                          </Badge>
                        ) : (
                          <Badge tone="danger" dot>
                            Bloklangan
                          </Badge>
                        )}
                      </td>
                      <td className="muted">{user.phone || "—"}</td>
                      <td className="muted">{formatDate(user.date_joined)}</td>
                      <td className="muted">{user.last_login ? formatRelative(user.last_login) : "Hech qachon"}</td>
                      <td>
                        <TableActions>
                          <IconButton
                            label="Tahrirlash"
                            size="sm"
                            onClick={() => {
                              setEditing(user);
                              setFormOpen(true);
                            }}
                          >
                            <Pencil />
                          </IconButton>
                          <IconButton
                            label={isSelf ? "O'zingizni o'chira olmaysiz" : "O'chirish"}
                            size="sm"
                            variant="danger"
                            disabled={isSelf}
                            onClick={() => setToDelete(user)}
                          >
                            <Trash />
                          </IconButton>
                        </TableActions>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
            <Pagination page={page} pageSize={DEFAULT_PAGE_SIZE} count={data.count} onChange={setPage} />
          </>
        )}
      </Card>

      <UserFormModal
        open={formOpen}
        user={editing}
        currentUserId={currentUser.id}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
      />

      <ConfirmDialog
        open={toDelete !== null}
        title="Foydalanuvchini o'chirish"
        description={
          <>
            <strong>{toDelete && getDisplayName(toDelete)}</strong> va uning barcha yuklab olish so'rovlari o'chiriladi.
            Agar faqat kirishini to'xtatmoqchi bo'lsangiz, o'chirish o'rniga uni bloklang.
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
