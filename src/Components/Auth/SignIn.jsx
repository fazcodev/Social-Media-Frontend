import { useRef, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { ArrowForward, Visibility, VisibilityOff } from "@mui/icons-material";
import { apiUrl } from "../../Config/config";
import { googleSignIn } from "./O-Auth_SignIn";
import { googleProvider, auth } from "../../Config/firebase-config";
import { centreOf } from "./authMotion";
import { useDashboardEntry, welcomeBackGreeting } from "./useDashboardEntry";
import {
  AuthBackdrop,
  AuthHero,
  AuthPanel,
  DashboardTransition,
  FloatingField,
  MagneticButton,
  PreviewCard,
  Spinner,
} from "./AuthUI";

const SignIn = () => {
  const usernameRef = useRef();
  const passwordRef = useRef();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  // Changing the key replays the shake animation on every new error.
  const [errorKey, setErrorKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const { transition, enter, cancel } = useDashboardEntry();

  const showError = (message) => {
    setError(message);
    setErrorKey((key) => key + 1);
  };

  const fail = (err) => {
    cancel();
    setBusy(false);
    showError(err.response?.data?.error || err.message);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const origin = centreOf(e.nativeEvent.submitter ?? e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await axios.post(
        `${apiUrl}/users/login`,
        {
          username: usernameRef.current.value,
          password: passwordRef.current.value,
        },
        { withCredentials: true }
      );
      await enter({
        user: res.data.user,
        origin,
        greeting: welcomeBackGreeting(res.data.user),
      });
    } catch (err) {
      fail(err);
    }
  };

  const handleGoogleSignIn = async (e) => {
    if (busy) return;
    const origin = centreOf(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const data = await googleSignIn(auth, googleProvider);
      const res = await axios.post(
        `${apiUrl}/users/oauth-login`,
        {
          user: {
            username: data.user.username,
            password: data.token,
            name: data.user.name,
            email: data.user.email,
            avatarURL: data.user.avatarURL,
          },
          OAuth: data.provider,
          token: data.token,
        },
        { withCredentials: true }
      );
      await enter({
        user: res.data.user,
        origin,
        greeting: welcomeBackGreeting(res.data.user),
      });
    } catch (err) {
      fail(err);
    }
  };

  return (
    <>
      {transition && (
        <DashboardTransition
          greeting={transition.greeting}
          origin={transition.origin}
        />
      )}

      <AuthBackdrop>
        <div className="relative z-10 mx-auto grid auth-layout max-w-6xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-12">
          <AuthHero
            eyebrow="Welcome back to SnapMedia"
            headline="Your feed is"
            highlight="waiting for you."
            body="New posts from the people you follow, your saved collection, and every comment thread, in one calm place."
          >
            <PreviewCard />
          </AuthHero>

          <AuthPanel leaving={Boolean(transition)} delay={180}>
            <header className="auth-header">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-accent">
                SnapMedia
              </p>
              <h1 className="font-heading text-[2rem] font-semibold leading-tight tracking-[-0.02em] text-slate-900 dark:text-white">
                Log in
              </h1>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Continue to your feed, saved posts and comments.
              </p>
            </header>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={busy}
              className="group flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-medium text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
            >
              <img
                className="h-5 w-5 transition-transform duration-300 group-hover:scale-110"
                src="https://img.icons8.com/color/48/000000/google-logo.png"
                alt=""
              />
              Continue with Google
            </button>

            <div className="auth-divider flex items-center gap-4">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-300 dark:to-slate-700" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                or with username
              </span>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-300 dark:to-slate-700" />
            </div>

            {error && (
              <div
                key={errorKey}
                role="alert"
                className="auth-shake mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-stack">
              <FloatingField
                ref={usernameRef}
                id="username"
                label="Username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                disabled={busy}
              />

              <FloatingField
                ref={passwordRef}
                id="password"
                label="Password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                disabled={busy}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((shown) => !shown)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:text-accent"
                  >
                    {showPassword ? (
                      <VisibilityOff fontSize="small" />
                    ) : (
                      <Visibility fontSize="small" />
                    )}
                  </button>
                }
              />

              <MagneticButton
                type="submit"
                disabled={busy}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-accent-dark px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25"
              >
                {busy ? (
                  <>
                    <Spinner />
                    Signing you in
                  </>
                ) : (
                  "Log in"
                )}
              </MagneticButton>
            </form>

            <p className="auth-footer text-center text-sm text-slate-500 dark:text-slate-400">
              New to SnapMedia?{" "}
              <Link
                to="/signup"
                className="group inline-flex items-center gap-1 font-semibold text-accent transition-colors hover:text-accent-dark"
              >
                Create an account
                <ArrowForward
                  fontSize="inherit"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </p>
          </AuthPanel>
        </div>
      </AuthBackdrop>
    </>
  );
};

export default SignIn;
