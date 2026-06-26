const DEFAULT_HASHTAGS = ["opensource", "github", "devtools", "buildinpublic", "saas"];
const MAX_BODY = 150;

export const DEFAULT_PACK = {
  title: "10 GitHub repos that feel too useful to be free",
  subtitle: "Open-source tools that replace expensive workflows",
  angle: "free open-source alternatives",
  callToAction: "Save this list and star the tools you use.",
  creator: "RepoReel Studio"
};

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function normalizeProject(project = {}, index = 0) {
  const name = clean(project.name) || `Repo ${index + 1}`;
  const category = clean(project.category) || "Developer tool";
  const paidAlternative = clean(project.paidAlternative || project.alternative) || "paid SaaS";
  const hook =
    clean(project.hook) ||
    `${name} gives builders an open-source option for ${category.toLowerCase()}.`;
  const priceNote = clean(project.priceNote || project.savings);
  const proof = clean(project.proof || project.sourceNote);
  const repo = cleanUrl(project.repo || project.repository || project.github);
  const homepage = cleanUrl(project.homepage || project.website);
  const visualHint = clean(project.visualHint) || `${category} interface with the ${name} project identity`;
  const tags = Array.isArray(project.tags) ? project.tags.map(clean).filter(Boolean).slice(0, 6) : [];

  return {
    id: slugify(`${name}-${index + 1}`),
    rank: index + 1,
    name,
    category,
    paidAlternative,
    hook: trimSentence(hook, MAX_BODY),
    priceNote,
    proof,
    repo,
    homepage,
    visualHint,
    tags
  };
}

export function buildDeck(options = {}) {
  const pack = { ...DEFAULT_PACK, ...options };
  const projects = (options.projects || []).map(normalizeProject);
  const slides = [
    buildCoverSlide(pack, projects),
    ...projects.map((project) => buildProjectSlide(project, pack)),
    buildOutroSlide(pack, projects)
  ];

  return {
    meta: {
      title: pack.title,
      subtitle: pack.subtitle,
      angle: pack.angle,
      generatedAt: new Date().toISOString(),
      totalSlides: slides.length,
      totalProjects: projects.length
    },
    projects,
    slides,
    warnings: auditProjects(projects),
    caption: generateCaption(projects, pack),
    shortsScript: generateShortsScript(projects, pack),
    shotList: generateShotList(projects, pack),
    checklist: generateChecklist(projects)
  };
}

export function auditProjects(projects) {
  const warnings = [];

  projects.forEach((project) => {
    if (!project.repo && !project.homepage) {
      warnings.push({
        project: project.name,
        level: "high",
        message: "Add a repo or homepage link before posting."
      });
    }

    if (project.priceNote && !project.proof) {
      warnings.push({
        project: project.name,
        level: "medium",
        message: "Pricing or savings claim needs a source note."
      });
    }

    if (project.hook.length > MAX_BODY) {
      warnings.push({
        project: project.name,
        level: "low",
        message: "Hook is long for a mobile carousel slide."
      });
    }
  });

  return warnings;
}

export function generateCaption(projects, pack = DEFAULT_PACK) {
  const top = projects.slice(0, 10);
  const lines = [
    pack.title,
    "",
    "Useful open-source projects worth knowing:"
  ];

  top.forEach((project) => {
    lines.push(`${project.rank}. ${project.name} - ${project.category}`);
  });

  lines.push("");
  lines.push(pack.callToAction || DEFAULT_PACK.callToAction);
  lines.push("");
  lines.push(DEFAULT_HASHTAGS.map((tag) => `#${tag}`).join(" "));
  return lines.join("\n");
}

export function generateShortsScript(projects, pack = DEFAULT_PACK) {
  const selected = projects.slice(0, 10);
  const segmentSeconds = selected.length > 0 ? Math.max(4, Math.floor(46 / selected.length)) : 5;
  let cursor = 0;
  const lines = [
    `${formatTimestamp(cursor)} Hook: ${pack.title}.`,
    `${formatTimestamp((cursor += 4))} Promise: ${pack.subtitle}.`
  ];

  selected.forEach((project) => {
    lines.push(
      `${formatTimestamp((cursor += segmentSeconds))} ${project.rank}. ${project.name}: ${project.hook}`
    );
  });

  lines.push(`${formatTimestamp((cursor += 5))} Close: ${pack.callToAction || DEFAULT_PACK.callToAction}`);
  return lines.join("\n");
}

export function generateShotList(projects, pack = DEFAULT_PACK) {
  const shots = [
    {
      label: "Cover",
      direction: `Bold title card: ${pack.title}`
    }
  ];

  projects.slice(0, 10).forEach((project) => {
    shots.push({
      label: project.name,
      direction: `Show ${project.visualHint}. Overlay the repo name, category, and one verified benefit.`
    });
  });

  shots.push({
    label: "Close",
    direction: "Show the full repo list, call to action, and profile handle."
  });

  return shots;
}

export function generateChecklist(projects) {
  return [
    "Open each repo and confirm it is active enough for the claim.",
    "Verify any pricing comparison from the official pricing page.",
    "Use original screenshots or generated mockups you have rights to publish.",
    "Keep the caption factual and avoid promising impossible savings.",
    `Export ${projects.length + 2} slides and record a 45-60 second voiceover.`
  ];
}

export function createHtmlExport(deck) {
  const slides = deck.slides
    .map(
      (slide) => `
        <section class="export-slide ${escapeHtml(slide.type)}">
          <p class="kicker">${escapeHtml(slide.kicker)}</p>
          <h1>${escapeHtml(slide.title)}</h1>
          <p class="body">${escapeHtml(slide.body)}</p>
          <p class="footer">${escapeHtml(slide.footer)}</p>
        </section>`
    )
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(deck.meta.title)}</title>
  <style>
    body { margin: 0; font-family: Inter, Arial, sans-serif; background: #0c1017; color: #f7fbff; }
    main { display: grid; gap: 28px; padding: 28px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
    .export-slide { aspect-ratio: 4 / 5; border: 1px solid #283445; border-radius: 18px; padding: 34px; background: linear-gradient(145deg, #0f1520, #111c24 52%, #1c1f16); display: flex; flex-direction: column; justify-content: space-between; }
    .kicker { color: #7ce7d1; text-transform: uppercase; letter-spacing: .08em; font-size: 13px; }
    h1 { font-size: clamp(32px, 7vw, 58px); line-height: .95; margin: 0; letter-spacing: 0; }
    .body { font-size: 19px; line-height: 1.45; color: #d8e4ed; }
    .footer { color: #ffd166; font-size: 14px; }
  </style>
</head>
<body>
  <main>${slides}</main>
</body>
</html>`;
}

function buildCoverSlide(pack, projects) {
  return {
    id: "cover",
    type: "cover",
    kicker: pack.creator || DEFAULT_PACK.creator,
    title: pack.title,
    body: `${projects.length} repos. ${pack.subtitle}.`,
    footer: "Swipe-ready carousel"
  };
}

function buildProjectSlide(project, pack) {
  const comparison = project.priceNote
    ? `${project.paidAlternative}: ${project.priceNote}`
    : `Alternative to ${project.paidAlternative}`;

  return {
    id: project.id,
    type: "project",
    kicker: `${project.rank}. ${project.category}`,
    title: project.name,
    body: `${project.hook} ${comparison}`.trim(),
    footer: project.repo || project.homepage || pack.callToAction,
    project
  };
}

function buildOutroSlide(pack, projects) {
  return {
    id: "outro",
    type: "outro",
    kicker: "Launch pack",
    title: "Want the template?",
    body: `Export the caption, Shorts script, and ${projects.length + 2} carousel slides from one local-first tool.`,
    footer: pack.callToAction || DEFAULT_PACK.callToAction
  };
}

function clean(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function cleanUrl(value) {
  const url = clean(value);
  if (!url) return "";
  try {
    return new URL(url).toString().replace(/\/$/, "");
  } catch {
    return url;
  }
}

function trimSentence(value, max) {
  const cleanValue = clean(value);
  if (cleanValue.length <= max) return cleanValue;
  return `${cleanValue.slice(0, max - 3).trim()}...`;
}

function formatTimestamp(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remaining = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${remaining}`;
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
