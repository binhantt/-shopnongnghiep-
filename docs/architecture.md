# Shop Nông Nghiệp — Kiến Trúc & Tổng Quan Dự Án

> **Dự án:** Nền tảng thương mại điện tử nông sản hữu cơ (Organic Marketplace)  
> **Tên thương hiệu:** GreenHarvest  
> **Mô tả:** Marketplace nông sản hữu cơ với trái cây, rau củ và giao hàng farm-to-table

---

## 1. Tổng Quan Kiến Trúc

Hệ thống gồm **2 thành phần chính**:

```
┌──────────────────────────────────────────────────────────────────┐
│                        shopnongnghiep/                          │
│                                                                  │
│  ┌──────────────────────────┐  ┌──────────────────────────────┐ │
│  │       backend/           │  │         frontend/            │ │
│  │  NestJS 11 + PostgreSQL  │  │  Next.js 16 + React 19      │ │
│  │  Port 3000 (mTLS option) │  │  Port 3001 (dev)            │ │
│  │  REST API /api/*         │  │  Rewrite /api/* → backend    │ │
│  └──────────────────────────┘  └──────────────────────────────┘ │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────────┐│
│  │  start_frontend.bat — chạy pnpm dev ở frontend/             ││
│  └──────────────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────────┘
```

- **Frontend** gọi API qua Next.js rewrites (`/api/*` → `http://127.0.0.1:3000/api/*`)
- **Authentication** dùng HttpOnly cookie + JWT access token + fingerprint (localStorage)

---

## 2. Công Nghệ & Phiên Bản

### Backend

| Công nghệ | Phiên bản | Ghi chú |
|---|---|---|
| NestJS | 11.x | Framework chính |
| Node.js | — | TypeScript 5.7 |
| PostgreSQL | — | Raw `pg` driver, không ORM |
| TypeScript | 5.7.x | Decorators, ES2023 |
| RxJS | 7.x | Reactive patterns |
| node-forge | 1.4 | Tạo chứng chỉ mTLS |
| dotenv | 16.x | Cấu hình môi trường |

### Frontend

| Công nghệ | Phiên bản | Ghi chú |
|---|---|---|
| Next.js | 16.2.7 | App Router |
| React | 19.2.4 | Server & Client Components |
| Zustand | 5.x | State management |
| Tailwind CSS | 4.x | Styling utility-first |
| Radix UI Icons | 1.3 | Icon set |
| Radix UI Colors | 3.0 | Color tokens |

---

## 3. Backend — Cấu Trúc Chi Tiết

```
backend/
├── src/
│   ├── main.ts                          # Bootstrap: CORS, global prefix, mTLS, upload serving
│   ├── app.module.ts                    # Root module (imports 18 feature modules + RateLimitGuard)
│   ├── app.controller.ts                # GET / (Hello), GET /health
│   ├── app.service.ts                   # Health check (DB ping)
│   │
│   ├── infrastructure/
│   │   └── database/
│   │       ├── database.module.ts       # Global module — pool + migration provider
│   │       ├── database-migration.service.ts  # Auto-create DB + run SQL migrations
│   │       ├── pg-pool.provider.ts      # PG Pool factory từ DATABASE_URL
│   │       └── migrations/              # 38 file SQL migration
│   │
│   ├── shared/                          # Tiện ích dùng chung
│   │   ├── env.ts                       # getEnv() helper
│   │   ├── bulkheads/                   # Bulkhead pattern (max concurrent + max queue)
│   │   ├── circuit-breakers/            # Circuit breaker (failure/open/success thresholds)
│   │   ├── http/                        # Fetch-based HTTP client với retry
│   │   ├── rate-limit/                  # Sliding-window rate limiter (global guard)
│   │   └── retry/                       # Exponential backoff với jitter
│   │
│   └── services/                        # 18 feature modules
│       ├── identity/                    # Auth, users, ABAC (core)
│       ├── products/                    # Product CRUD + images
│       ├── categories/                  # Category CRUD + images
│       ├── cart/                        # Shopping cart + checkout
│       ├── orders/                      # Orders, tracking, returns, cancel, warehouse
│       ├── pay/                         # Wallet, SePay, QR topup, gateway
│       ├── notifications/              # SSE realtime notifications
│       ├── sagas/                       # Cross-module event coordination
│       ├── storefront/                  # Hero banner, storefront data
│       ├── chatbot/                     # AI chatbot (OpenAI/Gemini/Groq)
│       ├── chat-messages/              # Chat message persistence
│       ├── activity-logs/             # Ghi log thao tác người dùng
│       ├── idempotency/                # Chống gửi lặp request
│       ├── encryption/                 # AES-256-GCM mã hóa payload
│       ├── mtls/                       # mutual TLS middleware
│       ├── cdc/                        # Change Data Capture (Debezium + Kafka)
│       ├── observability/             # Logging, Prometheus metrics, Jaeger tracing
│       └── settings/                   # Key-value system settings
│
├── certs/mtls/                         # Chứng chỉ mTLS (dev self-signed)
├── scripts/                            # Script generate chứng chỉ mTLS
├── test/                               # E2E tests
├── uploads/                            # File upload (categories/, products/)
├── .env.example                        # 39+ biến cấu hình mẫu
└── package.json
```

### 3.1 Database

- **PostgreSQL**, kết nối qua `pg` driver (raw pool, **không ORM**)
- Migration tự động qua `DATABASE_AUTO_MIGRATE=true`
- `DATABASE_ADMIN_URL` dùng để auto-create database nếu chưa tồn tại
- **38 migration files** theo thứ tự đánh số

**Các bảng chính:**

| Migration | Bảng | Mô tả |
|---|---|---|
| 001 | `users`, `roles`, `user_roles`, `abac_policies` | Identity + ABAC |
| 002-004 | `products`, `product_details`, `product_images` | Sản phẩm |
| 005-011 | `orders`, `order_items`, `order_delivery_trackings`, `order_status_trackings`, `order_return_reasons`, `order_cancel_reasons`, `warehouse_exports` | Đơn hàng |
| 012, 018 | `categories`, `category_images` | Danh mục |
| 019 | `cart_items` | Giỏ hàng |
| 020-024 | `pay_wallets`, `pay_abac`, `sepay_webhook`, `pay_webhook_events` | Thanh toán |
| 027 | `user_activity_logs` | Activity logs |
| 029 | `idempotency_keys` | Idempotency |
| 030 | `notifications` | Thông báo |
| 031 | `outbox_events` | Outbox pattern |
| 032-034 | `system_settings` | Cài đặt hệ thống |
| 035-038 | `chat_messages` | Tin nhắn chatbot |

### 3.2 Authentication & Authorization

```
┌─────────────────────────────────────────────┐
│              Identity Module                 │
│                                              │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐ │
│  │ Email/   │   │ Google   │   │ JWT +    │ │
│  │ Password │   │ OAuth    │   │ Finger-  │ │
│  │ (bcrypt) │   │ (idToken)│   │ print    │ │
│  └──────────┘   └──────────┘   └──────────┘ │
│       │              │              │        │
│       └──────────────┴──────────────┘        │
│                      │                       │
│                      ▼                       │
│  ┌──────────────────────────────────────┐    │
│  │       Identity Service               │    │
│  │  (register, login, refresh, logout)  │    │
│  └──────────────────────────────────────┘    │
│                      │                       │
│         ┌────────────┴────────────┐          │
│         ▼                        ▼          │
│  ┌──────────┐              ┌──────────┐      │
│  │ HttpOnly │              │  ABAC    │      │
│  │ Cookie   │              │  Guard   │      │
│  │ (JWT)    │              │ @Abac()  │      │
│  └──────────┘              └──────────┘      │
└─────────────────────────────────────────────┘
```

- **2 phương thức đăng nhập:** Email/password (bcrypt) + Google OAuth (idToken verification)
- **JWT access token:** 15 phút (mặc định), gửi qua HttpOnly cookie + `Authorization` header
- **Refresh token:** 7 ngày, rotation (old token revoked on refresh)
- **Fingerprint:** Lưu localStorage, gửi header `x-token-fingerprint`
- **ABAC (Attribute-Based Access Control):** `@Abac(action, resource)` decorator + `AbacGuard` — policy lưu trong DB theo role

### 3.3 Resilience Patterns

| Pattern | Module | Mô tả |
|---|---|---|
| **Rate Limiting** | `shared/rate-limit/` | Global guard, sliding window (mặc định 120 req/min/IP + method + path) |
| **Circuit Breaker** | `shared/circuit-breakers/` | Pay module breaker (failure threshold, open timeout, success threshold) |
| **Bulkhead** | `shared/bulkheads/` | Giới hạn concurrent calls + queue cho SePay |
| **Retry** | `shared/retry/` | Exponential backoff + jitter cho HTTP client |
| **Idempotency** | `services/idempotency/` | `Idempotency-Key` header + request hash để chống gửi lặp |
| **Idempotency DB** | Bảng `idempotency_keys` | Lưu key + hash + response để replay |

### 3.4 Cross-Cutting Concerns (Global Middleware/Interceptor)

| Concern | Loại | Mô tả |
|---|---|---|
| **Activity Log** | Interceptor (global) | Ghi log tất cả mutation requests vào `user_activity_logs` |
| **Idempotency** | Interceptor (global) | Kiểm tra `Idempotency-Key` cho write requests |
| **Rate Limit** | Guard (global) | Sliding window per IP |
| **Request Logger** | Middleware | Log request/response cho observability |
| **mTLS** | Middleware | Conditional mutual TLS enforcement |

### 3.5 Luồng Xử Lý Điển Hình

#### Checkout bằng ví Pay
```
Frontend Cart
  → POST /api/cart/checkout
  → CartController → CheckoutCartHandler
  → OrderRepository tạo order
  → PayRepository trừ ví
  → OrderRepository đánh dấu đã thanh toán
  → OrderCreatedEvent
  → OrderNotificationSaga
  → NotificationStreamService (SSE) phát thông báo
```

#### Nạp tiền qua SePay QR
```
Người dùng quét QR → chuyển khoản
  → SePay gửi webhook → POST /
  → Middleware rewrite → /api/pay/webhooks/sepay
  → SePayRootWebhookController
  → PayService xác thực HMAC + chuẩn hóa
  → PayRepository cộng ví (nếu giao dịch mới)
  → PayNotificationSaga
  → NotificationStreamService phát "nạp tiền thành công"
```

### 3.6 API Routes

| Route | Module | Auth | ABAC |
|---|---|---|---|
| `GET /` | App | ✗ | — |
| `GET /health` | App | ✗ | — |
| `POST /auth/register` | Identity | ✗ | — |
| `POST /auth/login` | Identity | ✗ | — |
| `POST /auth/google` | Identity | ✗ | — |
| `POST /auth/refresh` | Identity | Cookie | — |
| `POST /auth/logout` | Identity | Cookie | — |
| `GET/PATCH/DELETE /users/*` | Identity | Cookie | ✓ |
| `GET/POST /products/*` | Products | Cookie* | ✓* |
| `GET/POST/PATCH/DELETE /categories/*` | Categories | Cookie* | ✓* |
| `GET/POST/PATCH/DELETE /orders/*` | Orders | Cookie | ✓ |
| `GET/POST /cart/me/*` | Cart | Cookie | ✓ |
| `GET/POST /pay/*` | Pay | Cookie | ✓ |
| `POST /pay/webhooks/sepay` | Pay | Webhook secret | — |
| `GET /notifications/*` | Notifications | Cookie | ✓ |
| `SSE /notifications/stream` | Notifications | Cookie | ✓ |
| `GET/PATCH /settings/*` | Settings | Cookie | ✓ |
| `POST /chatbot/send` | Chatbot | ✗ | — |
| `GET/DELETE /activity-logs/*` | ActivityLog | Cookie | ✓ |
| `GET /observability/metrics` | Observability | ✗ | — |

> `*` — read public, mutations cần auth

---

## 4. Frontend — Cấu Trúc Chi Tiết

```
frontend/
├── app/                                    # Next.js App Router pages
│   ├── layout.tsx                          # Root layout: font Inter, SupportBot global
│   ├── globals.css                         # Tailwind CSS v4 + CSS variables
│   ├── page.tsx                            # Trang chủ → StorefrontHomePage
│   ├── not-found.tsx                       # 404
│   ├── middleware.ts                       # Rewrite POST / → /api/pay/webhooks/sepay
│   │
│   ├── login/page.tsx
│   ├── adminlogin/page.tsx                 # Admin login riêng
│   ├── register/page.tsx
│   ├── cart/page.tsx
│   ├── pay/page.tsx
│   ├── profile/page.tsx
│   ├── products/[id]/page.tsx              # Chi tiết sản phẩm
│   │
│   └── admin/
│       ├── page.tsx                        # Redirect → /admin/dashboard
│       ├── login/page.tsx
│       └── dashboard/
│           ├── page.tsx                    # Dashboard tổng quan
│           ├── activity-logs/page.tsx
│           ├── categories/page.tsx
│           ├── chat/page.tsx
│           ├── hero/page.tsx
│           ├── orders/page.tsx
│           ├── pay/page.tsx
│           ├── products/page.tsx
│           ├── settings/page.tsx
│           └── users/page.tsx
│
├── features/                               # Feature-based modules (domain)
│   ├── auth/
│   │   ├── api.ts                          # Gọi API auth
│   │   ├── store.ts                        # Zustand store: login, register, logout
│   │   ├── types.ts                        # AuthUser, AuthResponse, LoginInput...
│   │   └── components/
│   │       ├── AuthForm.tsx
│   │       ├── GoogleLoginButton.tsx
│   │       └── LogoutButton.tsx
│   │
│   ├── admin/
│   │   ├── api.ts                          # Dashboard API (gộp nhiều endpoint)
│   │   ├── store.ts                        # Zustand store
│   │   ├── types.ts                        # AdminUser, AdminRole, AdminDashboardData
│   │   └── components/
│   │       ├── AdminDashboard.tsx           # Dashboard tổng quan (charts, tables)
│   │       ├── AdminSidebarNav.tsx          # Sidebar navigation
│   │       ├── AdminDataTable.tsx           # Reusable data table
│   │       ├── AdminTableShell.tsx          # Table wrapper
│   │       ├── AdminMetricCard.tsx          # Metric stat card
│   │       ├── AdminSearchBox.tsx
│   │       ├── AdminStatusBadge.tsx
│   │       ├── AdminFlash.tsx               # Flash messages
│   │       ├── BodyScrollLock.tsx
│   │       └── admin-ui-tokens.ts           # Design tokens
│   │
│   ├── products/
│   │   ├── api.ts, store.ts, types.ts
│   │
│   ├── categories/
│   │   ├── api.ts, store.ts, types.ts
│   │
│   ├── cart/
│   │   ├── api.ts, store.ts, types.ts
│   │   └── components/
│   │       ├── AddToCartButton.tsx
│   │       └── CartScreen.tsx
│   │
│   ├── orders/
│   │   ├── api.ts, store.ts, types.ts
│   │   └── components/OrdersList.tsx
│   │
│   ├── pay/
│   │   ├── api.ts, store.ts, types.ts
│   │   └── components/
│   │       ├── PayScreen.tsx
│   │       ├── PayQrTopup.tsx
│   │       └── SePayGatewayCheckout.tsx
│   │
│   ├── profile/
│   │   ├── api.ts, store.ts, types.ts
│   │   └── components/
│   │       ├── ProfileScreen.tsx
│   │       ├── ProfileDetailsForm.tsx
│   │       └── PasswordChangeForm.tsx
│   │
│   ├── hero/
│   │   ├── api.ts, store.ts, types.ts
│   │
│   ├── notifications/
│   │   ├── api.ts, types.ts
│   │   └── components/NotificationsMenu.tsx
│   │
│   ├── navigation/
│   │   └── components/
│   │       ├── StorefrontHeader.tsx
│   │       └── StorefrontFooter.tsx
│   │
│   ├── storefront/
│   │   ├── storefront-ui-tokens.ts          # Radix UI color tokens cho storefront
│   │   └── components/
│   │       ├── StorefrontHomePage.tsx        # ~534 line, full trang chủ
│   │       ├── StorefrontCatalog.tsx
│   │       └── ProductVisual.tsx
│   │
│   └── support-bot/
│       └── components/SupportBot.tsx        # Global chatbot UI
│
├── shared/                                 # Shared utilities
│   └── api/
│       ├── http-client.ts                  # Fetch wrapper với retry + error handling
│       ├── auth-session.ts                 # localStorage JWT management
│       ├── base-url.ts                     # API base URL resolution
│       ├── server-api.ts                   # Server-side API helper
│       ├── asset-url.ts                    # Asset URL builder
│       └── exponential-backoff.ts          # Retry strategy
│
├── public/                                 # Static assets
├── next.config.ts                          # Rewrites /api/* → backend
├── middleware.ts                           # SePay webhook rewrite
├── eslint.config.mjs
├── postcss.config.mjs
├── tsconfig.json
└── package.json
```

### 4.1 State Management (Zustand)

Mỗi feature module có state riêng qua Zustand store, pattern đồng nhất:

```typescript
// Mỗi store có:
interface FeatureState {
  data: DataType[];          // Dữ liệu
  isLoading: boolean;        // Trạng thái loading
  message: string;           // Thông báo (success/error)
  loadData(): Promise<void>; // Action load
}
```

**Các store hiện có:**
- `useAuthStore` — login, register, logout, Google login
- `useAdminStore` — dashboard data
- `useProductsStore` — danh sách sản phẩm
- `useCategoriesStore` — danh mục
- `useCartStore` — giỏ hàng
- `useOrdersStore` — đơn hàng
- `usePayStore` — thanh toán
- `useProfileStore` — hồ sơ người dùng
- `useHeroStore` — hero banner

### 4.2 API Client Pattern

```typescript
// shared/api/http-client.ts
// - Tự động lấy base URL (env → window.location → fallback)
// - credentials: "include" cho HttpOnly cookie
// - Gắn Authorization Bearer + fingerprint từ localStorage
// - Retry GET/HEAD với exponential backoff
// - Retry 408, 429, 5xx errors
// - Ném ApiRequestError với message + status
```

### 4.3 Authentication Flow (Frontend)

```
Login/Register thành công
  → Backend trả { accessToken, fingerprint, user }
  → saveAuthSession(): lưu accessToken + fingerprint vào localStorage
  → getAuthHeaders(): gắn Authorization + x-token-fingerprint vào mọi request

Logout
  → POST /auth/logout (cookie)
  → clearAuthSession(): xóa localStorage
```

### 4.4 Routing

| Route | Component | Auth |
|---|---|---|
| `/` | StorefrontHomePage | ✗ |
| `/login` | AuthForm | ✗ |
| `/register` | AuthForm | ✗ |
| `/cart` | CartScreen | ✓ |
| `/pay` | PayScreen | ✓ |
| `/profile` | ProfileScreen | ✓ |
| `/products/[id]` | ProductDetail | ✗ |
| `/admin` | Redirect → /admin/dashboard | ✓ |
| `/admin/login` | Admin login | ✗ |
| `/admin/dashboard/*` | Admin features | ✓ |

---

## 5. Kiến Trúc Module (Feature-based)

### Backend — CQRS-like pattern (không dùng thư viện)

Mỗi service module tuân theo cấu trúc:

```
<module>/
├── <module>.module.ts          # NestJS module definition
├── controllers/                # REST controllers
├── commands/                   # Command classes + handlers
│   └── handlers/
├── queries/                    # Query classes + handlers
│   └── handlers/
├── events/                     # Event classes + handlers
│   └── handlers/
├── dto/                        # Data Transfer Objects
├── entities/                   # Entity interfaces/types
├── pipes/                      # Validation/transformation pipes
├── repositories/               # Data access (Port + Adapter)
│   ├── <entity>-repository.port.ts   # Interface
│   └── <entity>.repository.ts        # Implementation
└── services/                   # Business logic services
```

### Frontend — Feature-based

Mỗi domain feature:

```
<feature>/
├── api.ts          # API calls (dùng apiRequest)
├── store.ts        # Zustand state + actions
├── types.ts        # TypeScript interfaces
└── components/     # React components
```

---

## 6. Bảo Mật

| Lớp bảo mật | Chi tiết |
|---|---|
| **Password** | bcrypt hash |
| **JWT** | Access + Refresh token, fingerprint binding |
| **Cookie** | HttpOnly, Secure, SameSite=None (production) |
| **ABAC** | Attribute-Based Access Control — policy trong DB |
| **mTLS** | Mutual TLS (optional, dev certs có sẵn) |
| **Rate Limit** | 120 req/min/IP (global guard) |
| **Idempotency** | Chống gửi lặp request |
| **Encryption** | AES-256-GCM + DEK/KMS |
| **Webhook Auth** | HMAC + API key cho SePay |
| **CORS** | Whitelist origins (localhost, ngrok) |
| **Sensitive fields** | Activity log interceptor redacts mật khẩu, token |

---

## 7. Observability

| Thành phần | Công cụ |
|---|---|
| **Logging** | LoggerService + RequestLogger middleware |
| **Metrics** | Prometheus endpoint `/api/observability/metrics` |
| **Tracing** | Jaeger distributed tracing |
| **Activity Logs** | Ghi lại tất cả mutation vào DB |

---

## 8. Kiến Trúc Tổng Thể (Sơ Đồ Luồng)

```
┌──────────┐   ┌─────────────────────────────────┐   ┌─────────────┐
│  Client  │──▶│     Next.js (Frontend)           │──▶│  PostgreSQL │
│ (Browser)│   │  App Router + Zustand + Tailwind │   │  (Backend)  │
└──────────┘   │  /api/* → rewrite → backend:3000 │   └─────────────┘
               └────────────┬────────────────────┘         ▲
                            │                              │
                            ▼                              │
               ┌────────────────────────────────┐          │
               │  NestJS (Backend)              │──────────┘
               │  ┌──────────────────────────┐  │
               │  │  Rate Limit Guard         │  │
               │  │  mTLS Middleware          │  │
               │  │  Request Logger           │  │
               │  │  Idempotency Interceptor  │  │
               │  │  Activity Log Interceptor │  │
               │  └──────────────────────────┘  │
               │  ┌──────────────────────────┐  │
               │  │  Identity (Auth + ABAC)   │  │
               │  │  Products / Categories   │  │
               │  │  Cart → Orders → Pay     │  │
               │  │  Notifications (SSE)     │  │
               │  │  Chatbot (AI)            │  │
               │  │  Sagas (Event-driven)    │  │
               │  │  Outbox + CDC            │  │
               │  └──────────────────────────┘  │
               └────────────────────────────────┘
                            │
                            ▼
               ┌────────────────────┐
               │  External Services │
               │  ┌──────────────┐  │
               │  │  SePay       │  │
               │  │  Google OAuth│  │
               │  │  OpenAI/     │  │
               │  │  Gemini/Groq │  │
               │  │  Kafka       │  │
               │  └──────────────┘  │
               └────────────────────┘
```

---

## 9. Hướng Dẫn Chạy Dự Án

### Backend
```bash
cd backend
cp .env.example .env         # Cấu hình database
pnpm install
pnpm start:dev              # Port 3000
```

### Frontend
```bash
cd frontend
pnpm install
pnpm dev                    # Port 3001
# Hoặc chạy start_frontend.bat
```

### Biến môi trường quan trọng (`.env`)
| Biến | Mô tả |
|---|---|
| `DATABASE_URL` | Kết nối PostgreSQL |
| `JWT_SECRET` | Secret ký JWT |
| `FRONTEND_URLS` | CORS whitelist |
| `CHATBOT_API_KEY` | API key AI (OpenAI/Gemini/Groq) |
| `SEPAY_WEBHOOK_SECRET` | SePay webhook secret |
| `MTLS_ENABLED` | Bật/tắt mTLS |
| `KAFKA_BROKERS` | Kafka cho CDC |

---

## 10. Điểm Nổi Bật Trong Thiết Kế

1. **Raw SQL + không ORM** — Dùng `pg` driver trực tiếp, kiểm soát hoàn toàn query
2. **CQRS-like tự xây dựng** — Commands + Queries + Events pattern, không dùng thư viện
3. **ABAC thay vì RBAC** — Attribute-Based Access Control linh hoạt hơn
4. **Saga pattern** — Event-driven coordination giữa các module
5. **Resilience đa lớp** — Rate limit → bulkhead → circuit breaker → retry → idempotency
6. **Storefront + Admin chung 1 app** — Next.js App Router phục vụ cả người dùng cuối và admin
7. **Zustand feature stores** — State management đơn giản, mỗi domain có store riêng
8. **38 migration file** — Version-controlled schema, auto-run on bootstrap
