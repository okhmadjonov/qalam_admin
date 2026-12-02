import { ButtonLink } from "@/components/ui";

import { StatusPage } from "./StatusPage";

export default function NotFoundPage() {
  return (
    <StatusPage
      code="404"
      title="Sahifa topilmadi"
      description="Siz qidirgan sahifa mavjud emas yoki boshqa joyga ko'chirilgan."
      action={<ButtonLink to="/">Bosh sahifaga qaytish</ButtonLink>}
    />
  );
}
