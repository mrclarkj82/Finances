import type { FirebaseApp } from "firebase/app";

import { appCheckSiteKey } from "@/lib/env";

let appCheckInitializationStarted = false;

export function initializeOptionalAppCheck(app: FirebaseApp): void {
  if (appCheckInitializationStarted || typeof window === "undefined" || !appCheckSiteKey) {
    return;
  }

  appCheckInitializationStarted = true;

  void import("firebase/app-check")
    .then(({ initializeAppCheck, ReCaptchaV3Provider }) => {
      initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(appCheckSiteKey),
        isTokenAutoRefreshEnabled: true,
      });
    })
    .catch(() => {
      appCheckInitializationStarted = false;
    });
}
