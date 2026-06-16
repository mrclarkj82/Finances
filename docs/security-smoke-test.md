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
14. Confirm the Settings page backend section shows Functions reachable after deploy.
15. Confirm the allowed user can run the backend health check.
16. Confirm a denied user cannot run the backend health check.
17. Confirm `/plan-preview` returns deterministic sample results for the allowed user.
18. Confirm `plaidItemsPrivate`, `backendPrivate`, and `secrets` cannot be read or written from the browser.
19. Confirm no secrets appear in browser devtools source or console.
20. Confirm the app still builds.
