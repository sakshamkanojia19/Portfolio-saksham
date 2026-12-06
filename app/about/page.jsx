import Image from "next/image";
import Link from "next/link";
import Timeline from "../../components/home/Timeline";
import Toolkit from "../../components/home/Toolkit";
import SectionHead from "../../components/SectionHead";
import { facts, faq as QA } from "../../lib/content";
import {
  metadata as pageMeta,
  jsonLd,
  siteUrl,
  RESUME,
} from "../../lib/site";
import BreadcrumbData from "../../components/BreadcrumbData";
export const metadata = pageMeta(
  "About — AI Engineer in Delhi",
  "Saksham Kanojia is a Delhi-based AI engineer building production GenAI: an ERP used by 500 employees, LLM audits for 250+ clients, and voice agents.",
  "/about",
);
export default function About() {
  return (
    <div className="container">
      <section className="about-heading page-heading" data-reveal>
        <div>
          <span className="eyebrow">About</span>
          <h1>
            Curious by default. <em>Engineer by practice.</em>
          </h1>
          <p>
            I’m Saksham, an AI engineer based in Delhi. I build production GenAI
            systems with FastAPI and React, spanning retrieval, agentic
            workflows, and real-time voice.
          </p>
          <p>
            At Digital Web Solutions I’m building the company’s in-house
            enterprise management system (ERP), used daily by 500 employees.
            I built the daily LLM audits that score the health of 250+ client
            accounts, and I’m building AI voice agents that hold calls in
            Hinglish and English.
          </p>
          <p>
            I like owning a problem through the whole journey: understanding the
            workflow, choosing the architecture, shipping, and making it better
            once people use it.
          </p>
          <div className="hero-actions">
            <a className="button primary" href={RESUME.pdf} target="_blank" rel="noopener noreferrer">
              View resume ↗
            </a>
            <a className="button ghost" href={RESUME.pdf} download={RESUME.pdfName}>
              Download PDF ↓
            </a>
            <Link className="button ghost" href="/work-with-me">
              Work with me
            </Link>
          </div>
          <p className="resume-formats">
            Need a Word file for an application form?{" "}
            <a href={RESUME.docx} download={RESUME.docxName}>Download .docx</a>
          </p>
        </div>
        <figure className="card portrait">
          <Image
            src="/portrait.webp"
            alt="Saksham Kanojia"
            width={400}
            height={500}
            preload
          />
          <figcaption>
            {facts.slice(1, 4).map(([k, v]) => (
              <span key={k}>
                <b>{k}</b> {v}
              </span>
            ))}
          </figcaption>
        </figure>
      </section>
      <section id="experience" className="section" aria-labelledby="exp-h">
        <SectionHead
          index="01"
          label="Experience"
          id="exp-h"
          title="Where the work happens."
        />
        <Timeline detailed />
      </section>
      <section id="toolkit" className="section" aria-labelledby="tool-h">
        <SectionHead
          index="02"
          label="Toolkit"
          id="tool-h"
          title="Tools, with a purpose."
        />
        <Toolkit />
      </section>
      <section className="section" aria-labelledby="profile-answers">
        <SectionHead
          index="03"
          label="Quick answers"
          id="profile-answers"
          title="Working with Saksham."
        />
        <dl className="qa">
          {QA.map(({ q, a, link: [href, label] }) => (
            <div key={q} data-reveal>
              <dt>{q}</dt>
              <dd>
                {a} <Link href={href}>{label} →</Link>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="card cta">
        <div>
          <h2>Let’s build something useful.</h2>
          <p>Roles, freelance projects, or a problem worth a conversation.</p>
        </div>
        <div className="hero-actions">
          <Link className="button primary" href="/work-with-me">
            Get in touch
          </Link>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            "@id": `${siteUrl}/about#page`,
            url: `${siteUrl}/about`,
            name: "About Saksham Kanojia — AI Engineer",
            mainEntity: { "@id": `${siteUrl}/#person` },
            isPartOf: { "@id": `${siteUrl}/#website` },
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: QA.map(({ q, a }) => ({
              "@type": "Question",
              name: q,
              acceptedAnswer: { "@type": "Answer", text: a },
            })),
          }),
        }}
      />
      <BreadcrumbData trail={[["About", "/about"]]} />
    </div>
  );
}
