import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    if (typeof window !== "undefined") {
      const auth = window.localStorage.getItem("nashi.auth");
      throw redirect({ to: auth ? "/dashboard" : "/login" });
    }
    throw redirect({ to: "/login" });
  },
});
