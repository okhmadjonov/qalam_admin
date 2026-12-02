import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { authApi } from "@/api/auth.api";
import { Avatar, Badge, Button, Card, CardBody, CardFooter, CardHeader, Input, PageHeader, PasswordInput, useToast } from "@/components/ui";
import { useAuth, useCurrentUser } from "@/features/auth/useAuth";
import { applyServerErrors } from "@/features/forms/applyServerErrors";
import listStyles from "@/features/lists/List.module.scss";
import { ROLE_LABELS } from "@/utils/constants";
import { formatDate, getDisplayName, getInitials } from "@/utils/format";

import styles from "./ProfilePage.module.scss";

const profileSchema = z.object({
  first_name: z.string().trim().max(150),
  last_name: z.string().trim().max(150),
  phone: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === "" || /^\+?[\d\s()-]{7,20}$/.test(v), "Telefon raqami noto'g'ri"),
});
type ProfileValues = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    old_password: z.string().min(1, "Joriy parolni kiriting"),
    new_password: z.string().min(8, "Kamida 8 ta belgi").max(128),
    confirm_password: z.string(),
  })
  .refine((v) => v.new_password === v.confirm_password, {
    path: ["confirm_password"],
    message: "Parollar mos emas",
  })
  .refine((v) => v.new_password !== v.old_password, {
    path: ["new_password"],
    message: "Yangi parol eskisidan farq qilishi kerak",
  });
type PasswordValues = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const user = useCurrentUser();

  return (
    <>
      <PageHeader title="Profil" description="Shaxsiy ma'lumotlar va xavfsizlik" />

      <div className={styles.layout}>
        <Card className={styles.summary}>
          <CardBody className={styles.summaryBody}>
            <Avatar initials={getInitials(user)} size={72} />
            <div>
              <p className={styles.name}>{getDisplayName(user)}</p>
              <p className={styles.muted}>@{user.username}</p>
            </div>
            <Badge tone={user.role === "superadmin" ? "info" : "warning"}>{ROLE_LABELS[user.role]}</Badge>
            <dl className={styles.meta}>
              <div>
                <dt>Email</dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>Ro'yxatdan o'tgan</dt>
                <dd>{formatDate(user.date_joined)}</dd>
              </div>
            </dl>
          </CardBody>
        </Card>

        <div className={styles.forms}>
          <ProfileForm />
          <PasswordForm />
        </div>
      </div>
    </>
  );
}

function ProfileForm() {
  const user = useCurrentUser();
  const { setUser } = useAuth();
  const toast = useToast();
  const mutation = useMutation({ mutationFn: authApi.updateMe });

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { first_name: user.first_name, last_name: user.last_name, phone: user.phone },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const updated = await mutation.mutateAsync(values);
      setUser(updated);
      reset({ first_name: updated.first_name, last_name: updated.last_name, phone: updated.phone });
      toast.success("Profil saqlandi");
    } catch (error) {
      const message = applyServerErrors(error, setError, ["first_name", "last_name", "phone"]);
      if (message) toast.error(message);
    }
  });

  return (
    <Card>
      <CardHeader title="Shaxsiy ma'lumotlar" />
      <form onSubmit={onSubmit} noValidate>
        <CardBody className={listStyles.formGrid}>
          <Input label="Ism" error={errors.first_name?.message} {...register("first_name")} />
          <Input label="Familiya" error={errors.last_name?.message} {...register("last_name")} />
          <Input label="Telefon" type="tel" error={errors.phone?.message} {...register("phone")} />
          <Input label="Email" value={user.email} disabled hint="Email'ni faqat super admin o'zgartira oladi" readOnly />
        </CardBody>
        <CardFooter>
          <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
            Saqlash
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

function PasswordForm() {
  const toast = useToast();
  const { logout } = useAuth();
  const mutation = useMutation({ mutationFn: authApi.changePassword });

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { old_password: "", new_password: "", confirm_password: "" },
  });

  const onSubmit = handleSubmit(async ({ old_password, new_password }) => {
    try {
      await mutation.mutateAsync({ old_password, new_password });
      reset();
      toast.success("Parol o'zgartirildi. Yangi parol bilan qaytadan kiring.");
      // xavfsizlik uchun: parol almashganda sessiyani yopamiz
      await logout();
    } catch (error) {
      const message = applyServerErrors(error, setError, ["old_password", "new_password"]);
      if (message) toast.error(message);
    }
  });

  return (
    <Card>
      <CardHeader title="Parolni o'zgartirish" description="Parol o'zgargach, tizimdan chiqib, qaytadan kirasiz" />
      <form onSubmit={onSubmit} noValidate autoComplete="off">
        <CardBody className={listStyles.formStack}>
          <PasswordInput
            label="Joriy parol"
            autoComplete="current-password"
            error={errors.old_password?.message}
            {...register("old_password")}
          />
          <div className={listStyles.formGrid}>
            <PasswordInput
              label="Yangi parol"
              autoComplete="new-password"
              error={errors.new_password?.message}
              {...register("new_password")}
            />
            <PasswordInput
              label="Yangi parolni takrorlang"
              autoComplete="new-password"
              error={errors.confirm_password?.message}
              {...register("confirm_password")}
            />
          </div>
        </CardBody>
        <CardFooter>
          <Button type="submit" loading={isSubmitting}>
            Parolni o'zgartirish
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
