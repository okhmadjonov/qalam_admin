import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router";
import { z } from "zod";

import { parseApiError } from "@/api/errors";
import { Button, Input, PasswordInput } from "@/components/ui";
import { AccessDeniedError } from "@/features/auth/authContext";
import { useAuth } from "@/features/auth/useAuth";
import { getSafeRedirect } from "@/utils/url";

import styles from "./LoginPage.module.scss";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Loginni kiriting").max(150, "Login juda uzun"),
  password: z.string().min(1, "Parolni kiriting").max(128, "Parol juda uzun"),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await login(values);
      const from = (location.state as { from?: unknown } | null)?.from;
      navigate(getSafeRedirect(from), { replace: true });
    } catch (error) {
      // xato bo'lsa parolni tozalaymiz
      resetField("password");
      if (error instanceof AccessDeniedError) {
        setFormError(error.message);
        return;
      }
      const { status, message } = parseApiError(error);
      // 401: login yoki parol noto'g'ri. Qaysi biri xato ekanini aytmaymiz (xavfsizlik)
      setFormError(status === 401 ? "Login yoki parol noto'g'ri." : message);
    }
  });

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <h1>Kirish</h1>
        <p>Admin panel akkauntingizga kiring</p>
      </div>

      <form className={styles.form} onSubmit={onSubmit} noValidate>
        {formError && (
          <div className={styles.alert} role="alert">
            {formError}
          </div>
        )}

        <Input
          label="Login"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          error={errors.username?.message}
          {...register("username")}
        />

        <PasswordInput
          label="Parol"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
          Kirish
        </Button>
      </form>

      <p className={styles.footer}>
        Akkauntingiz yo'qmi? <strong>Super admin bilan bog'laning.</strong>
      </p>
    </div>
  );
}
