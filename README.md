# Домашняя выпечка — сайт-каталог с оплатой через ЮKassa

Современный многостраничный сайт-каталог домашней выпечки на Next.js 14 (App Router), TypeScript, TailwindCSS и Framer Motion. Поддерживает динамическое меню из CSV / Google Sheets, корзину с сохранением в localStorage, онлайн-оплату через ЮKassa и уведомления о заказах в Telegram.

## Возможности

- 📦 Меню из CSV-файла (`data/menu.csv`) или Google Sheets (опубликованный CSV-URL)
- 🛒 Корзина с сохранением в `localStorage`, обновлением количества и удалением позиций
- 💳 Оплата через ЮKassa: банковские карты РФ, СБП, YooMoney, QR
- 🔔 Уведомления о новых заказах и сменах статусов в Telegram
- 🔍 Поиск по меню, фильтры по разделам, sticky-панель
- 🎨 Food-style UI, плавные анимации Framer Motion, mobile-first
- 🖼️ Локальные изображения (без VPN), `next/image` с lazy loading
- 🛡️ Security headers (CSP, HSTS, X-Frame-Options и т.д.), валидация Zod, проверка webhook ЮKassa
- 🧠 SEO: OpenGraph, мета-теги, `sitemap.xml`, `robots.txt`, JSON-LD Schema.org
- ♻️ ISR/revalidate (600 c) и in-memory кэш меню (TTL 10 мин)

## Стек

- Next.js 14 (App Router) + React 18 + TypeScript
- TailwindCSS + Framer Motion
- Zod (валидация), papaparse (CSV)
- Node.js runtime для API-роутов

## Быстрый старт

```bash
# 1. Установить зависимости
npm install

# 2. Скопировать переменные окружения
cp .env.example .env.local
# и заполнить значения (см. ниже)

# 3. Запустить dev-сервер
npm run dev
# → http://localhost:3000

# 4. Прод-сборка
npm run build
npm run start
```

## Структура проекта

```
src/
├── app/
│   ├── api/
│   │   ├── menu/route.ts            # GET /api/menu
│   │   ├── search/route.ts          # GET /api/search?q=
│   │   └── payment/
│   │       ├── create/route.ts      # POST /api/payment/create
│   │       └── webhook/route.ts     # POST /api/payment/webhook
│   ├── checkout/                    # Оформление, success/cancel
│   ├── menu/page.tsx                # Каталог
│   ├── about / contacts / delivery
│   ├── layout.tsx                   # Header/Footer/CartProvider/SEO
│   ├── sitemap.ts / robots.ts       # SEO
│   └── page.tsx                     # Главная
├── components/                      # UI: Header, Footer, ProductCard, Cart...
├── lib/
│   ├── menu.ts                      # Загрузка и кэш CSV/Sheets
│   ├── yookassa.ts                  # Клиент ЮKassa + проверка webhook
│   ├── telegram.ts                  # Уведомления в Telegram
│   ├── orders.ts                    # In-memory заказы (заменить на БД при необходимости)
│   ├── validation.ts                # Zod-схемы
│   └── env.ts                       # ENV
└── types/
    └── menu.ts
data/menu.csv                        # Локальный CSV меню (fallback)
public/images/menu/*.svg             # Локальные изображения товаров
```

## Настройка меню (CSV / Google Sheets)

### Структура CSV

```
id,section,subcategory,name,description,price,weight,unit,photo,available,sort
1,Хлеб,,Деревенский ржаной,"Цельнозерновой ржаной хлеб...",420,750,г,/images/menu/rye-bread.svg,true,10
2,Пироги,Сладкие,Шарлотка с яблоками,"...",550,600,г,/images/menu/charlotte.svg,true,40
```

| Поле          | Описание                                                                 |
|---------------|--------------------------------------------------------------------------|
| `id`          | Уникальный идентификатор товара (строка)                                 |
| `section`     | Раздел: «Хлеб», «Пироги», «Торты» и т.д. (обязательно)                   |
| `subcategory` | Подкатегория. Если пусто — товар отображается прямо в `section` (без «Другое») |
| `name`        | Название товара                                                          |
| `description` | Описание                                                                 |
| `price`       | Цена в рублях, число                                                     |
| `weight`      | Вес/объём, число                                                         |
| `unit`        | Единица измерения: `г`, `шт`, `мл` и т.д.                                |
| `photo`       | Путь к изображению. Локально: `/images/menu/...`. Опционально URL.       |
| `available`   | `true`/`false` — доступен ли товар                                       |
| `sort`        | Порядок сортировки внутри раздела/подкатегории, число                    |

### Локальный CSV

По умолчанию используется `data/menu.csv` в корне проекта. Просто отредактируйте файл — изменения применятся при перезапуске или после revalidate.

### Google Sheets как источник

1. Создайте таблицу с шапкой как в примере выше.
2. **Файл → Поделиться → Опубликовать в интернете** → выберите лист и формат **CSV** → опубликовать.
3. Скопируйте полученную ссылку (заканчивается на `output=csv`) и положите в `.env.local`:

```
MENU_GOOGLE_SHEET_CSV_URL=https://docs.google.com/spreadsheets/d/.../pub?gid=0&single=true&output=csv
```

При наличии переменной приложение использует Google Sheets, при ошибке загрузки — откатывается на локальный `data/menu.csv`. Кэш меню — 10 минут (in-memory) + ISR 600 секунд для страниц.

## Настройка ЮKassa

1. Зарегистрируйтесь и пройдите модерацию на [yookassa.ru](https://yookassa.ru/).
2. В личном кабинете возьмите **Shop ID** и **Secret key** (раздел «Интеграция → Ключи API»).
3. Заполните `.env.local`:

```
YOOKASSA_SHOP_ID=12345
YOOKASSA_SECRET_KEY=test_xxxxxxxxxx
YOOKASSA_RETURN_URL=https://your-domain.tld/checkout/success
YOOKASSA_WEBHOOK_SECRET=optional_shared_secret
```

4. В личном кабинете ЮKassa в разделе «HTTP-уведомления» добавьте URL webhook'а:

```
https://your-domain.tld/api/payment/webhook
```

И включите события: `payment.succeeded`, `payment.canceled`, `payment.waiting_for_capture`.

### Как работает оплата

1. Пользователь оформляет заказ в `/checkout`.
2. `POST /api/payment/create` валидирует данные через Zod и **пересчитывает цену на бэкенде** по актуальному меню.
3. Создаётся платёж в ЮKassa с `Idempotence-Key` (UUID).
4. Пользователь редиректится на `confirmation_url` ЮKassa.
5. После оплаты ЮKassa отправляет webhook, который проверяется по списку IP YooKassa и опционально по `X-Yookassa-Secret`. Затем статус платежа дополнительно подтверждается прямым запросом к API ЮKassa.

### Проверка webhook

- IP source check — список IP ЮKassa захардкожен в `src/lib/yookassa.ts`.
- Опционально — shared secret через `YOOKASSA_WEBHOOK_SECRET` и заголовок `X-Yookassa-Secret`.
- После приёма события сервер делает `GET /payments/{id}` для подтверждения статуса.

## Настройка Telegram уведомлений

1. Создайте бота через [@BotFather](https://t.me/BotFather), получите `BOT_TOKEN`.
2. Узнайте `chat_id`: напишите боту что-нибудь и откройте `https://api.telegram.org/bot<TOKEN>/getUpdates`, либо используйте [@userinfobot](https://t.me/userinfobot) для личного chat_id.
3. Добавьте в `.env.local`:

```
TELEGRAM_BOT_TOKEN=123456:ABC...
TELEGRAM_CHAT_ID=123456789
```

При создании заказа и при изменении статуса оплаты в Telegram придёт сообщение с составом заказа и контактами.

## Безопасность

- ✅ Валидация всех входящих данных через Zod (`src/lib/validation.ts`).
- ✅ Цена пересчитывается на бэкенде — нельзя подделать стоимость.
- ✅ `Idempotence-Key` для каждого платежа.
- ✅ Webhook проверяется по IP и опциональному shared secret.
- ✅ Security headers: CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy (см. `next.config.mjs`).
- ✅ `dangerouslySetInnerHTML` используется только для безопасного JSON-LD из `JSON.stringify`.
- ✅ Endpoint'ы оплаты и checkout помечены `dynamic="force-dynamic"` и `Cache-Control: no-store`.
- ⚠️ Для продакшна включите HTTPS (через Vercel это автоматически, на VPS — через nginx/Caddy/Let's Encrypt).

## API

| Метод | Путь                       | Описание                                                                  |
|-------|----------------------------|---------------------------------------------------------------------------|
| GET   | `/api/menu`                | Полное меню в JSON                                                        |
| GET   | `/api/search?q=…`          | Поиск товаров по подстроке (имя, описание, раздел, подкатегория)          |
| POST  | `/api/payment/create`      | Создание заказа и платежа в ЮKassa, возвращает `paymentUrl`               |
| POST  | `/api/payment/webhook`     | Webhook от ЮKassa, проверяет IP/secret и обновляет статус                 |

## ENV переменные

См. `.env.example`. Краткий список:

| Переменная                     | Назначение                                                       |
|--------------------------------|------------------------------------------------------------------|
| `SITE_URL`                     | Базовый URL сайта (для метаданных и sitemap)                     |
| `YOOKASSA_SHOP_ID`             | Shop ID ЮKassa                                                   |
| `YOOKASSA_SECRET_KEY`          | Secret key ЮKassa                                                |
| `YOOKASSA_RETURN_URL`          | URL возврата после оплаты                                        |
| `YOOKASSA_WEBHOOK_SECRET`      | Опциональный shared secret для webhook                           |
| `TELEGRAM_BOT_TOKEN`           | Токен Telegram-бота                                              |
| `TELEGRAM_CHAT_ID`             | Chat ID для уведомлений                                          |
| `MENU_GOOGLE_SHEET_CSV_URL`    | URL опубликованного Google Sheet в формате CSV (опционально)     |

## Деплой

### Vercel

1. Импортируйте репозиторий на [vercel.com](https://vercel.com).
2. В Project Settings → Environment Variables добавьте переменные из `.env.example`.
3. Установите домен и перезапустите деплой. HTTPS включается автоматически.

### Docker

```bash
docker build -t homemade-bakery .
docker run -p 3000:3000 --env-file .env.local homemade-bakery
```

`Dockerfile` основан на `node:20-alpine` и использует Next.js standalone output. См. также `docker-compose.yml`.

### VPS

1. Установите Node.js ≥ 20.
2. Соберите проект: `npm ci && npm run build`.
3. Запустите через systemd / pm2: `npm run start`.
4. Настройте reverse proxy (nginx/Caddy) с HTTPS (Let's Encrypt).

## Скрипты

| Команда          | Действие                          |
|------------------|-----------------------------------|
| `npm run dev`    | Dev-сервер на http://localhost:3000 |
| `npm run build`  | Production-сборка                 |
| `npm run start`  | Запуск собранной версии           |
| `npm run lint`   | ESLint                            |
| `npm run typecheck` | Проверка типов TypeScript       |

## Дальнейшее развитие

- Заменить in-memory `orders.ts` на БД (Postgres + Prisma / Supabase / KV).
- Добавить личный кабинет, историю заказов.
- Добавить промокоды и систему лояльности.
- Подключить аналитику (Yandex.Metrika / Plausible).
- Email-уведомления (Resend, SendGrid).

## Лицензия

MIT
