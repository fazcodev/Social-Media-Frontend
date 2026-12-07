import { forwardRef } from "react";
import PropTypes from "prop-types";
import { useMagnet, useParallax, useTilt } from "./authMotion";
import { FeedBackdrop } from "./FeedBackdrop";
import "./auth.css";

// Page background. Orbs drift slowly, and animated post cards react to the pointer.
export const AuthBackdrop = ({ children }) => {
  const parallax = useParallax();
  return (
    <div
      ref={parallax.ref}
      onPointerMove={parallax.onPointerMove}
      className="auth-root auth-screen w-full overflow-hidden bg-slate-50 text-slate-900 transition-colors duration-500 dark:bg-slate-950 dark:text-white"
    >
      <div aria-hidden="true" className="auth-grid" />
      <div aria-hidden="true" className="auth-orb auth-orb-a" />
      <div aria-hidden="true" className="auth-orb auth-orb-b" />
      <div aria-hidden="true" className="auth-orb auth-orb-c" />
      <FeedBackdrop />
      {children}
    </div>
  );
};

AuthBackdrop.propTypes = {
  children: PropTypes.node,
};

// Two-column layout. The hero is hidden on small screens.
export const AuthHero = ({ eyebrow, headline, highlight, body, children }) => (
  <section className="hidden lg:block">
    <div className="auth-rise" style={{ "--d": "40ms" }}>
      <p className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/60 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-slate-600 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
        <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#38bdf8]" />
        {eyebrow}
      </p>
    </div>
    <h2 className="mt-7 font-heading auth-headline font-bold leading-[1.02] tracking-[-0.035em] text-slate-900 dark:text-white">
      <span className="auth-rise block" style={{ "--d": "140ms" }}>
        {headline}
      </span>
      <span
        className="auth-rise logo-gradient block pb-2"
        style={{ "--d": "240ms" }}
      >
        {highlight}
      </span>
    </h2>
    <p
      className="auth-rise mt-6 max-w-md text-lg leading-relaxed text-slate-600 dark:text-slate-400"
      style={{ "--d": "340ms" }}
    >
      {body}
    </p>
    <div className="auth-rise auth-preview-wrap mt-12" style={{ "--d": "460ms" }}>
      {children}
    </div>
  </section>
);

AuthHero.propTypes = {
  eyebrow: PropTypes.string.isRequired,
  headline: PropTypes.string.isRequired,
  highlight: PropTypes.string.isRequired,
  body: PropTypes.string.isRequired,
  children: PropTypes.node,
};

// Decorative feed card shown in the hero.
export const PreviewCard = () => (
  <div className="auth-float w-80">
    <div className="rounded-2xl border border-white/60 bg-white/70 p-4 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-accent to-purple-500" />
        <div className="space-y-2">
          <div className="h-2.5 w-24 rounded bg-slate-300 dark:bg-slate-700" />
          <div className="h-2 w-14 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
      <div className="mt-4 aspect-[4/3] rounded-xl bg-gradient-to-br from-sky-400 via-purple-500 to-pink-500" />
      <div className="mt-4 flex items-center gap-4">
        <span className="h-4 w-4 rounded-full bg-rose-400/80" />
        <span className="h-4 w-4 rounded bg-slate-400/60" />
        <span className="ml-auto h-4 w-4 rounded bg-accent/80" />
      </div>
    </div>
  </div>
);

// Glass card that holds a form. The wrapper animates in once. The inner card tilts with the pointer.
export const AuthPanel = ({ leaving = false, delay = 180, children }) => {
  const tilt = useTilt(4);
  return (
    <div
      className="auth-rise flex w-full justify-center"
      style={{ "--d": `${delay}ms` }}
    >
      <div
        ref={tilt.ref}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
        className={`auth-card w-full max-w-md rounded-3xl border border-white/70 bg-white/75 auth-panel-pad shadow-[0_24px_60px_-24px_rgba(15,23,42,0.35)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/60 dark:shadow-[0_24px_80px_-24px_rgba(0,0,0,0.8)] ${
          leaving ? "auth-card-leave" : ""
        }`}
      >
        {children}
      </div>
    </div>
  );
};

AuthPanel.propTypes = {
  leaving: PropTypes.bool,
  delay: PropTypes.number,
  children: PropTypes.node,
};

// Input with a label that floats up on focus or once it has a value.
export const FloatingField = forwardRef(function FloatingField(
  { id, label, rightSlot, ...inputProps },
  ref
) {
  return (
    <div className="auth-field">
      <input
        ref={ref}
        id={id}
        name={id}
        placeholder=" "
        className="auth-input"
        {...inputProps}
      />
      <label htmlFor={id} className="auth-label">
        {label}
      </label>
      {rightSlot}
    </div>
  );
});

FloatingField.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  rightSlot: PropTypes.node,
};

export const MagneticButton = ({ children, className = "", ...buttonProps }) => {
  const magnet = useMagnet(8);
  return (
    <button
      ref={magnet.ref}
      onPointerMove={magnet.onPointerMove}
      onPointerLeave={magnet.onPointerLeave}
      className={`auth-btn ${className}`}
      {...buttonProps}
    >
      {children}
    </button>
  );
};

MagneticButton.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
};

export const Spinner = () => (
  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

// Full-screen greeting. It grows out of the button position and covers the page before the dashboard opens.
export const DashboardTransition = ({ greeting, origin }) => (
  <div
    role="status"
    aria-live="polite"
    className="auth-iris fixed inset-0 z-[60] flex items-center justify-center bg-slate-50 dark:bg-slate-950"
    style={{ "--ox": `${origin.x}px`, "--oy": `${origin.y}px` }}
  >
    <div className="auth-greeting px-6 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-slate-500 dark:text-slate-400">
        SnapMedia
      </p>
      <h2 className="logo-gradient mt-4 font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
        {greeting}
      </h2>
      <div className="mx-auto mt-8 h-0.5 w-44 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div className="auth-progress h-full bg-gradient-to-r from-accent to-accent-dark" />
      </div>
    </div>
  </div>
);

DashboardTransition.propTypes = {
  greeting: PropTypes.string.isRequired,
  origin: PropTypes.shape({ x: PropTypes.number, y: PropTypes.number }).isRequired,
};
