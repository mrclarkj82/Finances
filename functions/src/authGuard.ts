import type { CallableRequest } from "firebase-functions/v2/https";

import { getBackendConfig, normalizeEmail } from "./config";
import { failedPrecondition, notAuthenticated, permissionDenied } from "./errors";

export type AllowedUser = {
  uid: string;
  email: string;
};

export { normalizeEmail };

export function requireAuth(request: CallableRequest<unknown>): AllowedUser {
  const uid = request.auth?.uid;
  const email = normalizeEmail(request.auth?.token.email);

  if (!uid) {
    throw notAuthenticated();
  }

  if (!email) {
    throw failedPrecondition("Authenticated user email is unavailable.");
  }

  return { uid, email };
}

export function requireAllowedUser(request: CallableRequest<unknown>): AllowedUser {
  const user = requireAuth(request);
  const { allowedUserEmail } = getBackendConfig();

  if (user.email !== allowedUserEmail) {
    throw permissionDenied();
  }

  return user;
}
