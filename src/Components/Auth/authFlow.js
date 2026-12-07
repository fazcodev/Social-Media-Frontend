import axios from "axios";
import { apiUrl } from "../../Config/config";
import { prefetchFeed } from "../Home/feedQuery";
import { prefersReducedMotion } from "./authMotion";

export const ME_QUERY_KEY = ["auth", "me"];

// The sign-in transition lasts at least this long before the dashboard opens.
export const TRANSITION_MS = 850;
const REDUCED_TRANSITION_MS = 300;
// Longest wait for the feed before entering. The dashboard shows skeletons if it is still loading.
const FEED_WAIT_LIMIT_MS = 2500;

export const transitionDuration = () =>
  prefersReducedMotion() ? REDUCED_TRANSITION_MS : TRANSITION_MS;

export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const fetchMe = async () => {
  const res = await axios.get(`${apiUrl}/users/me`, { withCredentials: true });
  return res.data;
};

export const authPayload = (user) => ({
  name: user.name,
  email: user.email,
  username: user.username,
  avatarURL: user.avatarURL,
  id: user._id,
  ...(user.bio && { bio: user.bio }),
  age: user.age,
});

export const clearStoredUser = () => {
  ["username", "name", "id", "avatarURL"].forEach((key) =>
    localStorage.removeItem(key)
  );
};

export const firstName = (name) => (name || "").trim().split(/\s+/)[0] || "";

// Runs after a successful login or sign-up. The session user is already known,
// so /users/me is not called again, and the feed loads while the transition plays.
export const completeSignIn = (queryClient, user) => {
  // Drop cached data from any earlier session so the new user never sees it.
  queryClient.clear();
  queryClient.setQueryData(ME_QUERY_KEY, user);
  return Promise.race([
    prefetchFeed(queryClient),
    delay(FEED_WAIT_LIMIT_MS),
  ]);
};
