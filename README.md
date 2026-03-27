# Offline wallet demo (Expo + NativeWind)

A small **offline-first** React Native app that simulates a digital wallet with **QR-based payment verification**. Data lives on-device (AsyncStorage); no backend is required after install.

## Requirements

- Node.js 18+
- [Expo CLI](https://docs.expo.dev/get-started/installation/) via `npx`
- iOS Simulator / Android Emulator / Expo Go / physical device

## Run

```bash
npm install
npx expo start
```

If NativeWind styles do not apply after config changes, clear the Metro cache:

```bash
npx expo start -c
```

## Architecture

| Layer | Role |
| --- | --- |
| [`App.tsx`](App.tsx) | Imports `global.css` for NativeWind, `SafeAreaProvider`, root navigator |
| [`src/navigation/`](src/navigation/) | React Navigation **native stack** and route types |
| [`src/screens/`](src/screens/) | Home (balance + history), Purchase, QR display, Scanner (field device) |
| [`src/components/`](src/components/) | Reusable UI: `ScreenContainer`, `PrimaryButton`, `TransactionCard`, `SyncStatusBar` |
| [`src/hooks/`](src/hooks/) | `useTransactions`, `useWalletBalance`, `useNetworkSync`, `usePurchaseFlow` |
| [`src/services/`](src/services/) | AsyncStorage helpers, transactions, token registry, QR payload persistence |
| [`src/utils/`](src/utils/) | currency/format helpers, JSON-safe parse, TTL constants |

## Offline-first approach

- **Transactions**, **token registry**, **used tokens**, **last QR payload**, and **“simulate offline”** toggle are persisted with `@react-native-async-storage/async-storage`.
- The app does **not** call any network API for payments; **NetInfo** is used only for a **sync status** indicator (and can be overridden for demos).
- After the first launch, flows work **fully offline** (including QR generation and scanner validation).

## Token validation logic

Tokens are random UUIDs created at purchase time (`expo-crypto`). Validation (scanner) checks:

1. **Payload shape** — `id`, `amount`, `timestamp`, `token` must be present and correctly typed.
2. **Registry** — token must exist in the on-device registry written when the purchase completed.
3. **Registry TTL** — `expiresAt` on the registry entry must not be in the past.
4. **Freshness window** — `timestamp` in the payload must be within `TOKEN_TTL_MINUTES` in [`src/utils/constants.ts`](src/utils/constants.ts) (default **15 minutes**). This simulates a merchant device rejecting stale QR data.
5. **One-time use (optional)** — after a **VALID** scan, **Invalidate token** adds the token to a **used** list so repeat scans fail.

This is **client-side simulation only**—no cryptographic signature or server trust model. Production systems would use signed payloads, hardware-backed keys, and server reconciliation.

## How this maps to real-world mobile payment verification

- **Real:** A payer device shows a QR encoding a **signed payment intent** or **dynamic token**; the merchant terminal verifies the signature and checks idempotency with a payment network.
- **This demo:** The QR encodes **JSON** `{ id, amount, timestamp, token }`. The “merchant” (scanner) trusts the app’s **local registry** instead of a network—useful to show **offline UX**, **TTL**, and **one-time redemption** without standing up infrastructure.

## Project scripts

- `npm start` — Expo dev server
- `npm run android` / `npm run ios` / `npm run web` — platform shortcuts

## TypeScript

`tsconfig.json` extends Expo’s base config with **`strict`: true** (see [`tsconfig.json`](tsconfig.json)).
