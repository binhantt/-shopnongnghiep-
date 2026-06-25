
## Backend Shop Nong Nghiep

NestJS backend theo cau truc microservice/module:

- Moi nghiep vu nam trong `src/services/<service-name>`.
- Identity service nam tai `src/services/identity`.
- Controllers mong: chi nhan request, gan guard ABAC va tra HTTP response.
- Services beo: chua nghiep vu dang nhap email/password, Google login, token va ABAC.
- Repositories: chi chua query PostgreSQL da param hoa, projection khong tra password hash.
- Database: PostgreSQL, migration nam tai `src/infrastructure/database/migrations`.
- Dat ten: `is...` cho boolean, `get...` cho lay du lieu, `set...` cho thay doi trang thai.

```txt
src/
  services/
    activity-logs/
      repositories/
      activity-log.interceptor.ts
      activity-log.module.ts
      activity-log.service.ts
    cart/
      commands/
      controllers/
      dto/
      events/
      pipes/
      queries/
      repositories/
      cart.module.ts
    categories/
      controllers/
      dto/
      pipes/
      repositories/
      categories.module.ts
    encryption/
      dto/
      interfaces/
      encryption.controller.ts
      encryption.module.ts
      encryption.service.ts
    idempotency/
      idempotency.interceptor.ts
      idempotency.module.ts
      idempotency.repository.ts
      idempotency.service.ts
    identity/
      commands/
      controllers/
      dto/
      entities/
      events/
      guards/
      pipes/
      queries/
      repositories/
      services/
      identity.module.ts
    notifications/
      notification.entity.ts
      notification-stream.service.ts
      notifications.controller.ts
      notifications.module.ts
    observability/
      logger.ts
      metrics.ts
      tracing.ts
      observability.module.ts
    products/
      controllers/
      dto/
      entities/
      pipes/
      repositories/
      products.module.ts
    orders/
      commands/
      controllers/
      dto/
      entities/
      events/
      pipes/
      queries/
      repositories/
      orders.module.ts
    pay/
      circuit-breakers/
      controllers/
      dto/
      entities/
      pipes/
      repositories/
      services/
      pay.module.ts
    sagas/
      order-notification.saga.ts
      sagas.module.ts
    storefront/
      controllers/
      repositories/
      storefront.module.ts
  infrastructure/
    database/
  shared/
    bulkheads/
    circuit-breakers/
    http/
    rate-limit/
    retry/
    env.ts
```

## Idempotency

Idempotency la mot service/model rieng tai `src/services/idempotency`, khong nam trong
`shared`, vi no co bang rieng va repository rieng.

Dung cho cac request ghi du lieu de tranh tao trung don hang, nap tien hoac thao tac
bi lap khi user bam nhieu lan hoac client retry.

- Client gui header `Idempotency-Key` cho request `POST`, `PUT`, `PATCH`, `DELETE`.
- Lan dau: backend claim key, xu ly request va luu response vao `idempotency_keys`.
- Lan sau cung key + cung method/path/body: backend tra lai response da luu va set
  `Idempotency-Replayed: true`.
- Cung key nhung body/path khac: tra loi key da duoc dung cho request khac.
- Cung key dang xu ly song song: tra `409 Conflict`.

Vi du:

```bash
curl -X POST http://localhost:3000/api/cart/checkout \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: checkout-user-123-001" \
  -d '{"paymentMethod":"wallet","shippingAddress":"17 Thien"}'
```

## Saga va Notification Stream

Saga nam tai `src/services/sagas`, dung de dieu phoi side-effect giua cac module.
Hien tai `OrderNotificationSaga` lang nghe event tao don va cap nhat trang thai don,
sau do day thong bao vao `NotificationStreamService`.

Notification stream nam tai `src/services/notifications`.

- `GET /api/notifications/stream`: SSE stream thong bao cho user dang dang nhap.
- Backend tra header/event SSE theo user tu cookie auth hien tai.
- Khi don hang duoc tao: stream nhan event `order.created`.
- Khi trang thai don hang doi: stream nhan event `order.status_updated`.
- Khi SePay xac nhan tien da vao vi: stream nhan event `pay.topup_success`.
- Khi SePay xac nhan thanh toan don hang: stream nhan event `pay.order_payment_success`.
- Thong bao don hang chi day ve dung `userId` cua don, khong broadcast thong tin don cho user khac.

## Project setup

```bash
$ pnpm install
```

## Environment

Copy `.env.example` thanh `.env`. Khi app chay, backend se tu dong tao database
neu chua co, sau do chay migration SQL neu `DATABASE_AUTO_MIGRATE=true`.

```bash
pnpm start:dev
```

## API

- `POST /api/auth/register`: dang ky bang email/password.
- `POST /api/auth/login`: dang nhap bang email/password.
- `POST /api/auth/google`: dang nhap Google bang `idToken`.
- `POST /api/auth/refresh`: dung refresh cookie de cap access token moi.
- `POST /api/auth/logout`: revoke refresh token va xoa cookie dang nhap.
- `GET /api/health`: kiem tra backend va database co ket noi duoc.
- `GET /api/products?include=detail,images&q=`: tim san pham, co the include chi tiet va nhieu anh.
- `GET /api/products/:id?include=detail,images`: xem san pham.
- `POST /api/products`: tao san pham, can token cookie va quyen ABAC `create products`.
- `PATCH /api/products/:id`: cap nhat san pham, can token cookie va quyen ABAC `update products`.
- `POST /api/products/:id/images`: upload anh san pham bang form-data field `image`, luu URL vao database.
- `DELETE /api/products/:id`: soft delete san pham, can token cookie va quyen ABAC `delete products`.
- `POST /api/orders`: tao don hang kem danh sach san pham.
- `GET /api/orders?include=items&q=&status=`: tim don hang, can token cookie va quyen ABAC `search orders`.
- `GET /api/orders/:id?include=items`: xem don hang, can token cookie va quyen ABAC `read orders`.
- `PATCH /api/orders/:id/status`: cap nhat trang thai va ghi tracking, can quyen ABAC `update orders`.
- `POST /api/orders/:id/delivery-trackings`: them theo doi giao/goi hang.
- `POST /api/orders/:id/return-reasons`: them ly do hang tra ve.
- `POST /api/orders/:id/cancel-reasons`: them ly do khong dat/huy don.
- `POST /api/orders/:id/warehouse-exports`: them hang xuat xuong/kho.
- `PATCH /api/users/me/profile`: user tu cap nhat email, phone, dia chi, dia chi giao hang bang token cookie.
- `PATCH /api/users/:id/profile`: admin cap nhat chi tiet nguoi dung bat ky.
- `GET /api/users?q=&roleIds=&limit=&offset=`: tim user, co ABAC guard.
- `DELETE /api/users/:id`: soft delete user, co ABAC guard.
- `GET /api/notifications/stream`: SSE stream thong bao realtime cho user dang dang nhap.

## Database Tables

- `001_identity_abac.sql`: users, roles, ABAC, refresh_tokens.
- `002_products.sql`: san pham.
- `003_product_details.sql`: chi tiet san pham.
- `004_product_images.sql`: nhieu anh cho mot san pham.
- `005_orders.sql`: don hang, ly do khong dat hang, dat hang thanh cong.
- `006_order_items.sql`: chi tiet order.
- `007_order_delivery_trackings.sql`: theo doi giao/goi hang.
- `008_order_status_trackings.sql`: theo doi trang thai don hang.
- `009_order_return_reasons.sql`: ly do hang tra ve.
- `010_order_cancel_reasons.sql`: ly do khong dat/huy don.
- `011_warehouse_exports.sql`: hang xuat xuong/kho.
- `012_categories.sql`: danh muc san pham.
- `013_customer_profile_orders_read.sql`: quyen customer doc profile va don hang.
- `014_storefront_seed.sql`: du lieu storefront ban dau.
- `015_storefront_heroes.sql`: hero backend cho giao dien user.
- `016_seed_admin_user.sql`: tai khoan admin mac dinh.
- `017_dashboard_demo_data.sql`: du lieu dashboard demo.
- `018_category_images.sql`: anh danh muc.
- `019_cart_items.sql`: gio hang.
- `020_pay_wallets.sql`: vi Pay va lich su giao dich.
- `021_pay_abac_admin.sql`: quyen quan tri Pay.
- `022_sepay_webhook.sql`: cot webhook SePay va unique external reference.
- `023_pay_webhook_events.sql`: nhat ky webhook Pay/SePay.
- `024_cart_abac_admin.sql`: quyen gio hang.
- `025_order_payment_method.sql`: phuong thuc thanh toan cua don hang.
- `026_order_customer_edit_once.sql`: user chi sua don mot lan truoc khi giao.
- `027_user_activity_logs.sql`: lich su thao tac nguoi dung.
- `028_refund_cancelled_wallet_orders.sql`: backfill hoan tien don vi da huy.
- `029_idempotency_keys.sql`: key chong request lap va response replay.

## Auth Security

- `access_token`, `refresh_token`, `token_fingerprint` duoc luu bang `HttpOnly cookie`.
- Access token co chu ky kem fingerprint; copy token sang thiet bi khac se khong hop le.
- Refresh token chi luu hash trong DB va bi rang buoc voi fingerprint cookie.
- Khi refresh, token cu bi revoke va token moi duoc tao, tranh dung lai token cu.
- Neu `users.banned_at` hoac `refresh_tokens.banned_at` co gia tri thi khong cap token moi.
- Rate limit cau hinh bang `RATE_LIMIT_MAX` va `RATE_LIMIT_WINDOW_SECONDS`.
- Idempotency dung header `Idempotency-Key` de tranh lap request ghi du lieu.

## Compile and run the project

```bash
# development
$ pnpm run start

# watch mode
$ pnpm run start:dev

# production mode
$ pnpm run start:prod
```

## Run tests

```bash
# unit tests
$ pnpm run test

# e2e tests
$ pnpm run test:e2e

# test coverage
$ pnpm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ pnpm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
