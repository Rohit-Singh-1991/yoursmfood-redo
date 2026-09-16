import { createFileRoute, redirect } from "@tanstack/react-router";

// This project only hosts the existing static site in public/.
// "/" serves public/index.html verbatim.
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ href: "/index.html" });
  },
  component: () => null,
});
