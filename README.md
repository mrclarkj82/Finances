# Finances

Personal-use Firebase finance dashboard foundation.

This Phase 1 app is a private dashboard shell for one Google account. It includes Firebase Authentication, protected routes, Firestore profile setup, mock finance pages, and deny-by-default Firestore rules. It does not include Plaid, OpenAI, Stripe, subscriptions, public onboarding, referrals, teams, or stored bank credentials.

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example environment file:

   ```bash
   cp .env.local.example .env.local
   ```

3. Fill in `NEXT_PUBLIC_FIREBASE_API_KEY` in `.env.local`.

4. Fill in `NEXT_PUBLIC_ALLOWED_USER_EMAIL` with the Google account email that should be allowed into the app.

5. Start the app:

   ```bash
   npm run dev
   ```

## Firebase Setup Checklist

- Enable Google sign-in in Firebase Authentication.
- Add `localhost` to Firebase authorized domains if needed.
- Replace `REPLACE_WITH_YOUR_ALLOWED_EMAIL` in `firestore.rules` with your actual Google login email before deploying rules.
- Deploy Firestore rules.
- Deploy the app later if desired.

The frontend allowlist is not enough by itself. Firestore rules must be deployed so denied users cannot read or write app data. Never use permissive rules such as `allow read, write: if true`.

## Phase 1 Status

- Auth complete.
- Protected pages complete.
- Firestore profile setup complete.
- Mock finance dashboard complete.
- No Plaid yet.
- No OpenAI yet.

## Phase 2 Preview

- Add Plaid Link.
- Store Plaid access tokens only in a backend or secure server environment.
- Sync accounts and transactions.
- Add transaction summaries.
- Add recurring bill detection.

## Security Notes

- Do not commit `.env.local`.
- Do not expose Plaid secrets or OpenAI secrets.
- Do not add server API keys to `NEXT_PUBLIC_` variables.
- Do not store bank credentials.
- Do not create permissive Firestore rules.
- Do not let denied users write profiles or app data.
- Keep this app personal-use only.

Future backend-only secrets for Plaid, OpenAI, or other services should live only in server-side environment variables and backend code, not in the Firebase client setup.
