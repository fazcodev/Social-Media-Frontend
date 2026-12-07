import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ArrowForward } from "@mui/icons-material";
import { apiUrl } from "../../Config/config";
import { centreOf } from "./authMotion";
import { useDashboardEntry, welcomeGreeting } from "./useDashboardEntry";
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

const SignUp = () => {
  const emailRef = useRef();
  const passwordRef = useRef();
  const passwordConfirmRef = useRef();
  const nameRef = useRef();
  const usernameRef = useRef();
  const [error, setError] = useState("");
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
    if (passwordRef.current.value !== passwordConfirmRef.current.value) {
      showError("Passwords do not match");
      return;
    }
    const origin = centreOf(e.nativeEvent.submitter ?? e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await axios.post(
        `${apiUrl}/users`,
        {
          name: nameRef.current.value,
          username: usernameRef.current.value,
          email: emailRef.current.value,
          password: passwordRef.current.value,
        },
        { withCredentials: true }
      );
      await enter({
        user: res.data.user,
        origin,
        greeting: welcomeGreeting(res.data.user),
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
            eyebrow="Join SnapMedia"
            headline="Start your story"
            highlight="one moment at a time."
            body="Create an account to share photos, follow the people you care about, and keep the posts you love."
          >
            <PreviewCard />
          </AuthHero>

          <AuthPanel leaving={Boolean(transition)} delay={240}>
            <header className="auth-header">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-accent">
                SnapMedia
              </p>
              <h1 className="font-heading text-[2rem] font-semibold leading-tight tracking-[-0.02em] text-slate-900 dark:text-white">
                Create account
              </h1>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                It takes less than a minute.
              </p>
            </header>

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
              <div className="grid gap-4 sm:grid-cols-2">
                <FloatingField
                  ref={nameRef}
                  id="name"
                  label="Full name"
                  type="text"
                  autoComplete="name"
                  required
                  disabled={busy}
                />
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
                  onChange={(e) => {
                    e.target.value = e.target.value.replace(/[^a-zA-Z0-9_.@-]/g, "");
                  }}
                />
              </div>

              <FloatingField
                ref={emailRef}
                id="email"
                label="Email address"
                type="email"
                autoComplete="email"
                required
                disabled={busy}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FloatingField
                  ref={passwordRef}
                  id="password"
                  label="Password"
                  type="password"
                  autoComplete="new-password"
                  required
                  disabled={busy}
                />
                <FloatingField
                  ref={passwordConfirmRef}
                  id="confirm-password"
                  label="Confirm password"
                  type="password"
                  autoComplete="new-password"
                  required
                  disabled={busy}
                />
              </div>

              <MagneticButton
                type="submit"
                disabled={busy}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-accent-dark px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25"
              >
                {busy ? (
                  <>
                    <Spinner />
                    Creating your account
                  </>
                ) : (
                  "Create account"
                )}
              </MagneticButton>
            </form>

            <p className="auth-footer text-center text-sm text-slate-500 dark:text-slate-400">
              Already have an account?{" "}
              <Link
                to="/signin"
                className="group inline-flex items-center gap-1 font-semibold text-accent transition-colors hover:text-accent-dark"
              >
                Log in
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

export default SignUp;
