import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button, Input, Modal, PasswordInput, Select, Switch, useToast } from "@/components/ui";
import { applyServerErrors } from "@/features/forms/applyServerErrors";
import listStyles from "@/features/lists/List.module.scss";
import type { AdminUser } from "@/types/api";
import { ROLE_LABELS } from "@/utils/constants";

import { useSaveUser } from "./hooks";

const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }));

function makeSchema(isEdit: boolean) {
  return z.object({
    username: z
      .string()
      .trim()
      .min(3, "Kamida 3 ta belgi")
      .max(150, "Juda uzun")
      .regex(/^[\w.@+-]+$/, "Faqat harf, raqam va @ . + - _ belgilari"),
    email: z.email("Email noto'g'ri").max(254),
    first_name: z.string().trim().max(150),
    last_name: z.string().trim().max(150),
    phone: z
      .string()
      .trim()
      .max(20)
      .refine((v) => v === "" || /^\+?[\d\s()-]{7,20}$/.test(v), "Telefon raqami noto'g'ri"),
    role: z.enum(["superadmin", "operator", "user"]),
    is_active: z.boolean(),
    password: isEdit
      ? z.string().refine((v) => v === "" || v.length >= 8, "Kamida 8 ta belgi")
      : z.string().min(8, "Kamida 8 ta belgi"),
  });
}

type UserFormValues = z.infer<ReturnType<typeof makeSchema>>;
const FIELDS = ["username", "email", "first_name", "last_name", "phone", "role", "is_active", "password"] as const;

interface UserFormModalProps {
  open: boolean;
  user: AdminUser | null;
  currentUserId: number;
  onClose: () => void;
}

export function UserFormModal({ open, user, currentUserId, onClose }: UserFormModalProps) {
  if (!open) return null;
  return <UserForm key={user?.id ?? "new"} user={user} isSelf={user?.id === currentUserId} onClose={onClose} />;
}

function UserForm({ user, isSelf, onClose }: { user: AdminUser | null; isSelf: boolean; onClose: () => void }) {
  const toast = useToast();
  const isEdit = user !== null;
  const schema = useMemo(() => makeSchema(isEdit), [isEdit]);
  const saveMutation = useSaveUser();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      username: user?.username ?? "",
      email: user?.email ?? "",
      first_name: user?.first_name ?? "",
      last_name: user?.last_name ?? "",
      phone: user?.phone ?? "",
      role: user?.role ?? "operator",
      is_active: user?.is_active ?? true,
      password: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await saveMutation.mutateAsync({ id: user?.id, payload: values });
      toast.success(isEdit ? "Foydalanuvchi saqlandi" : "Foydalanuvchi yaratildi");
      onClose();
    } catch (error) {
      const message = applyServerErrors(error, setError, FIELDS);
      if (message) toast.error(message);
    }
  });

  return (
    <Modal
      open
      size="lg"
      onClose={onClose}
      closeDisabled={isSubmitting}
      title={isEdit ? "Foydalanuvchini tahrirlash" : "Yangi foydalanuvchi"}
      description={isEdit ? undefined : "Operatorlar nashr qo'sha oladi, lekin so'rovlarni tasdiqlay olmaydi"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Bekor qilish
          </Button>
          <Button type="submit" form="user-form" loading={isSubmitting}>
            Saqlash
          </Button>
        </>
      }
    >
      <form id="user-form" className={listStyles.formGrid} onSubmit={onSubmit} noValidate autoComplete="off">
        <Input label="Login" required autoComplete="off" error={errors.username?.message} {...register("username")} />
        <Input label="Email" required type="email" autoComplete="off" error={errors.email?.message} {...register("email")} />
        <Input label="Ism" error={errors.first_name?.message} {...register("first_name")} />
        <Input label="Familiya" error={errors.last_name?.message} {...register("last_name")} />
        <Input label="Telefon" type="tel" placeholder="+998 90 123 45 67" error={errors.phone?.message} {...register("phone")} />
        {/* O'zini tahrirlaganda rol va holat maydonlari formaga ulanmaydi: ular boshlang'ich qiymati bilan yuboriladi */}
        {isSelf && user ? (
          <Select
            label="Rol"
            options={ROLE_OPTIONS}
            value={user.role}
            onChange={() => undefined}
            disabled
            hint="O'z rolingizni o'zgartira olmaysiz"
          />
        ) : (
          <Select label="Rol" options={ROLE_OPTIONS} error={errors.role?.message} {...register("role")} />
        )}
        <PasswordInput
          label={isEdit ? "Yangi parol" : "Parol"}
          required={!isEdit}
          autoComplete="new-password"
          hint={isEdit ? "O'zgartirmasangiz, bo'sh qoldiring" : "Kamida 8 ta belgi"}
          error={errors.password?.message}
          fieldClassName={listStyles.fullRow}
          {...register("password")}
        />
        <div className={listStyles.fullRow}>
          {isSelf ? (
            <Switch label="Faol" description="O'zingizni bloklay olmaysiz" checked readOnly disabled />
          ) : (
            <Switch
              label="Faol"
              description="O'chirilsa, foydalanuvchi tizimga kira olmaydi"
              {...register("is_active")}
            />
          )}
        </div>
      </form>
    </Modal>
  );
}
