import { siteUrl } from "../../lib/site";
import {
  profile,
  projects,
  experience,
  education,
  facts,
  summary,
  skills,
  faq,
} from "../../lib/content";

// llms-full.txt: the complete public profile in one Markdown file, so an AI
// assistant can answer questions without crawling every page. It only repeats
// content that is already published on the site. /llms.txt is the short index.
export function GET() {
  const lines = [
    `# ${profile.name}`,
    "",
    `> ${summary}`,
    "",
    ...facts.map(([k, v]) => `- ${k}: ${v}`),
    `- Website: ${siteUrl}`,
    `- GitHub: ${profile.github}`,
    `- LinkedIn: ${profile.linkedin}`,
    `- Email: ${profile.email}`,
    "",
    "## Experience",
    "",
  ];
  for (const e of experience) {
    lines.push(`### ${e.role}, ${e.company} (${e.period})`, "");
    lines.push(...e.points.map((p) => `- ${p}`), "");
  }
  lines.push(
    "## Education and certifications",
    "",
    `- ${education.degree}, ${education.school} (${education.period}), ${education.grade}`,
    ...education.certifications.map(([name, by]) => `- ${name} (${by})`),
    "",
    "## Case studies",
    "",
  );
  for (const p of projects) {
    lines.push(
      `### ${p.name}: ${p.title}`,
      "",
      `URL: ${siteUrl}/projects/${p.slug}`,
      ...(p.repository ? [`Source code: ${p.repository}`] : []),
      ...(p.link ? [`Live: ${p.link}`] : []),
      "",
      p.summary,
      "",
      `Problem: ${p.problem}`,
      "",
      ...p.sections.flatMap(([title, body]) => [`- ${title}: ${body}`]),
      "",
      `Stack: ${p.stack.join(", ")}.`,
      ...(p.metrics.length
        ? [`Reported: ${p.metrics.map(([v, l]) => `${v} ${l}`).join("; ")}.`]
        : []),
      ...(p.caveat ? [`Caveat: ${p.caveat}`] : []),
      "",
    );
  }
  lines.push(
    "## Skills",
    "",
    ...skills.map(([area, list]) => `- ${area}: ${list}`),
    "",
    "## FAQ",
    "",
    ...faq.flatMap(({ q, a }) => [`### ${q}`, "", a, ""]),
  );
  return new Response(`${lines.join("\n")}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
