import { breadcrumbs, jsonLd } from "../lib/site";

// BreadcrumbList structured data for search results. `trail` is
// [[name, path], ...] after Home; nothing visible is rendered.
export default function BreadcrumbData({ trail }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbs(trail)) }}
    />
  );
}
