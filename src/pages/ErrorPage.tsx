import { isRouteErrorResponse, useRouteError } from "react-router";

import { Button } from "@/components/ui";

import { StatusPage } from "./StatusPage";

/** Kutilmagan xato bo'lganda (masalan, sahifa kodi yuklanmasa) */
export default function ErrorPage() {
  const error = useRouteError();

  if (import.meta.env.DEV) {
    console.error(error);
  }

  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <StatusPage
      fullscreen
      code={notFound ? "404" : "Xato"}
      title={notFound ? "Sahifa topilmadi" : "Nimadir noto'g'ri ketdi"}
      // foydalanuvchiga texnik tafsilotlarni ko'rsatmaymiz
      description={
        notFound
          ? "Siz qidirgan sahifa mavjud emas."
          : "Sahifani ko'rsatishda xatolik yuz berdi. Sahifani yangilab ko'ring."
      }
      action={<Button onClick={() => window.location.assign("/")}>Bosh sahifani yangilash</Button>}
    />
  );
}
