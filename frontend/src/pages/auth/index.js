import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Spinner from "react-bootstrap/Spinner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faEye,
  faEyeSlash,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import "./index.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AUTH_PATH = /^\/(login|register)(\/|\?|#|$)/i;

// Only allow returning to an internal, non-auth path ("/reviews/tt123").
const getSafeReturnPath = (from) => {
  let path = null;
  if (typeof from === "string") {
    path = from;
  } else if (
    from &&
    typeof from === "object" &&
    typeof from.pathname === "string"
  ) {
    path = `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`;
  }
  if (
    !path ||
    path[0] !== "/" ||
    path.startsWith("//") ||
    path.startsWith("/\\")
  ) {
    return null;
  }
  if (/[\u0000-\u001f]/.test(path) || AUTH_PATH.test(path)) return null;
  return path;
};

const GENERIC_AXIOS =
  /^(Request failed with status code \d+|Network Error|timeout of \d+ms exceeded)$/i;

// Prefer a readable message from the server, otherwise a stable friendly one.
const getErrorMessage = (error, mode) => {
  const response = error?.response;
  const data = response?.data;

  if (typeof data === "string" && data.trim() && !/^\s*</.test(data)) {
    return data.trim().slice(0, 300);
  }
  if (data && typeof data === "object") {
    const candidate = data.message ?? data.error ?? data.detail;
    if (typeof candidate === "string" && candidate.trim())
      return candidate.trim();
  }

  if (response) {
    const status = response.status;
    if (
      mode === "login" &&
      (status === 400 || status === 401 || status === 403)
    ) {
      return "That email and password don't match. Check them and try again.";
    }
    if (mode === "register" && status === 409) {
      return "An account with this email already exists. Try signing in instead.";
    }
    if (status === 429)
      return "Too many attempts. Wait a moment and try again.";
    if (status >= 500)
      return "The server had a problem. Please try again in a moment.";
  } else if (error?.request || error?.message === "Network Error") {
    return "We couldn't reach the server. Check your connection and try again.";
  }

  if (
    typeof error?.message === "string" &&
    error.message &&
    !GENERIC_AXIOS.test(error.message)
  ) {
    return error.message;
  }
  return mode === "login"
    ? "We couldn't sign you in. Please try again."
    : "We couldn't create your account. Please try again.";
};

const COPY = {
  login: {
    eyebrow: "Welcome back",
    title: "Sign in",
    intro: "Sign in to share your reviews.",
    submit: "Sign in",
    busy: "Signing in…",
    switchText: "New to Gold?",
    switchLink: "Create an account",
    switchTo: "/register",
  },
  register: {
    eyebrow: "Join Gold",
    title: "Create your account",
    intro: "One account to review every movie in the collection.",
    submit: "Create account",
    busy: "Creating account…",
    switchText: "Already have an account?",
    switchLink: "Sign in",
    switchTo: "/login",
  },
};

const PasswordField = ({
  id,
  label,
  value,
  onChange,
  autoComplete,
  error,
  hint,
  inputRef,
}) => {
  const [visible, setVisible] = useState(false);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy =
    [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-password">
        <input
          ref={inputRef}
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck="false"
          required
          aria-invalid={error ? "true" : undefined}
          aria-describedby={describedBy}
        />
        <button
          type="button"
          className="auth-reveal"
          onClick={() => setVisible((v) => !v)}
          aria-label={
            visible
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
          aria-controls={id}
        >
          <FontAwesomeIcon
            icon={visible ? faEyeSlash : faEye}
            aria-hidden="true"
          />
        </button>
      </div>
      {hint && (
        <p id={hintId} className="auth-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="auth-field-error">
          {error}
        </p>
      )}
    </div>
  );
};

const AuthPage = ({ mode = "login", user = null, onLogin, onRegister }) => {
  const isLogin = mode !== "register";
  const copy = COPY[isLogin ? "login" : "register"];
  const location = useLocation();
  const navigate = useNavigate();
  const uid = useId();

  const routerState =
    location.state && typeof location.state === "object" ? location.state : {};
  const returnPath = getSafeReturnPath(routerState.from);
  const justRegistered = isLogin && routerState.registered === true;

  const [email, setEmail] = useState(
    justRegistered && typeof routerState.email === "string"
      ? routerState.email
      : "",
  );
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const errorRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (formError) errorRef.current?.focus();
  }, [formError]);

  const ids = {
    email: `${uid}-email`,
    password: `${uid}-password`,
    confirm: `${uid}-confirm`,
  };

  const validate = () => {
    const errors = {};
    const trimmed = email.trim();
    if (!trimmed) errors.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(trimmed))
      errors.email = "Enter an email like name@example.com.";
    if (!password) errors.password = "Enter your password.";
    else if (!isLogin && password.length < 8)
      errors.password = "Use at least 8 characters.";
    if (!isLogin) {
      if (!confirm) errors.confirm = "Repeat your password.";
      else if (confirm !== password)
        errors.confirm = "The passwords don't match.";
    }
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const errors = validate();
    setFieldErrors(errors);
    setFormError("");
    if (Object.keys(errors).length > 0) {
      const first = errors.email
        ? emailRef
        : errors.password
          ? passwordRef
          : confirmRef;
      first.current?.focus();
      return;
    }

    const credentials = { email: email.trim(), password };
    const action = isLogin ? onLogin : onRegister;
    if (typeof action !== "function") {
      setFormError(
        "This form isn't available right now. Please try again later.",
      );
      return;
    }

    setSubmitting(true);
    try {
      await action(credentials);
      if (!mounted.current) return;
      setPassword("");
      setConfirm("");
      if (isLogin) {
        navigate(returnPath ?? "/", { replace: true });
      } else {
        navigate("/login", {
          replace: true,
          state: {
            registered: true,
            email: credentials.email,
            ...(returnPath ? { from: returnPath } : {}),
          },
        });
      }
    } catch (error) {
      if (!mounted.current) return;
      setFormError(getErrorMessage(error, isLogin ? "login" : "register"));
      setPassword("");
      setConfirm("");
    } finally {
      if (mounted.current) setSubmitting(false);
    }
  };

  const clearFieldError = (key) =>
    fieldErrors[key] &&
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));

  const switchState = returnPath ? { from: returnPath } : undefined;

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="auth-eyebrow">{copy.eyebrow}</p>
        <h1 className="auth-title">{copy.title}</h1>

        {user ? (
          <div className="auth-signed-in">
            <p>
              You're signed in as{" "}
              <strong>{user.email || "your account"}</strong>.
            </p>
            <Link to={returnPath ?? "/"} className="auth-submit">
              {returnPath ? "Continue" : "Go to movies"}
            </Link>
          </div>
        ) : (
          <>
            <p className="auth-intro">{copy.intro}</p>

            {justRegistered && !formError && (
              <div className="auth-notice auth-notice-success" role="status">
                <FontAwesomeIcon icon={faCircleCheck} aria-hidden="true" />
                <span>
                  Your account is ready. Sign in with your new password to
                  continue.
                </span>
              </div>
            )}

            {formError && (
              <div
                ref={errorRef}
                className="auth-notice auth-notice-error"
                role="alert"
                tabIndex={-1}
              >
                <FontAwesomeIcon
                  icon={faTriangleExclamation}
                  aria-hidden="true"
                />
                <span>{formError}</span>
              </div>
            )}

            <form
              className="auth-form"
              onSubmit={handleSubmit}
              noValidate
              aria-busy={submitting}
            >
              <div className="auth-field">
                <label htmlFor={ids.email}>Email</label>
                <input
                  ref={emailRef}
                  id={ids.email}
                  name="email"
                  type="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError("email");
                  }}
                  autoComplete={isLogin ? "username" : "email"}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  required
                  autoFocus={!justRegistered}
                  aria-invalid={fieldErrors.email ? "true" : undefined}
                  aria-describedby={
                    fieldErrors.email ? `${ids.email}-error` : undefined
                  }
                />
                {fieldErrors.email && (
                  <p id={`${ids.email}-error`} className="auth-field-error">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <PasswordField
                id={ids.password}
                inputRef={passwordRef}
                label="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError("password");
                }}
                autoComplete={isLogin ? "current-password" : "new-password"}
                hint={isLogin ? null : "At least 8 characters."}
                error={fieldErrors.password}
              />

              {!isLogin && (
                <PasswordField
                  id={ids.confirm}
                  inputRef={confirmRef}
                  label="Confirm password"
                  value={confirm}
                  onChange={(e) => {
                    setConfirm(e.target.value);
                    clearFieldError("confirm");
                  }}
                  autoComplete="new-password"
                  error={fieldErrors.confirm}
                />
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={submitting}
              >
                {submitting && (
                  <Spinner animation="border" size="sm" aria-hidden="true" />
                )}
                {submitting ? copy.busy : copy.submit}
              </button>
            </form>

            <p className="auth-switch">
              {copy.switchText}{" "}
              <Link to={copy.switchTo} state={switchState}>
                {copy.switchLink}
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default AuthPage;
