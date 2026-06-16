import { HttpsError } from "firebase-functions/v2/https";

export function notAuthenticated(): HttpsError {
  return new HttpsError("unauthenticated", "Sign in is required.");
}

export function permissionDenied(): HttpsError {
  return new HttpsError("permission-denied", "This account is not allowed.");
}

export function invalidArgument(message: string): HttpsError {
  return new HttpsError("invalid-argument", message);
}

export function failedPrecondition(message: string): HttpsError {
  return new HttpsError("failed-precondition", message);
}

export function internalError(message = "The backend could not complete this request."): HttpsError {
  return new HttpsError("internal", message);
}
