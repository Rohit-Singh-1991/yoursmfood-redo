import { createFileRoute, redirect } from "@tanstack/react-router";

// This project only hosts the existing static site in public/.
// Keep the version query in sync with mobile layout releases so Android
// WebViews do not reuse a stale cached copy of the storefront.
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ href: "/index.html?v=mobile-grid-reference-cards-20260917e" });
  },
  component: () => null,
});
