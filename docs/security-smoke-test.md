# Security Smoke Test

Run this checklist before adding real financial data.

1. Visit the live site while logged out.
2. Confirm `/dashboard` redirects to `/login`.
3. Sign in with the allowed Google account.
4. Confirm the dashboard loads.
5. Sign out.
6. Sign in with a different Google account.
7. Confirm the app shows access denied.
8. Confirm the denied user cannot see dashboard content.
9. In Firestore, confirm no user document was created for the denied user.
10. Deploy Firestore rules.
11. Try reading or writing outside `users/{myUid}` using the emulator or test console.
12. Confirm access is denied.
13. Confirm the Settings page shows safe security status.
14. Confirm no secrets appear in browser devtools source or console.
15. Confirm the app still builds.
