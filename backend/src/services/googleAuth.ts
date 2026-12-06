// "Is this really a Google sign-in for OUR site?"
//
// The browser shows Google's "Sign in with Google" button. When the person
// signs in, Google hands the browser an ID token: a JWT, signed by Google,
// saying who they are. The browser sends it to POST /api/auth/google, and
// here we check it with Google's library:
//   - signed by Google (checked against Google's public keys)
//   - issued for OUR client id (audience), so a token made for another
//     website can't be replayed here
//   - not expired
// Only then do we trust the email and name inside. The browser's word is
// never enough (Day 1: never trust the frontend).

import { OAuth2Client } from "google-auth-library";
import { ErrorCode } from "../../../shared";
import { AUTH_TEST_MODE, GOOGLE_CLIENT_ID } from "../config/env";
import type { GoogleProfile } from "../repositories/customerRepository";
import { AppError } from "../utils/AppError";

const client = new OAuth2Client();

export async function verifyGoogleCredential(credential: unknown): Promise<GoogleProfile> {
  if (typeof credential !== "string" || !credential) throw new AppError(400, ErrorCode.GOOGLE_SIGN_IN_FAILED);

  // Local testing without Google (see AUTH_TEST_MODE in config/env.ts).
  if (AUTH_TEST_MODE && credential.startsWith("test:")) {
    const [, email = "", name = "Test Customer"] = credential.split(":");
    return { sub: `test-${email}`, email: email.toLowerCase(), name };
  }

  if (!GOOGLE_CLIENT_ID) throw new AppError(503, ErrorCode.SIGN_IN_NOT_CONFIGURED);

  let payload;
  try {
    const ticket = await client.verifyIdToken({ idToken: credential, audience: GOOGLE_CLIENT_ID });
    payload = ticket.getPayload();
  } catch {
    throw new AppError(401, ErrorCode.GOOGLE_SIGN_IN_FAILED);
  }
  if (!payload?.sub || !payload.email) throw new AppError(401, ErrorCode.GOOGLE_SIGN_IN_FAILED);

  // We use the email to send order updates and to find older orders, so it
  // must be one Google has confirmed the person owns.
  if (!payload.email_verified) throw new AppError(403, ErrorCode.GOOGLE_EMAIL_UNVERIFIED);

  return { sub: payload.sub, email: payload.email.toLowerCase(), name: payload.name ?? "", picture: payload.picture };
}
