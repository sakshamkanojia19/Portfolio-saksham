export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://saksham-kanojia.vercel.app"
).replace(/\/$/, "");
// Next.js merges metadata shallowly: a page that sets `openGraph` or
// `alternates` replaces the layout's whole object. These shared defaults are
// spread into every page so the OG image, site name, locale, and RSS link
// survive on inner pages.
export const RSS_ALTERNATE = { "application/rss+xml": "/feed.xml" };
// The resume is served from /public, so it is up whenever the site is. The PDF
// opens in the browser's viewer; `download` names saved copies properly.
export const RESUME = {
  pdf: "/resume.pdf",
  docx: "/resume.docx",
  pdfName: "Saksham-Kanojia-AI-Engineer-Resume.pdf",
  docxName: "Saksham-Kanojia-AI-Engineer-Resume.docx",
};
export const OG_DEFAULTS = {
  type: "website",
  locale: "en_IN",
  siteName: "Saksham Kanojia",
  images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
};
// `og` overrides or extends Open Graph fields (e.g. type "article", images).
export function metadata(title, description, path = "/", og = {}) {
  return {
    title,
    description,
    alternates: { canonical: path, types: RSS_ALTERNATE },
    openGraph: { ...OG_DEFAULTS, title, description, url: path, ...og },
    twitter: { card: "summary_large_image", title, description },
  };
}
// BreadcrumbList structured data. `trail` is [[name, path], ...] after Home.
export function breadcrumbs(trail) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"], ...trail].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${siteUrl}${path === "/" ? "" : path}`,
    })),
  };
}
export function jsonLd(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
export function dateLabel(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}
export function readingTime(text = "") {
  return Math.max(1, Math.ceil(text.split(/\s+/).length / 220));
}
