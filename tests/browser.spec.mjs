import { test, expect } from "@playwright/test";
test("public routes render, navigation works, and metadata exists without client JavaScript", async ({
  page,
  request,
}) => {
  // This check visits 14 routes and captures a full case study on a cold server.
  test.setTimeout(60000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const path of [
    "/",
    "/projects",
    "/projects/nexus",
    "/projects/collabdocs",
    "/projects/lead-intelligence-agent",
    "/projects/medical-rag-chatbot",
    "/about",
    "/work-with-me",
    "/writing",
    "/posts",
    "/subscribe",
    "/privacy",
    "/login",
  ]) {
    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main")).toBeVisible();
    if (path === "/projects/nexus") {
      await page.screenshot({ path: "test-results/case-study.png", fullPage: true });
    }
  }
  const html = await (await request.get("/projects/nexus")).text();
  expect(html).toContain("Endpointing that considers the sentence");
  expect(html).toContain("My contribution");
  expect(html).toContain("Key decision");
  expect(html).toContain("How it fits together");
  const canonical = html.match(/rel="canonical" href="([^"]+)"/);
  expect(canonical).not.toBeNull();
  expect(new URL(canonical[1]).pathname).toBe("/projects/nexus");
  expect(html).toContain("application/ld+json");
  expect(errors).toEqual([]);
});
test("desktop and mobile layout, theme, and menu", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".hero").getByRole("link", { name: "Get in touch" })).toHaveAttribute("href", "/work-with-me");
  const sections = await page.locator(".home > section").evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-labelledby")));
  expect(sections).toEqual(["hero-heading", "systems-heading", "exp-heading", "notebook-heading", "cta-heading"]);
  const darkBand = await page.locator(".writing-band").evaluate(node => getComputedStyle(node).backgroundColor);
  expect(darkBand).toBe("rgb(238, 240, 242)");
  await page.locator("#systems").scrollIntoViewIfNeeded();
  await expect(page.locator(".project").first()).toBeVisible();
  const cards = await page.locator(".project").evaluateAll(nodes => nodes.map(node => {
    const rect = node.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  }));
  expect(cards).toHaveLength(4);
  await expect(page.locator(".project-preview")).toHaveCount(4);
  await expect.poll(() => page.locator(".project-preview img").evaluateAll(images =>
    images.length === 2 && images.every(img => img.complete && img.naturalWidth > 0)
  )).toBe(true);
  expect(Math.abs(cards[0].width - cards[1].width)).toBeLessThan(1);
  expect(Math.abs(cards[0].height - cards[1].height)).toBeLessThan(1);
  // Reveal every section before capturing a full-page visual review.
  await page.locator(".home > .section").evaluateAll(async nodes => {
    for (const node of nodes) {
      node.scrollIntoView({ behavior: "instant", block: "center" });
      await new Promise(resolve => setTimeout(resolve, 180));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForTimeout(800);
  await page.screenshot({
    path: "test-results/home-desktop.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect.poll(() => page.locator(".writing-band").evaluate(node => getComputedStyle(node).backgroundColor)).toBe("rgb(24, 26, 29)");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.locator("[data-reveal]").evaluateAll(async nodes => {
    for (const node of nodes) {
      node.scrollIntoView({ behavior: "instant", block: "center" });
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForTimeout(800);
  await page.screenshot({
    path: "test-results/home-light.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  for (const width of [390, 320, 768]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of [
      "/",
      "/projects",
      "/projects/nexus",
      "/about",
      "/work-with-me",
      "/writing",
      "/posts",
      "/subscribe",
    ]) {
      await page.goto(path);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("[data-reveal]").evaluateAll(async nodes => {
    for (const node of nodes) {
      node.scrollIntoView({ behavior: "instant", block: "center" });
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForTimeout(800);
  await page.screenshot({
    path: "test-results/home-mobile.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Projects", exact: true })
    .click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(
    page.getByRole("button", { name: "Menu", exact: true }),
  ).toHaveAttribute("aria-expanded", "false");
});
test("SEO endpoints, old redirects, resume, and missing pages", async ({
  request,
}) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain("/projects/nexus");
  expect(await sitemap.text()).not.toContain("/admin");
  const feed = await request.get("/feed.xml");
  expect(feed.status()).toBe(200);
  expect(feed.headers()["content-type"]).toContain("application/rss+xml");
  expect((await request.get("/opengraph-image")).status()).toBe(200);
  expect((await request.get("/resume.docx")).status()).toBe(200);
  const resumePdf = await request.get("/resume.pdf");
  expect(resumePdf.status()).toBe(200);
  expect(resumePdf.headers()["content-type"]).toContain("application/pdf");
  const old = await request.get("/skills", { maxRedirects: 0 });
  expect(old.status()).toBe(308);
  expect(old.headers().location).toBe("/about#toolkit");
  const contact = await request.get("/contact", { maxRedirects: 0 });
  expect(contact.status()).toBe(308);
  expect(contact.headers().location).toBe("/work-with-me");
  expect(await sitemap.text()).not.toContain("/contact");
  const llms = await request.get("/llms.txt");
  expect(llms.status()).toBe(200);
  expect(await llms.text()).toContain("## FAQ");
  const full = await request.get("/llms-full.txt");
  expect(full.status()).toBe(200);
  expect(full.headers()["content-type"]).toContain("text/plain");
  expect(await full.text()).toContain("Endpointing that considers the sentence");
  // Inner pages keep the layout's OG image, site name, and RSS link even
  // though they set their own Open Graph title (Next merges shallowly).
  for (const path of ["/about", "/projects/nexus", "/work-with-me"]) {
    const html = await (await request.get(path)).text();
    expect(html, path).toMatch(/property="og:image"/);
    expect(html, path).toMatch(/property="og:site_name" content="Saksham Kanojia"/);
    expect(html, path).toMatch(/type="application\/rss\+xml"/);
    expect(html, path).toContain('"@type":"BreadcrumbList"');
  }
  expect((await request.get("/does-not-exist")).status()).toBe(404);
  expect((await request.get("/writing/unpublished")).status()).toBe(404);
  expect((await request.get("/posts/unpublished")).status()).toBe(404);
});
test("follow updates explains RSS without exposing the private composer", async ({
  page,
}) => {
  await page.goto("/posts");
  await page
    .getByRole("navigation", { name: "Browse publications" })
    .getByRole("link", { name: "Follow updates" })
    .click();
  await expect(page).toHaveURL(/\/subscribe$/);
  await expect(
    page.getByRole("heading", { name: "What is RSS?" }),
  ).toBeVisible();
  await expect(page.getByLabel("RSS feed URL")).toHaveValue(/\/feed.xml$/);
  await expect(
    page.getByRole("link", { name: "View raw RSS XML" }),
  ).toHaveAttribute("href", "/feed.xml");
  await expect(page.getByText("Publishing your own updates?")).toHaveCount(0);
  await expect(page.locator('a[href^="/admin"]')).toHaveCount(0);
  await expect(page.locator(".quick-composer")).toHaveCount(0);
});
// Supabase is legitimately named on public pages (privacy notice, project
// write-ups, toolkit), so public checks target setup-specific phrases only.
const SETUP_LEAKS = [
  /\.env/i,
  /migration/i,
  /ADMIN_EMAIL/,
  /SQL editor/i,
  /service[- ]role/i,
  /Supabase settings/i,
  /Ready when you are/i,
  /Author sign-in/i,
  /publishing desk/i,
];
test("public pages never link to or describe the private publishing area", async ({
  request,
}) => {
  for (const path of [
    "/",
    "/projects",
    "/projects/nexus",
    "/about",
    "/work-with-me",
    "/writing",
    "/posts",
    "/subscribe",
    "/privacy",
    "/login",
    "/does-not-exist",
  ]) {
    const html = await (await request.get(path)).text();
    expect(html, path).not.toMatch(/href="\/admin/);
    // Inspect only rendered text, not the serialized RSC payload or scripts.
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<[^>]+>/g, " ");
    for (const leak of SETUP_LEAKS) expect(text, `${path} ${leak}`).not.toMatch(leak);
  }
  const login = await (await request.get("/login")).text();
  expect(login).not.toMatch(/Publishing is restricted/i);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).not.toContain("/admin");
});
test("direct /admin access is a generic 404 or a sign-in redirect, never setup help", async ({
  request,
}) => {
  const response = await request.get("/admin", { maxRedirects: 0 });
  if (response.status() === 404) {
    // Unconfigured build: must be indistinguishable from any missing page.
    const html = await response.text();
    const generic = await (await request.get("/does-not-exist")).text();
    const heading = (h) => h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1];
    expect(heading(html)).toBeTruthy();
    expect(heading(html)).toBe(heading(generic));
    // No dashboard bundles: the same scripts as any unknown URL.
    const scripts = (h) =>
      [...new Set(h.match(/\/_next\/static\/[^"'\s\\]+\.js/g))].sort();
    expect(scripts(html)).toEqual(scripts(generic));
    expect(html).toMatch(/<meta name="robots" content="noindex/);
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<[^>]+>/g, " ");
    for (const leak of [...SETUP_LEAKS, /supabase/i]) expect(text).not.toMatch(leak);
  } else {
    // Configured build, signed out: sign-in is required.
    expect(response.status()).toBe(307);
    expect(response.headers().location).toMatch(
      /\/login\?next=(\/|%2F)admin$/,
    );
  }
});
