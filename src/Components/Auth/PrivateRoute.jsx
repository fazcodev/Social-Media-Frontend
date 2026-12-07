import { useEffect } from "react";
import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authActions } from "../../Store/Auth";
import { prefetchFeed } from "../Home/feedQuery";
import { DashboardSkeleton } from "../UI/DashboardSkeleton";
import {
  ME_QUERY_KEY,
  authPayload,
  clearStoredUser,
  fetchMe,
} from "./authFlow";

const PrivateRoute = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const queryClient = useQueryClient();
  // A username in localStorage means a session may exist. /users/me confirms it.
  const hasSession = Boolean(localStorage.getItem("username"));

  const meQuery = useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: fetchMe,
    enabled: hasSession,
    retry: false,
    staleTime: 60 * 1000,
  });

  // Load the feed at the same time as the session check, not after it.
  useEffect(() => {
    if (hasSession) prefetchFeed(queryClient);
  }, [hasSession, queryClient]);

  useEffect(() => {
    if (meQuery.data) dispatch(authActions.setAuthData(authPayload(meQuery.data)));
  }, [meQuery.data, dispatch]);

  useEffect(() => {
    if (meQuery.isError) clearStoredUser();
  }, [meQuery.isError]);

  if (!hasSession || meQuery.isError) {
    return <Navigate to="/signin" replace />;
  }

  if (meQuery.isPending) {
    return <DashboardSkeleton />;
  }

  // Redirect "/" to "/home" for authenticated users
  if (location.pathname === "/") {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
};

export default PrivateRoute;
