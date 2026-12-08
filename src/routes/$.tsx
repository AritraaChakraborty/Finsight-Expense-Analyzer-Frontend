import { createFileRoute } from "@tanstack/react-router";
import { NotFoundPage } from "@/components/finsight/site-layouts";

export const Route = createFileRoute("/$")({
  head: () => ({
    meta: [
      { title: "Page Not Found · FinSight AI" },
      { name: "description", content: "This FinSight AI address does not match a page." },
      { property: "og:title", content: "Page Not Found · FinSight AI" },
      { property: "og:description", content: "This FinSight AI address does not match a page." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NotFoundPage,
});