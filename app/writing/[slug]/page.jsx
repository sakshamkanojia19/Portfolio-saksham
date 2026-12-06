import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { postPath, topicData } from "../../../lib/publication.mjs";
import { getPost, getPosts } from "../../../lib/posts";
import { getLikeCounts } from "../../../lib/likes";
import {
  dateLabel,
  readingTime,
  metadata as pageMeta,
  siteUrl,
  jsonLd,
} from "../../../lib/site";
import BreadcrumbData from "../../../components/BreadcrumbData";
import Markdown from "../../../components/Markdown";
import LikeButton from "../../../components/LikeButton";
import PostFooter, { neighbours } from "../../../components/PostFooter";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return {};
  return pageMeta(p.title, p.excerpt, `/writing/${slug}`, {
    type: "article",
    publishedTime: p.published_at,
    modifiedTime: p.updated_at,
    authors: ["Saksham Kanojia"],
    tags: p.tags,
  });
}
export default async function Article({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  if (post.kind === "note") permanentRedirect(postPath(post));
  const [likes, { posts }] = await Promise.all([
    getLikeCounts([post.id]),
    getPosts(),
  ]);
  const { newer, older } = neighbours(posts, post);
  const related = posts
    .filter((p) => p.id !== post.id)
    .sort(
      (a, b) =>
        Number(b.tags?.some((t) => post.tags?.includes(t))) -
        Number(a.tags?.some((t) => post.tags?.includes(t))),
    )
    .slice(0, 3);
  return (
    <div className="container">
      <article className="article-shell">
        <header className="page-heading article-heading">
          <Link className="back-link" href="/writing">
            All writing
          </Link>
          <h1>{post.title}</h1>
          <p>{post.excerpt}</p>
          <div className="article-byline">
            <img src="/portrait.webp" alt="" width="35" height="35" />
            <Link href="/about">Saksham Kanojia</Link>
            <span>·</span>
            <time dateTime={post.published_at}>
              {dateLabel(post.published_at)}
            </time>
            <span>· {readingTime(post.body)} min read</span>
          </div>
          <div className="tags">
            {post.tags.map((t) => (
              <span key={t}>#{t}</span>
            ))}
          </div>
        </header>
        <Markdown>{post.body}</Markdown>
        <div className="article-actions">
          <LikeButton
            id={post.id}
            initialCount={likes.counts[post.id] || 0}
            available={likes.available}
          />
        </div>
        <PostFooter post={post} newer={newer} older={older} />
        <section className="related-posts">
          <h2>
            {related.length
              ? "Keep exploring."
              : "See the work behind the words."}
          </h2>
          {related.map((p) => (
            <Link key={p.id} href={postPath(p)}>
              {p.title}
            </Link>
          ))}
          <Link href="/projects">Explore my project case studies</Link>
          <Link href="/work-with-me">
            Have a problem in this space? Let’s talk.
          </Link>
        </section>
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "@id": `${siteUrl}/writing/${post.slug}#article`,
            url: `${siteUrl}/writing/${post.slug}`,
            headline: post.title,
            description: post.excerpt,
            datePublished: post.published_at,
            dateModified: post.updated_at,
            wordCount: post.body.split(/\s+/).filter(Boolean).length,
            inLanguage: "en",
            ...topicData(post.tags),
            author: {
              "@type": "Person",
              "@id": `${siteUrl}/#person`,
              name: "Saksham Kanojia",
              url: `${siteUrl}/about`,
            },
            publisher: { "@id": `${siteUrl}/#person` },
            mainEntityOfPage: `${siteUrl}/writing/${post.slug}`,
            image: `${siteUrl}/opengraph-image`,
            isPartOf: { "@id": `${siteUrl}/#website` },
          }),
        }}
      />
      <BreadcrumbData
        trail={[
          ["Writing", "/writing"],
          [post.title, `/writing/${post.slug}`],
        ]}
      />
    </div>
  );
}
