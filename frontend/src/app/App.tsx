import { RouterProvider } from "@tanstack/react-router";
import { router } from "./router";
import { useAuth } from "../features/auth/hooks";

export default function App() {
  const auth = useAuth();
  return <RouterProvider router={router} context={{ auth }} />;
}
