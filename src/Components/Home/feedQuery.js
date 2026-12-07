import axios from "axios";
import { apiUrl } from "../../Config/config";

export const FEED_PAGE_SIZE = 5;

export const fetchFeedPage = async ({ pageParam = 0 }) => {
  const res = await axios.get(`${apiUrl}/feeds`, {
    params: { skip: pageParam * FEED_PAGE_SIZE, limit: FEED_PAGE_SIZE },
    withCredentials: true,
  });
  return res.data;
};

// Shared by the dashboard and the sign-in flow, so a prefetched feed is the
// exact cache entry the dashboard reads.
export const feedQueryOptions = {
  queryKey: ["feed"],
  queryFn: fetchFeedPage,
  initialPageParam: 0,
  getNextPageParam: (lastPage, pages) => {
    if (lastPage.length < FEED_PAGE_SIZE) return null;
    return pages.length;
  },
};

export const prefetchFeed = (queryClient) =>
  queryClient.prefetchInfiniteQuery(feedQueryOptions);
