import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  auditProjects,
  buildDeck,
  createHtmlExport,
  generateCaption,
  generateShortsScript,
  normalizeProject
} from "../public/generator.mjs";

const sample = JSON.parse(await readFile(new URL("../public/examples.json", import.meta.url), "utf8"));

test("buildDeck creates a cover, one slide per project, and an outro", () => {
  const deck = buildDeck(sample);
  assert.equal(deck.slides.length, sample.projects.length + 2);
  assert.equal(deck.slides[0].type, "cover");
  assert.equal(deck.slides.at(-1).type, "outro");
  assert.equal(deck.projects[0].rank, 1);
});

test("normalizeProject trims long hooks for mobile slides", () => {
  const project = normalizeProject({
    name: "Long",
    hook: "x".repeat(250),
    category: "Testing",
    repo: "https://github.com/example/long"
  });
  assert.ok(project.hook.length <= 150);
  assert.equal(project.name, "Long");
});

test("auditProjects flags missing sources and unsourced pricing claims", () => {
  const warnings = auditProjects([
    normalizeProject({
      name: "Unsourced",
      hook: "A useful thing.",
      priceNote: "$20 per month replacement"
    })
  ]);
  assert.equal(warnings.length, 2);
  assert.ok(warnings.some((warning) => warning.level === "high"));
});

test("caption and shorts script include ranked projects", () => {
  const projects = sample.projects.slice(0, 3).map(normalizeProject);
  const caption = generateCaption(projects, sample);
  const script = generateShortsScript(projects, sample);
  assert.match(caption, /1\. yt-dlp/);
  assert.match(caption, /#opensource/);
  assert.match(script, /0:00 Hook/);
  assert.match(script, /3\. Fooocus/);
});

test("HTML export escapes slide text", () => {
  const deck = buildDeck({
    title: "<script>",
    projects: [
      {
        name: "A < B",
        hook: "Safe export",
        repo: "https://github.com/example/a"
      }
    ]
  });
  const html = createHtmlExport(deck);
  assert.ok(!html.includes("<script></h1>"));
  assert.match(html, /&lt;script&gt;/);
});
