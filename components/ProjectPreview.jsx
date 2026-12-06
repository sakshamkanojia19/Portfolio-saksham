import Image from "next/image";
import { projectPresentation } from "../lib/project-presentation";

// "collabdocs-v1.vercel.app" or "github.com/owner/repo": shown in the preview's
// address bar so each preview names the exact site it opens.
function displayUrl(href) {
  try {
    const url = new URL(href);
    return (url.host + url.pathname).replace(/\/$/, "");
  } catch {
    return href;
  }
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
      <path
        d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export default function ProjectPreview({ project, detailed = false }) {
  const info = projectPresentation[project.slug];
  if (!info) return null;
  // Cards open the live site when there is one, otherwise the source code.
  const openHref = !detailed && (project.link || project.repository);
  const openKind = project.link ? "live site" : "source code";
  const label = info.image ? "Live website preview" : "System overview";
  return (
    <figure className={`project-preview${detailed ? " project-preview-large" : ""}${openHref ? " project-preview-card" : ""}`}>
      {openHref && (
        <div className="preview-chrome">
          <span className="preview-dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="preview-url">{displayUrl(openHref)}</span>
          <span className="preview-label">{label}</span>
        </div>
      )}
      <div className="preview-media">
        {info.image ? (
          <div className="preview-image">
            <Image
              src={info.image}
              alt={info.alt}
              width={1440}
              height={960}
              sizes={detailed ? "(max-width: 800px) 100vw, 1120px" : "(max-width: 700px) 100vw, 560px"}
              // On a case-study page this is the largest above-the-fold image.
              preload={detailed}
            />
          </div>
        ) : (
          <div className="preview-diagram">
            <p className="preview-project">{project.name}</p>
            <p className="preview-focus">{info.focus}</p>
            <ol className="preview-flow" aria-label={`${project.name} processing sequence`}>
              {project.flow.map(step => <li key={step}>{step}</li>)}
            </ol>
            <span className="preview-stack">{project.stack.slice(0, 3).join(" / ")}</span>
          </div>
        )}
        {openHref && (
          // The link stretches over the whole preview; the eye badge marks it.
          <a
            className="preview-open"
            href={openHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${project.name} ${openKind} in a new tab`}
          >
            <span className="preview-eye">
              <EyeIcon />
              <span>{project.link ? "View live" : "View code"}</span>
            </span>
          </a>
        )}
      </div>
      {!openHref && (
        <figcaption>
          <span>{label}</span>
          {detailed && info.image && <a href={info.image} target="_blank" rel="noopener noreferrer">View full image</a>}
        </figcaption>
      )}
    </figure>
  );
}
