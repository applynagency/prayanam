# Aethon Ride Mobile

Production Flutter monorepo for **Rider** and **Driver** apps.

## Structure

```
apps/rider_app     — Rider experience
apps/driver_app    — Driver experience + background GPS
packages/          — Shared libraries
```

## Prerequisites

- Flutter 3.24+ stable
- Dart 3.5+
- [Melos](https://melos.invertase.dev): `dart pub global activate melos`
- Running [api-server](../artifacts/api-server) on port 8080

## Setup

```bash
cd mobile
melos bootstrap
```

Copy environment files:

```bash
cp apps/rider_app/.env.example apps/rider_app/.env
cp apps/driver_app/.env.example apps/driver_app/.env
```

Edit `API_BASE_URL`, `GOOGLE_MAPS_API_KEY`, and Firebase config.

### Code generation (Freezed / Hive adapters)

```bash
melos run gen
```

## Run apps

```bash
# Rider (dev flavor)
cd apps/rider_app && flutter run --dart-define-from-file=.env

# Driver
cd apps/driver_app && flutter run --dart-define-from-file=.env
```

## Android / iOS keys

- Set `GOOGLE_MAPS_API_KEY` in:
  - `apps/*/android/app/src/main/AndroidManifest.xml` (`com.google.android.geo.API_KEY`)
  - `apps/*/ios/Runner/AppDelegate.swift` or `Info.plist`
- Add `google-services.json` (Android) and `GoogleService-Info.plist` (iOS) for Firebase.

## Socket endpoint

- URL: `{API_BASE_URL}` host
- Path: `/api/socket.io`
- Namespace: `/socket`
- Auth: `{ token: '<accessToken>' }`

## Build flavors

- `dev` — local API (`http://10.0.2.2:8080/api` on Android emulator)
- `prod` — production API
