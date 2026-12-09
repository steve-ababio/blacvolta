import axios from "axios";
import { FirebaseError } from "firebase/app";
import {
  GoogleAuthProvider,
  OAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { AuthUser } from "@/app/context/auth-context";
import { getFirebaseAuth } from "@/app/lib/firebase";

export const AUTH_ENDPOINTS = {
  login:
    process.env.NEXT_PUBLIC_LOGIN_AUTH_URL ||
    "https://api.blacvolta.com/api/auth/login",
  google:
    process.env.NEXT_PUBLIC_GOOGLE_AUTH_URL ||
    "https://api.blacvolta.com/api/auth/firebase",
  apple:
    process.env.NEXT_PUBLIC_APPLE_AUTH_URL ||
    "https://api.blacvolta.com/api/auth/firebase",
} as const;

export interface AuthTokenResponse {
  success: boolean;
  message?: string;
  data?: {
    user?: AuthUser;
    tokens?: {
      accessToken: string;
      refreshToken?: string;
    };
  };
}

export class OAuthCancelledError extends Error {
  constructor(provider: "Google" | "Apple") {
    super(`${provider} sign-in was cancelled.`);
    this.name = "OAuthCancelledError";
  }
}

function mapFirebaseAuthError(
  err: unknown,
  providerLabel: "Google" | "Apple"
): Error {
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case "auth/popup-closed-by-user":
      case "auth/cancelled-popup-request":
        return new OAuthCancelledError(providerLabel);
      case "auth/popup-blocked":
        return new Error(
          `${providerLabel} sign-in popup was blocked. Please allow popups and try again.`
        );
      case "auth/account-exists-with-different-credential":
        return new Error(
          "An account already exists with this email using a different sign-in method."
        );
      case "auth/operation-not-allowed":
        return new Error(
          `${providerLabel} sign-in is not enabled in Firebase Authentication yet.`
        );
      case "auth/unauthorized-domain":
        return new Error(
          "This domain is not authorized in Firebase Authentication settings."
        );
      case "auth/network-request-failed":
        return new Error(
          "Network error while connecting to Firebase. Please check your connection."
        );
      default:
        return new Error(err.message || `${providerLabel} sign-in failed.`);
    }
  }
  return err instanceof Error
    ? err
    : new Error(`${providerLabel} sign-in failed.`);
}

async function signInWithFirebaseProvider(
  providerType: "google" | "apple"
): Promise<AuthTokenResponse> {
  const label = providerType === "google" ? "Google" : "Apple";
  const auth = getFirebaseAuth();

  const provider =
    providerType === "google"
      ? new GoogleAuthProvider()
      : new OAuthProvider("apple.com");

  if (provider instanceof GoogleAuthProvider) {
    provider.addScope("email");
    provider.addScope("profile");
    provider.setCustomParameters({ prompt: "select_account" });
  } else {
    provider.addScope("email");
    provider.addScope("name");
  }

  let result;
  try {
    result = await signInWithPopup(auth, provider);
  } catch (err) {
    throw mapFirebaseAuthError(err, label);
  }

  const firebaseIdToken = await result.user.getIdToken();
  const credential =
    providerType === "google"
      ? GoogleAuthProvider.credentialFromResult(result)
      : OAuthProvider.credentialFromResult(result);

  const response = await axios.post<AuthTokenResponse>(
    AUTH_ENDPOINTS[providerType],
    {
      idToken: firebaseIdToken,
      ...(credential?.idToken ? { providerIdToken: credential.idToken } : {}),
      ...(credential?.accessToken
        ? { accessToken: credential.accessToken }
        : {}),
      email: result.user.email ?? undefined,
      name: result.user.displayName ?? undefined,
    },
    { withCredentials: true, timeout: 45000 }
  );

  return response.data;
}

export function signInWithGoogle(): Promise<AuthTokenResponse> {
  return signInWithFirebaseProvider("google");
}

export function signInWithApple(): Promise<AuthTokenResponse> {
  return signInWithFirebaseProvider("apple");
}

export async function signOutFirebase(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const auth = getFirebaseAuth();
    if (auth.currentUser) {
      await signOut(auth);
    }
  } catch {
    // Non-blocking: local token clearing still completes logout
  }
}

export function extractAuthErrorMessage(
  err: unknown,
  fallback: string
): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { message?: string; error?: string }
      | undefined;
    return data?.message || data?.error || fallback;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}
