// Builds the chatbot's knowledge chunks from the website content.
// Run from the repo root:   node chatbot/scripts/build-chunks.mjs
// Output: chatbot/chunks.json  (one chunk = one logical unit: a job, a project, a skill group...)
// Then paste the array into chatbot/worker/worker.js (const CHUNKS = ...) and deploy.
//
// Rule: only content that is VISIBLE on the website goes in. If it is not on the site,
// the bot must not know it.

import { writeFileSync } from "node:fs";
import { siteConfig as c } from "../../src/config.ts";

const SITE = "https://anjalipawar.com";
const chunks = [];
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const add = (id, source, url, text) =>
  chunks.push({ id, source, url: SITE + url, text: text.replace(/\s+/g, " ").trim() });

// --- Hero and headline numbers (hard-coded in src/pages/index.astro). Site title left out on purpose:
//     the bot kept repeating "Playwright Expert" from it.
add("profile", "About", "/#about",
  `${c.name}. Helping engineering teams own quality: QA leadership, agentic QA and test automation infrastructure, so they ship fast and still trust every release. ` +
  `Headline numbers on the site: 12+ years building quality; 95% test coverage built; regression cycle cut from 5 days to 10 hours after automation.`);

add("contact", "Contact", "/#contact",
  `Hiring for QA leadership, test automation or AI quality? ${c.name} is open to global and remote roles. ` +
  `Contact by email (${c.social.email}), LinkedIn (${c.social.linkedin}) or GitHub (${c.social.github}). A résumé can be requested by email.`);

// --- About: one chunk per paragraph ---
c.aboutMe.split("\n\n").forEach((p, i) => add(`about-${i + 1}`, "About", "/#about", p));

// --- Skills: one chunk per category ---
for (const g of c.skills) {
  add(`skills-${slugify(g.category)}`, "Expertise", "/#expertise", `Skills, ${g.category}: ${g.items.join(", ")}.`);
}

// --- Projects: one chunk per project ---
for (const p of c.projects) {
  add(`project-${slugify(p.name)}`, "Projects", "/#projects",
    `Project: ${p.name}${p.status ? ` (${p.status})` : ""}. ${p.description} Tech: ${p.skills.join(", ")}.` +
    (p.link ? ` Link: ${p.link}` : ""));
}

// --- Experience: one chunk per job (worded the way recruiters ask: "Anjali worked at ...") ---
for (const j of c.experience) {
  add(`experience-${slugify(j.company)}`, "Experience", "/#experience",
    `Experience: Anjali ${/present/i.test(j.dateRange) ? "works" : "worked"} at ${j.company} as ${j.title}, ${j.dateRange}. ${j.summary}` +
    (j.highlights?.length ? ` Highlights: ${j.highlights.join("; ")}.` : ""));
}

// --- Career summary: answers "which companies" in one place ---
add("career-summary", "Experience", "/#experience",
  "Companies Anjali has worked at (career history): " +
  c.experience.map((j) => `${j.company} as ${j.title} (${j.dateRange})`).join("; ") + ".");

// --- Certifications and education: separate, short chunks match short questions better ---
add("certifications", "Credentials", "/#credentials",
  "Certifications Anjali holds: " + c.certifications.map((x) => `${x.degree} (${x.school}, ${x.dateRange})`).join("; ") + ".");
add("education", "Credentials", "/#credentials",
  "Anjali's education (degree): " + c.education.map((e) => `${e.degree}, ${e.school}, ${e.dateRange}`).join("; ") + ".");

// --- Blog: one pointer chunk (posts are read on /blog) ---
add("blog", "Blog", "/blog/",
  `${c.name} writes short essays on how quality keeps up with AI: testing, QA leadership and AI quality. All posts are on the blog.`);

// --- Curated FAQ answers (every fact must already be on the site) ---
add("faq-ai-testing", "About", "/#about",
  "FAQ: What has Anjali done in AI testing? In the current Founding QA role, Anjali set the test strategy for AI features, including evaluating non-deterministic LLM output. " +
  "She also uses AI-assisted testing, with tools like Claude, Cursor, GitHub Copilot, Playwright MCP and TestRigor. " +
  "She has 2 years in AI testing: AI-assisted testing, and testing non-deterministic LLM output with Promptfoo, DeepEval and LLM-as-a-Judge.");
add("faq-playwright", "About", "/#about",
  "FAQ: What is Anjali's experience with Playwright? Anjali has 5 years of Playwright automation. " +
  "At EdCast she built 300+ Playwright scripts, and at Cornerstone OnDemand she took a manual-only QA function to full Playwright automation wired into CI/CD. " +
  "She also built a Playwright MCP Test Agent, and is currently integrating Playwright MCP into the automation framework.");
add("faq-years", "About", "/#about",
  "FAQ: How many years of experience does Anjali have? Anjali has 12+ years of experience in QA engineering, building quality into SaaS platforms.");
add("faq-languages", "Expertise", "/#expertise",
  "FAQ: Which programming languages does Anjali know? Does she know Python or JavaScript? Yes, Anjali knows Java, Python and JavaScript.");
add("faq-projects", "Projects", "/#projects",
  "FAQ: What projects has Anjali built? You can see all of Anjali's projects in the Projects section of this website. She is currently working on the AI Food & Fitness Companion project.");

writeFileSync(new URL("../chunks.json", import.meta.url), JSON.stringify(chunks, null, 2));
console.log(`Wrote ${chunks.length} chunks to chatbot/chunks.json`);
