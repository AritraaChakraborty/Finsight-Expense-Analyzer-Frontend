import { createFileRoute } from "@tanstack/react-router";
import { NotFoundPage } from "@/components/finsight/site-layouts";

export const Route = createFileRoute("/404")({
  head: () => ({
    meta: [
      { title: "404 Preview · FinSight AI" },
      { name: "description", content: "Preview the FinSight AI missing-page screen." },
      { property: "og:title", content: "404 Preview · FinSight AI" },
      { property: "og:description", content: "The FinSight AI missing-page screen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NotFoundPage,
});