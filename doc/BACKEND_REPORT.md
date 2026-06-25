# Báo Cáo Backend Shop Nông Nghiệp

Tài liệu này mô tả lại backend hiện tại của dự án `shopnongnghiep`, tập trung vào 4 phần chính: cấu trúc, công nghệ, bảo mật và tối ưu hệ thống.

## 1. Cấu Trúc Backend

Backend được xây dựng theo hướng module hóa trong NestJS. Mỗi nghiệp vụ chính nằm trong `backend/src/services/<tên-module>`, giúp tách rõ controller, service, repository, event, saga và migration.

```txt
backend/src/
├── app.module.ts
├── main.ts
├── infrastructure/
│   ├── database/
│   │   ├── migrations/
│   │   ├── database.module.ts
│   │   ├── database-migration.service.ts
│   │   └── pg-pool.provider.ts
│   └── rate-limit/
│
├── services/
│   ├── activity-logs/
│   ├── cart/
│   ├── categories/
│   ├── cdc/
│   ├── encryption/
│   ├── idempotency/
│   ├── identity/
│   ├── mtls/
│   ├── notifications/
│   ├── observability/
│   ├── orders/
│   ├── pay/
│   ├── products/
│   ├── sagas/
│   └── storefront/
│
└── shared/
    ├── bulkheads/
    ├── circuit-breakers/
    ├── http/
    ├── rate-limit/
    ├── retry/
    └── env.ts
```

### Các module chính

- `identity`: quản lý đăng ký, đăng nhập, refresh token, Google login, hồ sơ người dùng, ABAC và phân quyền.
- `products`: quản lý sản phẩm, chi tiết sản phẩm, hình ảnh sản phẩm và trạng thái bán.
- `categories`: quản lý danh mục sản phẩm, hình ảnh danh mục và trạng thái hiển thị.
- `cart`: quản lý giỏ hàng, thêm/xóa/sửa sản phẩm và checkout.
- `orders`: quản lý đơn hàng, trạng thái đơn, sửa đơn một lần, hủy đơn, trả hàng, giao hàng và xuất kho.
- `pay`: quản lý ví Pay, QR chuyển khoản, SePay webhook, đối soát giao dịch, thanh toán bằng số dư ví.
- `notifications`: cung cấp luồng thông báo realtime qua SSE.
- `sagas`: điều phối side effect giữa các module, ví dụ đơn hàng tạo thành công thì phát thông báo.
- `idempotency`: chống request bị gửi lặp bằng `Idempotency-Key`.
- `observability`: log request, metrics Prometheus và distributed tracing.
- `activity-logs`: ghi lịch sử thao tác người dùng/admin.
- `encryption`: mã hóa/giải mã payload nhạy cảm.
- `mtls`: module chuẩn bị cho giao tiếp bảo mật bằng mutual TLS.
- `cdc`: module chuẩn bị cho Change Data Capture.
- `storefront`: cung cấp dữ liệu giao diện người dùng như hero, danh mục và dữ liệu trang chủ.

### Luồng xử lý tiêu biểu

#### Checkout bằng ví Pay

```txt
Frontend Cart
  -> POST /api/cart/checkout
  -> CartController
  -> CheckoutCartHandler
  -> OrderRepository tạo đơn
  -> PayRepository trừ ví
  -> OrderRepository đánh dấu đơn đã thanh toán
  -> OrderCreatedEvent
  -> OrderNotificationSaga
  -> NotificationStreamService phát thông báo
```

#### Nạp tiền bằng QR SePay

```txt
Người dùng quét QR
  -> Ngân hàng chuyển tiền
  -> SePay gửi webhook
  -> SePayRootWebhookController
  -> PayService xác thực và chuẩn hóa dữ liệu
  -> PayRepository cộng ví nếu giao dịch chưa tồn tại
  -> PayNotificationSaga
  -> NotificationStreamService phát "chuyển tiền thành công"
```

#### Chống gửi lặp request

```txt
Client gửi Idempotency-Key
  -> IdempotencyInterceptor
  -> IdempotencyService kiểm tra key + hash request
  -> IdempotencyRepository claim key
  -> Handler xử lý request
  -> Lưu response thành công
  -> Lần sau cùng key trả lại response cũ
```

## 2. Công Nghệ Sử Dụng

### Nền tảng backend

- `NestJS`: framework chính, tổ chức code theo module/controller/provider.
- `TypeScript`: đảm bảo type cho DTO, entity, repository và service.
- `Node.js`: runtime backend.
- `PostgreSQL`: cơ sở dữ liệu chính.
- `pg`: thư viện kết nối PostgreSQL bằng connection pool.
- `RxJS`: dùng cho interceptor và SSE notification stream.

### Cơ sở dữ liệu và migration

Migration SQL nằm tại:

```txt
backend/src/infrastructure/database/migrations/
```

Một số migration quan trọng:

- `001_identity_abac.sql`: người dùng, vai trò, chính sách ABAC, refresh token.
- `005_orders.sql`: bảng đơn hàng.
- `006_order_items.sql`: chi tiết đơn hàng.
- `020_pay_wallets.sql`: ví Pay và giao dịch ví.
- `022_sepay_webhook.sql`: chống trùng giao dịch SePay bằng `external_reference`.
- `023_pay_webhook_events.sql`: nhật ký webhook SePay.
- `027_user_activity_logs.sql`: lịch sử thao tác người dùng.
- `028_refund_cancelled_wallet_orders.sql`: hoàn tiền đơn ví đã hủy.
- `029_idempotency_keys.sql`: lưu key chống request lặp.
- `030_notifications.sql`: lưu thông báo.

### Thanh toán

Backend hỗ trợ 3 hướng thanh toán:

- Thanh toán khi nhận hàng: `cod`.
- Thanh toán chuyển khoản ngân hàng/SePay: `bank_transfer`.
- Thanh toán bằng số dư ví Pay: `wallet`.

Luồng SePay gồm:

- Tạo QR nạp ví theo mã `PAY...`.
- Nhận webhook trực tiếp từ SePay.
- Xác thực chữ ký webhook.
- Đối soát thủ công/tự động qua API SePay.
- Cộng ví khi giao dịch thật sự đi vào tài khoản.
- Không cộng trùng nhờ `external_reference`.

### Realtime notification

Thông báo realtime sử dụng Server-Sent Events:

```txt
GET /api/notifications/stream
```

Các event đang có:

- `order.created`: đơn hàng được tạo.
- `order.status_updated`: trạng thái đơn hàng thay đổi.
- `pay.topup_success`: nạp tiền vào ví thành công.
- `pay.order_payment_success`: thanh toán đơn hàng thành công.

### Observability

Backend có module observability gồm:

- `logger.ts`: log JSON có `traceId`, thời gian xử lý, method, path, status.
- `metrics.ts`: Prometheus metrics cho số request và tổng thời gian xử lý.
- `tracing.ts`: distributed tracing bằng `traceparent`, `x-trace-id` và `AsyncLocalStorage`.

Endpoint metrics:

```txt
GET /api/observability/metrics
```

### Resilience Pattern

Backend đã có nhiều pattern chống lỗi hệ thống:

- Circuit Breaker: ngắt tạm thời khi dịch vụ ngoài lỗi liên tục.
- Bulkhead Isolation: cô lập tài nguyên để một phần quá tải không kéo sập toàn hệ thống.
- Retry Pattern: exponential backoff + jitter khi gọi API ngoài.
- Rate Limiting: giới hạn request.
- Idempotency: chống gửi request trùng.
- Saga Pattern: điều phối side effect như thông báo sau khi đơn hàng/thanh toán đổi trạng thái.

## 3. Bảo Mật

### Xác thực và phiên đăng nhập

Backend dùng cơ chế token qua cookie:

- `access_token`: token truy cập ngắn hạn.
- `refresh_token`: token làm mới phiên.
- `token_fingerprint`: dấu vân tay thiết bị.

Cookie được cấu hình `HttpOnly`, giúp giảm rủi ro bị JavaScript phía trình duyệt đọc token.

Khi refresh token:

- Refresh token cũ bị revoke.
- Refresh token mới được tạo.
- Token gắn với fingerprint thiết bị.
- Nếu user bị khóa hoặc refresh token bị cấm thì không cấp token mới.

### Phân quyền ABAC

Backend dùng ABAC để kiểm soát quyền:

- Admin có quyền quản lý sản phẩm, danh mục, đơn hàng, người dùng, Pay.
- Customer có quyền đọc/sửa hồ sơ của chính mình, xem đơn của mình, thao tác giỏ hàng và ví của mình.
- Controller chỉ nhận request và gắn guard; logic phân quyền nằm ở guard/service.

### Bảo mật thanh toán SePay

Các điểm bảo vệ chính:

- Webhook SePay được xác thực bằng chữ ký.
- Giao dịch nạp ví chỉ xử lý `transferType = in`.
- Chỉ cộng ví khi nội dung chuyển khoản chứa đúng mã ví `PAY...`.
- Chống cộng tiền trùng bằng unique `external_reference`.
- Lưu nhật ký webhook vào `pay_webhook_events`.
- Không tin dữ liệu frontend để cộng tiền; tiền chỉ vào ví khi SePay/backend xác nhận giao dịch thật.

### Idempotency

`Idempotency-Key` giúp chống tạo trùng dữ liệu khi client gửi lặp:

- Áp dụng cho `POST`, `PUT`, `PATCH`, `DELETE`.
- Cùng key + cùng request sẽ trả lại response cũ.
- Cùng key nhưng request khác sẽ bị từ chối.
- Key đang xử lý song song trả `409 Conflict`.

### Activity Logs

Module `activity-logs` ghi lại hành vi:

- User/admin gọi API nào.
- Method, path, status code.
- Dữ liệu bị xóa không hard delete mà ưu tiên soft delete/ẩn dữ liệu.

### Mã hóa

Module `encryption` hỗ trợ mã hóa payload nhạy cảm. Đây là lớp bổ sung cho những dữ liệu không nên lưu hoặc truyền ở dạng rõ.

### mTLS

Module `mtls` là nền tảng để cấu hình mutual TLS trong giao tiếp service-to-service. Khi bật đầy đủ, cả client và server đều phải xác thực chứng chỉ.

## 4. Tối Ưu Và Khả Năng Chịu Lỗi

### Tối ưu hiệu năng API

- Sử dụng PostgreSQL connection pool.
- Repository query có tham số để tránh SQL injection và tối ưu query plan.
- Các danh sách có `limit`, `offset`.
- Một số query có `include` để chỉ tải chi tiết khi cần.
- Metrics ghi nhận thời gian xử lý request bằng millisecond và second.

### Tối ưu thanh toán

- Webhook SePay xử lý idempotent.
- Giao dịch ví có `external_reference` duy nhất.
- Khi đơn thanh toán ví bị hủy, hệ thống tự tạo transaction hoàn tiền `order_refund`.
- Migration `028_refund_cancelled_wallet_orders.sql` backfill cho đơn cũ đã hủy nhưng chưa hoàn tiền.

### Tối ưu độ ổn định

- Retry exponential backoff + jitter giúp tránh retry dồn dập khi SePay/API ngoài chập chờn.
- Circuit breaker tránh gọi liên tục vào dịch vụ đang lỗi.
- Bulkhead cô lập tài nguyên theo nhóm tác vụ.
- Rate limit giảm nguy cơ spam request.
- Idempotency tránh duplicate order/topup khi người dùng bấm nhiều lần.

### Tối ưu quan sát hệ thống

- Log JSON thống nhất, dễ đọc bằng traceId.
- Distributed tracing hỗ trợ đi theo request qua nhiều module.
- Prometheus metrics hỗ trợ theo dõi tổng request và tổng thời gian xử lý.
- Notification stream giúp frontend nhận trạng thái mới mà không cần polling liên tục.

### Tối ưu cấu trúc code

- Mỗi nghiệp vụ là một module riêng.
- Controller mỏng, handler/service xử lý nghiệp vụ.
- Repository chỉ phụ trách query dữ liệu.
- Saga xử lý side effect để không làm controller hoặc repository bị phình.
- Shared chỉ chứa tiện ích hạ tầng dùng chung như retry, circuit breaker, bulkhead, HTTP client.

## Kết Luận

Backend hiện tại đã có nền tảng khá đầy đủ cho một hệ thống thương mại điện tử có ví nội bộ và thanh toán qua SePay. Kiến trúc module rõ ràng, có phân quyền, idempotency, observability, notification stream và các pattern tối ưu độ ổn định như retry, circuit breaker, bulkhead, saga.

Các phần quan trọng cần tiếp tục ưu tiên:

- Hoàn thiện kiểm thử tự động cho Pay, Orders, Idempotency và Notification Stream.
- Chuẩn hóa thêm tài liệu API cho frontend.
- Bổ sung dashboard admin xem activity logs, webhook events và notification events.
- Nếu triển khai production, cần cấu hình mTLS, HTTPS, backup database và giám sát Prometheus/Grafana.
