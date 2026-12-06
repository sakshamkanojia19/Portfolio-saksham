import test from "node:test";
import assert from "node:assert/strict";
import {
  metadata,
  breadcrumbs,
  siteUrl,
  OG_DEFAULTS,
  RSS_ALTERNATE,
} from "../lib/site.js";
import { faq, summary, experience } from "../lib/content.js";

test("page metadata keeps the shared OG image, site name, locale, and RSS link", () => {
  const m = metadata("About", "Who I am.", "/about");
  assert.equal(m.openGraph.title, "About");
  assert.equal(m.openGraph.url, "/about");
  assert.deepEqual(m.openGraph.images, OG_DEFAULTS.images);
  assert.equal(m.openGraph.siteName, "Saksham Kanojia");
  assert.equal(m.openGraph.locale, "en_IN");
  assert.equal(m.alternates.canonical, "/about");
  assert.deepEqual(m.alternates.types, RSS_ALTERNATE);
});

test("article metadata can override Open Graph fields without losing defaults", () => {
  const m = metadata("Post", "Text.", "/posts/x", {
    type: "article",
    images: ["/posts/x/opengraph-image"],
  });
  assert.equal(m.openGraph.type, "article");
  assert.deepEqual(m.openGraph.images, ["/posts/x/opengraph-image"]);
  assert.equal(m.openGraph.siteName, "Saksham Kanojia");
});

test("breadcrumbs start at Home and use absolute URLs", () => {
  const b = breadcrumbs([["Projects", "/projects"], ["Nexus", "/projects/nexus"]]);
  assert.equal(b["@type"], "BreadcrumbList");
  assert.deepEqual(
    b.itemListElement.map((i) => [i.position, i.name, i.item]),
    [
      [1, "Home", siteUrl],
      [2, "Projects", `${siteUrl}/projects`],
      [3, "Nexus", `${siteUrl}/projects/nexus`],
    ],
  );
});

test("public profile copy matches the final resume and avoids retired claims", () => {
  const text = JSON.stringify({ faq, summary, experience });
  assert.match(text, /500 employees/);
  assert.match(text, /250\+ clients/);
  assert.match(text, /enterprise management system \(ERP\)/);
  // Retired with the old resume, or not to be published.
  assert.doesNotMatch(text, /60%|5\+ internal SaaS|Compazio|replacing Fathom|\bCRM system\b/i);
});
