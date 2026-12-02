import { ButtonLink } from "@/components/ui";

import { StatusPage } from "./StatusPage";

export default function ForbiddenPage() {
  return (
    <StatusPage
      code="403"
      title="Ruxsat yo'q"
      description="Bu bo'lim faqat super admin uchun. Kerak bo'lsa, super admin bilan bog'laning."
      action={<ButtonLink to="/">Bosh sahifaga qaytish</ButtonLink>}
    />
  );
}
