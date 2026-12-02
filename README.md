# Qalamhaqi Admin

Kutubxona (kitoblar, maqolalar, jurnallar) boshqaruv paneli. React 19 + TypeScript + SCSS Modules, Vite 8.
Backend: `../qalam_backend` (Django REST Framework).

## Ishga tushirish

```bash
# 1. Backend ishlab turgan bo'lsin: http://127.0.0.1:8000
# 2. Admin:
npm install
npm run dev        # http://localhost:5174
```

| Buyruq | Vazifasi |
|---|---|
| `npm run dev` | Dev server (`/api` va `/media` Django'ga proxy qilinadi) |
| `npm run build` | Tip tekshiruvi + production build (`dist/`) |
| `npm run lint` | oxlint |
| `npm run preview` | Build'ni lokal ko'rish |

Panelga faqat `superadmin` va `operator` rolidagilar kira oladi.

## Papka tuzilmasi

```
src/
├── api/          axios client, token, refresh, har bir resurs uchun so'rovlar, query kalitlari
├── app/          providerlar, router, React Query client, lazy sahifalar
├── components/   qayta ishlatiladigan UI (components/ui: Button, Input, Modal, Table, Toast...)
├── features/     biznes-mantiq: auth, publications, authors, categories, downloadRequests, users, dashboard
├── layouts/      AdminLayout (sidebar + header), AuthLayout
├── pages/        har bir route uchun sahifa
├── styles/       tema (CSS o'zgaruvchilari), mixin'lar, reset
├── types/        API tiplari
└── utils/        formatlash, fayl, URL, tema, hook'lar
```

## Xavfsizlik

- **access_token** faqat JS xotirasida (`api/tokenStore.ts`). localStorage/sessionStorage ishlatilmaydi.
- **refresh_token** httpOnly + SameSite=Lax cookie'da (`Path=/api/v1/auth/`). JS uni o'qiy olmaydi.
- 401 bo'lsa avtomatik refresh. Bir vaqtda bir nechta so'rov 401 olsa ham, refresh bitta (single-flight).
  Tablar orasida Web Locks API bilan navbatga qo'yiladi.
- Bir tabda logout qilinsa, boshqa tablar ham chiqadi (`BroadcastChannel`).
- Rol tekshiruvi: oddiy user to'g'ri parol bilan kirsa ham, sessiyasi darhol yopiladi.
  Sahifalar `RequireRole` bilan himoyalangan (asosiy himoya baribir backend'da).
- Logout va sessiya tugaganda React Query keshi tozalanadi.
- Login'dan keyingi qaytish manzili faqat ichki yo'l bo'lishi mumkin (open redirect himoyasi).
- Rasm va linklar faqat `http(s)` bo'lsa ko'rsatiladi (`getSafeUrl`). `dangerouslySetInnerHTML` ishlatilmaydi.
- Barcha formalar `zod` bilan tekshiriladi. Fayl turi va hajmi yuklashdan oldin tekshiriladi.
- Fayllar himoyalangan endpoint orqali `blob` qilib yuklab olinadi. Fayl nomi tozalanadi.
- Production build'ga Content-Security-Policy meta qo'shiladi, sourcemap o'chirilgan.
- Backend'da login (10/daqiqa) va register (5/daqiqa) uchun urinishlar cheklangan.

## Production (nginx) uchun eslatma

Admin va API bitta domenda bo'lishi kerak (masalan, `admin.qalam.uz` → `dist/`, `admin.qalam.uz/api/` → Django).
nginx'da qo'shimcha sarlavhalar: `X-Frame-Options: DENY` (yoki CSP `frame-ancestors 'none'`),
`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`.
