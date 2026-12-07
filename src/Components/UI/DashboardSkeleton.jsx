import PropTypes from "prop-types";
import "./motion.css";

const FeedCardSkeleton = () => (
  <div className="w-full overflow-hidden rounded-2xl border-2 border-white/50 bg-white/30 shadow-lg dark:border-slate-700/50 dark:bg-slate-800/40">
    <div className="flex items-center gap-3 p-4">
      <div className="skeleton-block h-10 w-10 rounded-full" />
      <div className="skeleton-block h-3 w-28 rounded-full" />
    </div>
    <div className="skeleton-block aspect-[4/5] w-full" />
    <div className="space-y-3 p-4">
      <div className="flex gap-4">
        <div className="skeleton-block h-6 w-6 rounded-md" />
        <div className="skeleton-block h-6 w-6 rounded-md" />
      </div>
      <div className="skeleton-block h-3 w-11/12 rounded-full" />
      <div className="skeleton-block h-3 w-2/3 rounded-full" />
    </div>
  </div>
);

export const FeedSkeleton = ({ count = 2 }) => (
  <div
    role="status"
    aria-label="Loading posts"
    className="flex w-full flex-col gap-6"
  >
    {Array.from({ length: count }, (_, i) => (
      <FeedCardSkeleton key={i} />
    ))}
  </div>
);

FeedSkeleton.propTypes = {
  count: PropTypes.number,
};

// Placeholder for the whole dashboard shell while the session is checked.
export const DashboardSkeleton = () => (
  <div className="flex h-screen">
    <aside className="hidden w-20 shrink-0 flex-col items-center gap-7 border-r-2 border-slate-200 py-8 dark:border-slate-800 md:flex">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="skeleton-block h-7 w-7 rounded-lg" />
      ))}
    </aside>
    <main className="flex flex-1 justify-center overflow-hidden px-4 py-8">
      <div className="w-full max-w-xl">
        <FeedSkeleton count={2} />
      </div>
    </main>
  </div>
);
