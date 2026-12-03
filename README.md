# Goalfolio — инвестиции под финансовые цели

React end-term project. Пользователь ставит финансовые цели («Квартира в Алматы», «Пенсия»), подбирает активы в каталоге из 116 акций / ETF / облигаций / REIT и распределяет покупки по целям. Система проверяет риск и концентрацию по секторам и умеет автоматически ребалансировать цель.

**Деплой:** https://react-endterm-phi.vercel.app · **Репозиторий:** https://github.com/zboogey/ReactEndterm

## Стек

React 19 + Vite · React Router 7 · Redux Toolkit · Firebase Auth + Firestore · Recharts · vite-plugin-pwa (Workbox) · react-hot-toast · `@lucasmarkes/hairline` (иллюстрации)

## Запуск

```bash
npm install
cp .env.example .env      # заполнить ключи Firebase
npm run dev               # http://localhost:5173
npm run build && npm run preview   # прод-сборка с service worker
```

### Переменные окружения

| Переменная | Где взять |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase console → Project settings → Your apps → Web |
| `VITE_FIREBASE_AUTH_DOMAIN` | там же |
| `VITE_FIREBASE_PROJECT_ID` | там же |
| `VITE_FIREBASE_STORAGE_BUCKET` | там же |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | там же |
| `VITE_FIREBASE_APP_ID` | там же |

### Настройка Firebase (один раз)

1. Создать проект на console.firebase.google.com, добавить Web App.
2. Authentication → Sign-in method → включить **Email/Password**.
3. Firestore Database → Create database.
4. Firestore → Rules → вставить содержимое `firestore.rules` → Publish.
5. Authentication → Settings → Authorized domains → добавить домен Vercel.

### Деплой на Vercel

1. Залить проект в GitHub, импортировать в Vercel (framework: Vite).
2. В Settings → Environment Variables добавить шесть `VITE_FIREBASE_*`.
3. `vercel.json` переписывает все пути на `index.html`, поэтому прямые ссылки (`/assets/12`) не дают 404.

## Страницы и роутинг

| Маршрут | Страница | Доступ | Lazy |
|---|---|---|---|
| `/` | Home — описание и быстрый поиск | public | |
| `/about` | About — методология оценки риска | public | ✓ |
| `/login`, `/signup` | вход / регистрация | public | |
| `/assets` | каталог: поиск, 6 фильтров, сортировка, пагинация | public | |
| `/assets/:id` | детали актива (10 полей) + «Добавить в цель» | public | |
| `/goals` | CRUD целей, позиции, ребалансировка | protected | ✓ |
| `/dashboard` | KPI и графики | protected | ✓ |
| `/profile` | аккаунт, список наблюдения, история покупок | protected | ✓ |
| `*` | 404 | public | |

Все страницы вложены в `MainLayout` (Navbar + OfflineBanner + `<Outlet/>` в `<Suspense>`); защищённые — во вложенном `<ProtectedRoute/>`, который ждёт восстановления сессии и редиректит на `/login` с возвратом на исходный адрес.

## Структура

```
src/
├── api/fakeApi.js            Fake API: GET /assets, /assets/:id, ?ids=, /stats (Promise + задержка + AbortSignal)
├── services/
│   ├── firebase.js           init Auth + Firestore (с офлайн-кешем IndexedDB)
│   ├── authService.js        signup/login/logout/subscribe + валидация форм
│   ├── assetsService.js      обёртка над API + in-memory кеш (TTL 60 c)
│   ├── goalsService.js       Firestore CRUD целей и аллокаций (batch-записи)
│   ├── watchlistService.js   watchlist: localStorage (гость) / Firestore (пользователь)
│   ├── storageService.js     единственный модуль, обращающийся к localStorage
│   └── portfolioMath.js      чистые функции: риск, концентрация, ребаланс, метрики
├── store/                    Redux Toolkit: authSlice, portfolioSlice, watchlistSlice
├── hooks/
│   ├── useDebounce.js        дебаунс
│   ├── useAssetsQuery.js     useAsync / useAssetsQuery / useAsset: loading-error-data, abort, защита от гонок
│   ├── useAssetFilters.js    фильтры ⇄ URL (useSearchParams)
│   ├── usePortfolioLogic.js  бизнес-логика целей, аллокаций, ребалансировки
│   ├── useWatchlist.js       список наблюдения
│   ├── useAuth.js            auth-состояние и действия с тостами
│   └── useOnlineStatus.js    online/offline
├── components/               AssetCard, FilterBar, Pagination, GoalForm, AllocateForm, Navbar, OfflineBanner, ui.jsx …
├── layouts/MainLayout.jsx
└── pages/                    10 страниц, по файлу на каждую
```

## API и модели данных

### Asset — Fake API (`src/api/fakeApi.js`, данные `public/data/assets.json`, 116 записей)

`{ id, ticker, name, assetType: Stock|ETF|Bond|REIT, sector, region: US|EU|Asia|Global, price, dividendYield, riskLevel: Low|Medium|High, peRatio, marketCap, expenseRatio, change1y, description }`

`getAssets(query)` — эмулирует `GET /assets`:

| Параметр | Описание |
|---|---|
| `q` | поиск по тикеру и названию |
| `assetType`, `sector`, `region`, `riskLevel` | точные фильтры |
| `minYield` | доходность ≥ |
| `maxPrice` | цена ≤ |
| `sort` | `price` \| `dividendYield` \| `marketCap` |
| `order` | `asc` \| `desc` |
| `page`, `limit` | пагинация (limit 6 / 12 / 24) |

Ответ: `{ data, total, page, limit, totalPages }`. `getAssetById(id)` бросает `ApiError` со `status: 404` для несуществующего id. Каждый вызов делает реальный `fetch` JSON-файла (его кеширует service worker) и ждёт 250–700 мс случайной задержки, поэтому ответы реально приходят не по порядку.

### Goal — Firestore `goals/{id}`

`{ userId, title, targetAmount, horizonYears, riskTolerance: Conservative|Balanced|Aggressive, allocatedAmount, createdAt }` — полный CRUD с валидацией (название 3–60 символов, сумма ≥ $100, срок 1–50 лет).

### Allocation — Firestore `allocations/{id}` (бизнес-операция)

`{ userId, goalId, assetId, ticker, name, sector, riskLevel, dividendYield, shares, purchasePrice, totalValue, createdAt }`

- **Покупка в цель**: одна batch-запись создаёт аллокацию и увеличивает `goal.allocatedAmount` (`increment`).
- **Проверки** перед покупкой: риск актива выше профиля цели; сектор займёт > 40% цели.
- **Ребалансировка**: позиции перевешенного сектора уменьшаются пропорционально до 40%; все аллокации и сумма цели обновляются одной batch-записью.
- **Продажа**: удаляет позицию и уменьшает сумму цели.

### Watchlist — Firestore `watchlists/{uid}` `{ assetIds }`

Гость хранит список в localStorage; после входа он сливается с аккаунтом. Правила Firestore (`firestore.rules`) дают доступ только к своим документам.

## Требования → реализация

- **Поиск и фильтры**: дебаунс 400 мс; все параметры в URL (переживают перезагрузку и кнопку «назад»); одинаковый ключ запроса не порождает новый запрос; `AbortController` + счётчик запросов отбрасывают устаревшие ответы.
- **Auth**: Firebase Email/Password; пароль ≥ 8 символов, цифра и спецсимвол, подтверждение; сессия сохраняется; состояние в Redux через `onAuthStateChanged`; имя пользователя в шапке.
- **State**: Redux для общего (auth, portfolio, watchlist); формы, модалки и поле поиска — локальный `useState`; фильтры — в URL.
- **Дашборд**: 4 KPI (стоимость, ожидаемый доход в $ и %, средневзвешенный риск, прогресс к целям). Donut по секторам: клик ведёт на `/assets?sector=…`. Столбцы по целям: клик ведёт на `/goals?goal=…`, где цель подсвечивается. Пустой портфель → статистика каталога.
- **PWA**: manifest (192/512 + maskable, `standalone`); Workbox precache app shell; `NetworkFirst` для страниц и `/data/*.json`; `offline.html` для страниц, которые ещё не открывались; индикатор онлайн/офлайн в шапке и баннер; Firestore offline-кеш держит цели и позиции читаемыми без сети.

### Как показать офлайн на защите

1. Открыть деплой, пройтись по каталогу, целям и дашборду.
2. DevTools → Application → Service Workers → Offline (или отключить сеть).
3. Посещённые страницы и каталог открываются, в шапке «Офлайн» и баннер; не посещённый URL показывает `offline.html`.
4. Включить сеть: появится тост «Соединение восстановлено».

## Скрипты

- `node scripts/generate-assets.mjs` — пересоздать `public/data/assets.json` (детерминированно)
- `node scripts/make-icons.mjs` — пересоздать PNG-иконки PWA
