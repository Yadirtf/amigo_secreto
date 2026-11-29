/**
 * Google Sign-In (native, requires a dev build). Returns the ID token that
 * the API verifies (ADR-0007).
 */
import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { config } from '../../config';

let configured = false;

function ensureConfigured(): void {
  if (configured) return;
  GoogleSignin.configure({ webClientId: config.googleWebClientId, scopes: ['profile', 'email'] });
  configured = true;
}

export type GoogleResult =
  | { kind: 'ok'; idToken: string }
  | { kind: 'cancelled' }
  | { kind: 'playServices' }
  /** `code` is shown to the user in small print so support can tell causes apart. */
  | { kind: 'failed'; code: string };

export async function googleSignIn(): Promise<GoogleResult> {
  try {
    ensureConfigured();
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const res = await GoogleSignin.signIn();
    if (!isSuccessResponse(res)) return { kind: 'cancelled' };
    const idToken = res.data.idToken ?? (await GoogleSignin.getTokens()).idToken;
    return idToken ? { kind: 'ok', idToken } : { kind: 'failed', code: 'NO_TOKEN' };
  } catch (e) {
    if (isErrorWithCode(e)) {
      if (e.code === statusCodes.SIGN_IN_CANCELLED || e.code === statusCodes.IN_PROGRESS) {
        return { kind: 'cancelled' };
      }
      if (e.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) return { kind: 'playServices' };
      // e.g. "10" (DEVELOPER_ERROR): the Android OAuth client doesn't match the signing key.
      return { kind: 'failed', code: String(e.code) };
    }
    return { kind: 'failed', code: 'UNKNOWN' };
  }
}

export async function googleSignOut(): Promise<void> {
  try {
    ensureConfigured();
    await GoogleSignin.signOut();
  } catch {
    // not signed in with Google (dev login) or module unavailable
  }
}

/** A fresh ID token for sensitive operations (account deletion). */
export async function googleFreshIdToken(): Promise<GoogleResult> {
  try {
    ensureConfigured();
    if (GoogleSignin.hasPreviousSignIn()) {
      const silent = await GoogleSignin.signInSilently();
      if (silent.type === 'success') {
        const { idToken } = await GoogleSignin.getTokens();
        if (idToken) return { kind: 'ok', idToken };
      }
    }
  } catch {
    // fall back to the interactive flow
  }
  return googleSignIn();
}
