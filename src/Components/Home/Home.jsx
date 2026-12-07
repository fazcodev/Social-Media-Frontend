import { useCallback, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import FeedCard from "./FeedCard/FeedCard";
import { FeedSkeleton } from "../UI/DashboardSkeleton";
import { feedQueryOptions } from "./feedQuery";

const POLL_INTERVAL_MS = 10000;

const Home = () => {
  const location = useLocation();
  // Set by the sign-in transition so the cards animate in once.
  const enteredFromAuth = Boolean(location.state?.entrance);

  const { data, hasNextPage, fetchNextPage, isPending, isFetchingNextPage } =
    useInfiniteQuery({
      ...feedQueryOptions,
      // Background refresh. It does not show a spinner.
      refetchInterval: POLL_INTERVAL_MS,
    });

  const observer = useRef();
  const lastPostElementRef = useCallback(
    (node) => {
      if (isFetchingNextPage) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasNextPage) {
            fetchNextPage();
          }
        },
        { rootMargin: "500px" }
      );
      if (node) observer.current.observe(node);
    },
    [isFetchingNextPage, hasNextPage, fetchNextPage]
  );

  const posts = data?.pages?.flat() ?? [];

  return (
    <div className="w-full min-h-screen py-8 px-4 flex flex-col items-center">
      <div className="w-full max-w-xl flex flex-col gap-6">
        {isPending && <FeedSkeleton count={2} />}
        {posts.map((post, index) => (
          <div
            key={post._id}
            className={enteredFromAuth ? "feed-enter" : undefined}
            style={enteredFromAuth ? { "--feed-i": Math.min(index, 8) } : undefined}
          >
            <FeedCard
              ref={index === posts.length - 1 ? lastPostElementRef : undefined}
              post={post}
            />
          </div>
        ))}
        {isFetchingNextPage && (
          <div className="flex justify-center p-4">
            <CircularProgress size={28} sx={{ color: "#38bdf8" }} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
