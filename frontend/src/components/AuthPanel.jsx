import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { isApiEnabled, loginCustomer, registerCustomer } from "../api/client";

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.96 1.6-3.14 1.5-.14-1.09.48-2.26 1.15-3.04.77-.86 2.12-1.52 3.17-1.54zM20.8 17.13c-.57 1.3-.85 1.88-1.59 3.03-1.03 1.58-2.48 3.55-4.28 3.56-1.6.01-2.01-1.04-4.19-1.03-2.18.01-2.64 1.05-4.24 1.04-1.8-.01-3.18-1.72-4.21-3.3-2.89-4.42-3.19-9.6-1.41-12.35 1.27-1.95 3.28-3.1 5.17-3.1 1.92 0 3.13 1.04 4.72 1.04 1.54 0 2.48-1.04 4.69-1.04 1.67 0 3.43.91 4.7 2.49-4.13 2.25-3.45 8.1.64 9.66z"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        fill="currentColor"
        d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.5c0-.9.2-1.5 1.5-1.5H17V4.1c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 4v2.4H8.4v3.1h2.5v8h2.6z"
      />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-1 2.8-2.7 3.7v3h4.4c2.5-2.3 4-5.8 4-8.5z"
      />
      <path
        fill="currentColor"
        d="M12 22c3.6 0 6.6-1.2 8.8-3.2l-4.4-3c-1.2.8-2.7 1.3-4.4 1.3-3.4 0-6.2-2.3-7.2-5.4H.3v3.1C2.5 19.8 6.9 22 12 22z"
      />
      <path
        fill="currentColor"
        d="M4.8 13.7c-.3-.8-.4-1.7-.4-2.7s.1-1.9.4-2.7V5.2H.3C-.8 7.4-.8 16.6.3 18.8l4.5-3.1z"
      />
      <path
        fill="currentColor"
        d="M12 4.8c1.9 0 3.2.8 4 1.5l2.9-2.8C18.6 1.8 15.6.6 12 .6 6.9.6 2.5 2.8.3 6.2l4.5 3.1c1-3.1 3.8-5.5 7.2-5.5z"
      />
    </svg>
  );
}

function YahooIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        fill="currentColor"
        d="M4.5 4.5h3.8l2.6 7.2 2.6-7.2h3.8L11.2 16.2V19.5H8.4v-3.3L4.5 4.5zm11.2 0H22l-4.2 7.5L22 19.5h-3.8l-2.4-4.5-2.4 4.5H9.6l4.2-7.5-4.2-7.5h3.8l2.4 4.6 2.4-4.6z"
      />
    </svg>
  );
}

const socialProviders = [
  { id: "apple", label: "Continue with Apple", icon: AppleIcon },
  { id: "facebook", label: "Continue with Facebook", icon: FacebookIcon },
  { id: "google", label: "Continue with Google", icon: GoogleIcon },
  { id: "yahoo", label: "Continue with Yahoo", icon: YahooIcon },
];

const emptyForm = {
  name: "",
  email: "",
  password: "",
  passwordConfirmation: "",
};

export default function AuthPanel() {
  const navigate = useNavigate();
  const { authOpen, setAuthOpen, authMode, setAuthMode, user, saveSession, logout } = useStore();
  const [form, setForm] = useState(emptyForm);
  const [keepLoggedIn, setKeepLoggedIn] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isRegister = authMode === "register";

  const close = () => {
    setAuthOpen(false);
    setMessage("");
    setError("");
    setForm(emptyForm);
  };

  const switchMode = (mode) => {
    setAuthMode(mode);
    setMessage("");
    setError("");
    setForm(emptyForm);
  };

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!isApiEnabled()) {
      setError("Backend API is not running. Start Laravel on port 8000.");
      return;
    }

    setLoading(true);

    try {
      const payload = isRegister
        ? await registerCustomer({
            name: form.name,
            email: form.email,
            password: form.password,
            passwordConfirmation: form.passwordConfirmation,
          })
        : await loginCustomer({
            email: form.email,
            password: form.password,
          });

      saveSession(payload);
      setMessage(isRegister ? "Account created. Welcome to K-Club." : `Welcome back, ${payload.user.name}.`);
      setForm(emptyForm);

      if (!keepLoggedIn) {
        localStorage.removeItem("steavkicks_token");
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`auth-overlay ${authOpen ? "open" : ""}`} onClick={close} aria-hidden={!authOpen}>
      <aside
        className={`auth-panel ${authOpen ? "open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Log in or sign up"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="auth-close" aria-label="Close sign in panel" onClick={close}>
          <X size={28} strokeWidth={1.5} />
        </button>

        <div className="auth-brand">
          <span className="auth-brand-mark">K</span>
          <span className="auth-brand-name">K-Club</span>
        </div>

        <h2 className="auth-title">Log In or Sign Up</h2>
        <p className="auth-lead">
          Enjoy members-only access to exclusive products, experiences, offers and more.
        </p>

        {user ? (
          <div className="auth-account">
            <p className="auth-account-greeting">Signed in as <strong>{user.name}</strong></p>
            <p className="auth-account-email">{user.email}</p>
            <button
              type="button"
              className="auth-continue"
              style={{ marginBottom: "0.5rem" }}
              onClick={() => {
                close();
                navigate("/account");
              }}
            >
              <span>My Account</span>
              <ArrowRight size={22} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className="auth-continue"
              style={{ marginBottom: "0.5rem", background: "transparent", color: "inherit", border: "1px solid var(--border-color)" }}
              onClick={() => {
                close();
                navigate("/orders");
              }}
            >
              <span>My Orders</span>
              <ArrowRight size={22} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className="auth-continue"
              style={{ marginBottom: "0.5rem", background: "transparent", color: "inherit", border: "1px solid var(--border-color)" }}
              onClick={() => {
                close();
                navigate("/wishlist");
              }}
            >
              <span>My Wishlist</span>
              <ArrowRight size={22} strokeWidth={1.75} />
            </button>
            <button type="button" className="auth-continue" onClick={logout} style={{ background: "transparent", color: "inherit", border: "1px solid var(--border-color)" }}>
              <span>Log Out</span>
              <ArrowRight size={22} strokeWidth={1.75} />
            </button>
          </div>
        ) : (
          <>
            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={!isRegister}
                className={!isRegister ? "active" : ""}
                onClick={() => switchMode("login")}
              >
                Log In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isRegister}
                className={isRegister ? "active" : ""}
                onClick={() => switchMode("register")}
              >
                Register
              </button>
            </div>

            <div className="auth-social" aria-label="Social sign in options">
              {socialProviders.map(({ id, label, icon: Icon }) => (
                <button key={id} type="button" className="auth-social-btn" aria-label={label}>
                  <Icon />
                </button>
              ))}
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              {isRegister && (
                <label className="auth-field">
                  <span>Full Name *</span>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={updateField("name")}
                    autoComplete="name"
                    required
                  />
                </label>
              )}

              <label className="auth-field">
                <span>Email Address *</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={updateField("email")}
                  autoComplete="email"
                  required
                />
              </label>

              <label className="auth-field">
                <span>Password *</span>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={updateField("password")}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  minLength={isRegister ? 8 : undefined}
                  required
                />
              </label>

              {isRegister && (
                <label className="auth-field">
                  <span>Confirm Password *</span>
                  <input
                    type="password"
                    name="passwordConfirmation"
                    value={form.passwordConfirmation}
                    onChange={updateField("passwordConfirmation")}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </label>
              )}

              <label className="auth-checkbox">
                <input
                  type="checkbox"
                  checked={keepLoggedIn}
                  onChange={(event) => setKeepLoggedIn(event.target.checked)}
                />
                <span>
                  Keep me logged in. Applies to all options.{" "}
                  <button type="button" className="auth-inline-link">More info</button>
                </span>
              </label>

              <button type="submit" className="auth-continue" disabled={loading}>
                <span>{loading ? "Please wait..." : isRegister ? "Create Account" : "Log In"}</span>
                <ArrowRight size={22} strokeWidth={1.75} />
              </button>

              {error && <p className="auth-error">{error}</p>}
              {message && <p className="auth-message">{message}</p>}
            </form>

            <p className="auth-switch">
              {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                type="button"
                className="auth-inline-link"
                onClick={() => switchMode(isRegister ? "login" : "register")}
              >
                {isRegister ? "Log in" : "Register"}
              </button>
            </p>
          </>
        )}

        <p className="auth-legal">
          Sign me up to K-Club, featuring exclusive SteavKicks offers and news. By clicking &quot;Continue&quot;,
          you agree to the{" "}
          <a href="#terms">Terms of Use</a>, <a href="#kclub">K-Club Terms and Conditions</a>,{" "}
          <a href="#privacy">SteavKicks Privacy Policy</a> and acknowledge you have read the{" "}
          <a href="#california">California Privacy Notice</a>.
        </p>
      </aside>
    </div>
  );
}
