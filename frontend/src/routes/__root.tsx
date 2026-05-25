import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import type { User } from "../features/users/types";

interface RouterContext {
  auth: {
    isAuthenticated: boolean;
    user: User | null;
  };
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => <Outlet />,
});
