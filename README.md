# Finances

Personal-use Firebase finance dashboard foundation.

This app is a private dashboard shell for one Google account. It includes Firebase Authentication, protected routes, Firestore profile setup, mock finance pages, optional App Check initialization, and deny-by-default Firestore rules. It does not include Plaid, OpenAI, Stripe, subscriptions, public onboarding, referrals, teams, or stored bank credentials.

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example environment file:

   ```bash
   cp .env.local.example .env.local
   ```

3. Fill in the Firebase web app values in `.env.local`.

4. Set `NEXT_PUBLIC_ALLOWED_USER_EMAIL` to the one Google account that can use the app.

5. Leave `NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY` empty for local development unless you are testing App Check.

6. Start the app:

   ```bash
   npm run dev
   ```

## Firebase Setup Checklist

- Enable Google sign-in in Firebase Authentication.
- Add `localhost`, `finances-e5317.web.app`, and `mrclarkj82.github.io` to Firebase Auth authorized domains if needed.
- Confirm `firestore.rules` allows only the intended personal Google account.
- Deploy Firestore rules:

  ```bash
  npm run firebase:deploy:rules
  ```

The frontend allowlist is not enough by itself. Firestore rules must be deployed so denied users cannot read or write app data. Never use permissive rules such as `allow read, write: if true`.

## GitHub Pages Deployment

This repo includes a GitHub Actions workflow for GitHub Pages. The workflow uses the Firebase web app config and sets the live allowed frontend user to `mrclarkj82@gmail.com`.

If the repository has never used Pages before, set Pages to deploy from GitHub Actions in the repository settings.

## Phase 1 Status

- Auth complete.
- Protected pages complete.
- Firestore profile setup complete.
- Mock finance dashboard complete.
- No Plaid yet.
- No OpenAI yet.

## Phase 1.5 - Live-site Hardening Checklist

### 1. Firebase Authentication

- Confirm Google sign-in provider is enabled.
- Confirm only required authorized domains are listed.
- Remove unused authorized domains if present.

### 2. Firestore

- Confirm the allowed email in `firestore.rules` is the correct personal Google account.
- If the rules file contains `REPLACE_WITH_ALLOWED_EMAIL` in a future edit, replace it before deploying rules.
- Deploy Firestore rules:

  ```bash
  firebase deploy --only firestore:rules
  ```

- Confirm no production rules use `allow read, write: if true`.
- Keep `plaidItemsPrivate` and `secrets` client-denied. Future Plaid tokens and backend secrets must never be client-readable.

### 3. App Check

- Create a web App Check provider in Firebase Console.
- Add the site key to `.env.local` as `NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY`.
- For GitHub Pages, add the same value as a repository variable named `NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY`.
- Deploy and verify App Check requests are valid.
- Start in monitoring mode.
- Enforce only after confirming the live app works.

### 4. Budget Alerts

- Go to Google Cloud Billing.
- Create a budget alert for this Firebase project.
- Suggested personal-use budget alerts:
  - `$1`
  - `$5`
  - `$10`
  - `$25`

### 5. GitHub And Secrets

- Confirm `.env.local` is not committed.
- Confirm no Plaid or OpenAI keys are committed.
- Confirm no Firebase service account JSON files are committed.
- If any secret was committed, rotate it immediately.

### 6. Before Adding Plaid

- Confirm only your account can access the app.
- Confirm Firestore rules are deployed.
- Confirm App Check is at least configured or intentionally deferred.
- Confirm budget alerts are active.
- Confirm the app still builds and deploys.

Firebase web config values are public client configuration, not backend secrets. Security still depends on Firebase Authentication, App Check, and Firestore rules. Plaid access tokens and OpenAI API keys must only live in backend/server environments in future phases.

## Phase 2 - Firebase Functions Backend Foundation

This phase adds a secure backend foundation for deterministic personal finance planning:

- Firebase Functions with TypeScript.
- Firebase Admin SDK.
- Allowed-user backend guard for callable functions.
- Plan settings stored under `users/{uid}/settings/plan`.
- Deterministic cash-flow calculations.
- Deterministic safe-to-spend calculations.
- Deterministic debt payoff calculations.
- A protected plan preview page using sample data.
- No Plaid yet.
- No OpenAI.
- No AI assistant backend.

### Local Functions Setup

1. Install frontend dependencies:

   ```bash
   npm install
   ```

2. Install backend dependencies:

   ```bash
   npm run functions:install
   ```

3. Copy the backend environment example:

   ```bash
   cp functions/.env.example functions/.env
   ```

4. Set backend environment values:

   ```bash
   ALLOWED_USER_EMAIL=mrclarkj82@gmail.com
   APP_MODE=personal
   DEFAULT_DEBT_FREE_MONTHS=24
   ```

5. Run the frontend:

   ```bash
   npm run dev
   ```

6. Build or run Functions locally:

   ```bash
   npm run functions:build
   npm --prefix functions run serve
   ```

Backend Functions use `ALLOWED_USER_EMAIL`, not `NEXT_PUBLIC_ALLOWED_USER_EMAIL`. Do not commit `functions/.env`, `functions/.env.local`, or `functions/.secret.local`.

### Phase 2 Deploy Commands

```bash
firebase deploy --only functions --project finances-e5317
firebase deploy --only firestore:rules --project finances-e5317
firebase deploy --only hosting --project finances-e5317
```

Equivalent npm scripts are available:

```bash
npm run firebase:deploy:functions
npm run firebase:deploy:rules
npm run firebase:deploy:hosting
```

### Phase 2 Testing Checklist

- Allowed user can call `healthCheck`.
- Denied user cannot call `healthCheck`.
- Settings page shows backend reachable after Functions are deployed.
- Plan Preview page returns deterministic cash-flow, safe-to-spend, and debt payoff results.
- Firestore rules are still strict and deny by default.
- `plaidItemsPrivate`, `backendPrivate`, and `secrets` remain client-denied.
- No Plaid, OpenAI, Stripe, subscriptions, or public onboarding dependencies were added.

### Future Phases

- Phase 3: Plaid Sandbox connection.
- Phase 4: Plaid account and transaction sync.
- Phase 5: Transaction classification and monthly summaries.
- Phase 6: Monthly Plan Engine UI.
- Phase 7: Debt Payoff UI.
- OpenAI is optional later, not core.

## Security Notes

- Do not commit `.env.local`.
- Do not expose Plaid secrets or OpenAI secrets.
- Do not add server API keys to `NEXT_PUBLIC_` variables.
- Do not store bank credentials.
- Do not create permissive Firestore rules.
- Do not let denied users write profiles or app data.
- Keep this app personal-use only.

Future backend-only secrets for Plaid, OpenAI, or other services should live only in server-side environment variables and backend code, not in the Firebase client setup.
