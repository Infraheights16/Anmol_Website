// The "Sign in with Google" button, used in the navbar menu, at checkout
// and on My Orders.
//
// It is Google's own button (Google Identity Services, via
// @react-oauth/google). When the person signs in, Google gives us a
// "credential" (an ID token) and we hand it to the server, which checks it
// with Google before trusting it (backend/src/services/googleAuth.ts).
//
// Without VITE_GOOGLE_CLIENT_ID the button can't work, so it says so. In
// local development with VITE_AUTH_TEST_MODE=true (and AUTH_TEST_MODE on
// the backend) it offers a fake sign-in instead, to test without Google.

import { useState, type FormEvent } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { ApiError } from "../api/client";
import { AUTH_TEST_MODE, GOOGLE_CLIENT_ID } from "../config/auth";
import { useAuth } from "../context/AuthContext";
import { errorText } from "../messages/en";
import "../styles/SignIn.css";


interface Props {
  /** Called after a successful sign-in. */
  onSignedIn?: () => void;
}

export default function SignInButton({ onSignedIn }: Props) {
  const { signIn } = useAuth();
  const [error, setError] = useState("");
  const [testEmail, setTestEmail] = useState("test.customer@example.com");

  async function finish(credential: string) {
    setError("");
    try {
      await signIn(credential);
      onSignedIn?.();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : errorText("GOOGLE_SIGN_IN_FAILED"));
    }
  }

  return (
    <div className="signin">
      {GOOGLE_CLIENT_ID ? (
        <GoogleLogin
          onSuccess={(r) => (r.credential ? finish(r.credential) : setError(errorText("GOOGLE_SIGN_IN_FAILED")))}
          onError={() => setError(errorText("GOOGLE_SIGN_IN_FAILED"))}
          text="continue_with"
          shape="pill"
        />
      ) : AUTH_TEST_MODE ? (
        <form
          className="signin-test"
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            finish(`test:${testEmail}:Test Customer`);
          }}
        >
          <input
            type="email"
            aria-label="Test email"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
          />
          <button type="submit">Test sign-in (local only)</button>
        </form>
      ) : (
        <p className="signin-error" role="alert">
          {errorText("SIGN_IN_NOT_CONFIGURED")}
        </p>
      )}
      {error && (
        <p className="signin-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
