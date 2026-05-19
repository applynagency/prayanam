# Aethon Ride

Full-stack ride-hailing platform — bike taxi, auto, cab, and parcel delivery across India.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the NestJS API server (port 8080)
- `pnpm --filter @workspace/aethon-ride run dev` — run the React frontend (port assigned by workflow)
- `pnpm --filter @workspace/api-server run prisma:push` — push DB schema changes (dev)
- `pnpm --filter @workspace/api-server run prisma:seed` — seed test data
- `pnpm --filter @workspace/api-server run prisma:migrate` — run migrations (production)
- `pnpm run typecheck` — full typecheck across all packages

## Stack

### Frontend (`artifacts/aethon-ride`)
- React + Vite + TypeScript + Tailwind CSS
- shadcn/ui + Framer Motion + Lucide + wouter + next-themes
- Zustand for state management
- Recharts for analytics visualizations

### Backend (`artifacts/api-server`)
- NestJS + TypeScript
- PostgreSQL + Prisma ORM (with `@prisma/adapter-pg`)
- Redis + ioredis (with in-memory fallback when Redis is unavailable)
- Socket.IO WebSocket gateway (`/api/socket.io`)
- JWT auth (access + refresh tokens)
- Swagger docs at `/api/docs` (development only)
- BullMQ-ready queue infrastructure

## Where things live

- `artifacts/api-server/src/main.ts` — NestJS bootstrap
- `artifacts/api-server/src/app.module.ts` — root module, all imports
- `artifacts/api-server/src/modules/` — all feature modules (auth, users, drivers, rides, payments, wallets, notifications, admin, analytics, coupons, complaints, sockets, health)
- `artifacts/api-server/prisma/schema.prisma` — database schema (source of truth)
- `artifacts/api-server/prisma.config.ts` — Prisma 7 datasource config (reads `DATABASE_URL`)
- `artifacts/aethon-ride/src/App.tsx` — frontend router
- `artifacts/aethon-ride/src/mock-data/index.ts` — demo data for frontend

## Architecture decisions

- **Prisma 7 with pg adapter**: Prisma 7 removed `url` from datasource in schema; must use `prisma.config.ts` + `@prisma/adapter-pg` in `PrismaClient` constructor.
- **Redis optional**: The `RedisService` has a built-in in-memory fallback (Map-based) so the server boots and functions without Redis running. OTPs, geo-index, and caching all degrade gracefully.
- **NestJS global prefix `/api`**: All routes are under `/api` to match the reverse-proxy path in `artifact.toml`.
- **OTP providers**: Set `OTP_PROVIDER=demo|msg91|twilio|firebase`. Demo returns `123456` in development. Production uses Redis-backed OTP with cooldown, retry limits, and device tracking.
- **Production modules**: Maps, Geo (Redis GEO), Matching engine, Ride FSM, Razorpay payments, FCM push, S3 uploads, BullMQ queues, fraud detection, audit logs, Winston logging.
- **80% driver share**: Completed rides credit 80% of the actual fare to the driver wallet/earnings.

## Product

- **Rider App**: Book rides (bike/auto/cab/parcel), real-time tracking, fare estimates, wallet top-up, coupons, ride history, ratings.
- **Driver App**: Toggle online/offline, accept ride requests, navigation, earnings dashboard, KYC upload.
- **Admin Dashboard**: User/driver management, KYC approval, live ride map, analytics charts, coupon management, complaint resolution, platform settings.

## API Endpoints (summary)

```
POST /api/auth/otp/send         — send OTP (phone + role)
POST /api/auth/otp/verify       — verify OTP, get JWT tokens
POST /api/auth/admin/login      — admin login (phone + password)
POST /api/auth/refresh          — refresh access token
GET  /api/auth/me               — current user

GET  /api/users/profile         — rider profile
PATCH /api/users/profile        — update profile

GET  /api/drivers/profile       — driver profile
POST /api/drivers/toggle-online — toggle availability
POST /api/drivers/location      — update GPS location

POST /api/rides/estimate        — fare estimate
POST /api/rides                 — book a ride
PATCH /api/rides/:id/accept     — driver accepts
PATCH /api/rides/:id/start      — driver starts
PATCH /api/rides/:id/complete   — driver completes
PATCH /api/rides/:id/cancel     — cancel ride
POST /api/rides/:id/rate        — rate the ride

GET  /api/wallets               — wallet balance
POST /api/wallets/add-money     — top up
POST /api/payments/initiate     — initiate payment
POST /api/payments/verify       — verify Razorpay signature

GET  /api/admin/stats           — platform stats
GET  /api/admin/users           — user list
GET  /api/admin/drivers         — driver list
GET  /api/analytics/rides       — rides trend (30d)
GET  /api/analytics/revenue     — revenue trend (12m)

GET  /api/healthz               — liveness check
GET  /api/readyz                — readiness (DB + Redis)
POST /api/maps/autocomplete     — Google Places autocomplete
POST /api/maps/directions       — route + polyline
POST /api/upload/presign        — S3 presigned upload URL
POST /api/payments/webhook/razorpay — Razorpay webhook
POST /api/admin/rides/:id/force-cancel — admin force cancel
GET  /api/docs                  — Swagger UI
```

## User preferences

- Ride types: BIKE, AUTO, CAB, PARCEL
- Default OTP for development: `123456`
- Currency: INR (₹)

## Gotchas

- **Prisma 7**: Always use `@prisma/adapter-pg` when instantiating `PrismaClient`. Also needed in the seed script.
- **No `type: module`**: NestJS uses CommonJS. The `package.json` must NOT have `"type": "module"`.
- **Swagger path**: Docs are at `/api/docs`, not `/docs`.
- **Socket.IO path**: Gateway is at `/api/socket.io` (set via `path` in `@WebSocketGateway`).
- After schema changes: run `prisma generate` then restart the API server workflow.

## Mobile (Flutter)

Monorepo at `mobile/`:

- `apps/rider_app` — OTP auth, maps, booking, tracking, Razorpay, FCM, S3 uploads
- `apps/driver_app` — online toggle, ride requests, background GPS (15s heartbeat), KYC uploads
- `packages/aethon_*` — shared core, networking, sockets, maps, auth, notifications, storage

Setup: see [mobile/README.md](mobile/README.md). Run `flutter create` in each app folder if Android/iOS platform folders are incomplete, then `melos bootstrap`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
