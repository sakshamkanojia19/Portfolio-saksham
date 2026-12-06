import { siteUrl } from "../lib/site";
import { projects } from "../lib/content";
import { getPosts } from "../lib/posts";
import { postPath } from "../lib/publication.mjs";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  // If the database is unreachable, still serve the static pages instead of
  // failing the whole sitemap; posts reappear on the next successful fetch.
  const { posts } = await getPosts();
  return [
    ...[
      "/",
      "/projects",
      "/writing",
      "/posts",
      "/subscribe",
      "/about",
      "/work-with-me",
      "/privacy",
    ].map((path) => ({
      url: `${siteUrl}${path}`,
      changeFrequency: ["/writing", "/posts"].includes(path)
        ? "weekly"
        : "monthly",
      priority: path === "/" ? 1 : 0.7,
    })),
    ...projects.map((p) => ({
      url: `${siteUrl}/projects/${p.slug}`,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
    ...(posts || []).map((p) => ({
      url: `${siteUrl}${postPath(p)}`,
      lastModified: new Date(p.updated_at),
      changeFrequency: "monthly",
      priority: 0.8,
    })),
  ];
}
