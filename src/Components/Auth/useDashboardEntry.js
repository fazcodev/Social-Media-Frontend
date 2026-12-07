import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { authActions } from "../../Store/Auth";
import {
  authPayload,
  completeSignIn,
  delay,
  firstName,
  transitionDuration,
} from "./authFlow";

// Hand-off from the sign-in or sign-up page to the dashboard. It stores the user,
// plays the greeting, loads the feed, then opens /home with entrance animations.
export const useDashboardEntry = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [transition, setTransition] = useState(null);

  const enter = async ({ user, origin, greeting }) => {
    dispatch(authActions.setAuthData(authPayload(user)));
    setTransition({ greeting, origin });
    await Promise.all([
      completeSignIn(queryClient, user),
      delay(transitionDuration()),
    ]);
    navigate("/home", { replace: true, state: { entrance: true } });
  };

  const cancel = () => setTransition(null);

  return { transition, enter, cancel };
};

const nameOrUsername = (user) => firstName(user.name) || user.username;

export const welcomeBackGreeting = (user) =>
  `Welcome back, ${nameOrUsername(user)}`;

export const welcomeGreeting = (user) => `Welcome, ${nameOrUsername(user)}`;
