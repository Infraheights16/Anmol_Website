// A "please sign in" box with Google's button: shown at checkout in place
// of PLACE ORDER, and on My Orders when nobody is signed in.

import SignInButton from "./SignInButton";
import "../styles/SignInCard.css";

interface Props {
  title: string;
  text: string;
  /** Why we are asking again, e.g. "Please sign in with Google to continue." */
  message?: string;
  onSignedIn?: () => void;
  className?: string;
}

export default function SignInCard({ title, text, message, onSignedIn, className }: Props) {
  return (
    <section className={className ? `signin-card ${className}` : "signin-card"} aria-label={title}>
      <h2 className="signin-card-title">{title}</h2>
      <p className="signin-card-text">{text}</p>
      {message && (
        <p className="signin-card-message" role="alert">
          {message}
        </p>
      )}
      <SignInButton onSignedIn={onSignedIn} />
    </section>
  );
}
