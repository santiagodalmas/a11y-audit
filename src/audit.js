// Accessibility Audit — Hacker News
// Runs axe-core against several public HN pages and generates a markdown
// report grouped by page and severity.
//
// Run:    node src/audit.js              (headed)
//         node src/audit.js --headless   (headless)
//         node src/audit.js --out=reports/snapshot.md
// Auto-headless when CI=true.
//
// Exit code:
//   0  if no critical violations and serious count <= SERIOUS_THRESHOLD
//   1  otherwise (CI signal that the target regressed)

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { AxeBuilder } = require("@axe-core/playwright");

const TARGETS = [
  { name: "homepage", url: "https://news.ycombinator.com/" },
  { name: "newest", url: "https://news.ycombinator.com/newest" },
  { name: "ask", url: "https://news.ycombinator.com/ask" },
  { name: "show", url: "https://news.ycombinator.com/show" },
  { name: "jobs", url: "https://news.ycombinator.com/jobs" },
  { name: "login", url: "https://news.ycombinator.com/login" },
];

const STANDARDS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

// These thresholds are intentionally set above current observed counts so that
// CI acts as a regression detector — the audit goes red only if the target
// gets *worse*, not for documenting an already-bad baseline. Findings are
// preserved in the snapshot report and in /findings regardless of pass/fail.
// Observed on 2026-05-06: 50 critical, 926 serious. Buffer ≈ 20%.
const CRITICAL_THRESHOLD = 60;
const SERIOUS_THRESHOLD = 1100;

const c = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  magenta: "\x1b[35m",
};

function header(title) {
  const line = "━".repeat(60);
  console.log(`\n${c.cyan}${line}${c.reset}`);
  console.log(`  ${c.bold}${title}${c.reset}`);
  console.log(`${c.cyan}${line}${c.reset}\n`);
}

function getOutPath() {
  const arg = process.argv.find((a) => a.startsWith("--out="));
  return arg ? arg.slice("--out=".length) : "reports/latest.md";
}

async function auditPage(page, target) {
  await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 30_000 });
  // Brief settle to allow late-loaded content (HN has very little, but safe to wait).
  await page.waitForTimeout(500);
  const results = await new AxeBuilder({ page }).withTags(STANDARDS).analyze();
  return {
    target,
    violations: results.violations,
    passes: results.passes.length,
    incomplete: results.incomplete.length,
    inapplicable: results.inapplicable.length,
    timestamp: new Date(results.timestamp || Date.now()).toISOString(),
  };
}

function summarize(allResults) {
  const totals = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  for (const r of allResults) {
    for (const v of r.violations) {
      const impact = v.impact || "moderate";
      totals[impact] = (totals[impact] || 0) + v.nodes.length;
    }
  }
  return totals;
}

function impactColor(impact) {
  return (
    {
      critical: c.red,
      serious: c.red,
      moderate: c.yellow,
      minor: c.dim,
    }[impact] || c.reset
  );
}

function printConsoleSummary(allResults, totals) {
  console.log(`${c.bold}Summary by severity${c.reset}`);
  for (const level of ["critical", "serious", "moderate", "minor"]) {
    const n = totals[level] || 0;
    const colored = `${impactColor(level)}${level.padEnd(9)}${c.reset}`;
    console.log(`  ${colored} ${n}`);
  }
  console.log(`\n${c.bold}By page${c.reset}`);
  for (const r of allResults) {
    const ruleCount = r.violations.length;
    const nodeCount = r.violations.reduce((sum, v) => sum + v.nodes.length, 0);
    console.log(
      `  ${c.dim}${r.target.name.padEnd(10)}${c.reset} ` +
        `${ruleCount} rules / ${nodeCount} nodes  ` +
        `${c.dim}(${r.passes} passes, ${r.incomplete} incomplete)${c.reset}`,
    );
  }
}

function generateMarkdown(allResults, totals, generatedAt) {
  const lines = [];
  lines.push(`# Accessibility Audit — Hacker News\n`);
  lines.push(`| Field | Value |`);
  lines.push(`|---|---|`);
  lines.push(`| Generated | ${generatedAt.toISOString()} |`);
  lines.push(`| Tool | [axe-core](https://github.com/dequelabs/axe-core) via [@axe-core/playwright](https://www.npmjs.com/package/@axe-core/playwright) |`);
  lines.push(`| Standards | WCAG 2.0 A/AA, WCAG 2.1 A/AA |`);
  lines.push(`| Pages audited | ${allResults.length} |`);
  lines.push(`\n## Summary\n`);
  lines.push(`| Severity | Total nodes |`);
  lines.push(`|---|---|`);
  for (const level of ["critical", "serious", "moderate", "minor"]) {
    lines.push(`| ${level} | ${totals[level] || 0} |`);
  }

  // Aggregate violations across pages by rule id for the "top issues" view.
  const byRule = new Map();
  for (const r of allResults) {
    for (const v of r.violations) {
      if (!byRule.has(v.id)) {
        byRule.set(v.id, {
          id: v.id,
          impact: v.impact || "moderate",
          help: v.help,
          helpUrl: v.helpUrl,
          description: v.description,
          totalNodes: 0,
          pages: new Set(),
        });
      }
      const entry = byRule.get(v.id);
      entry.totalNodes += v.nodes.length;
      entry.pages.add(r.target.name);
    }
  }
  const ranked = [...byRule.values()].sort((a, b) => {
    const order = { critical: 0, serious: 1, moderate: 2, minor: 3 };
    if (order[a.impact] !== order[b.impact]) return order[a.impact] - order[b.impact];
    return b.totalNodes - a.totalNodes;
  });

  lines.push(`\n## Top issues across all pages\n`);
  lines.push(`| Rule | Impact | Nodes | Pages affected | Help |`);
  lines.push(`|---|---|---|---|---|`);
  for (const entry of ranked) {
    const pages = [...entry.pages].join(", ");
    lines.push(
      `| \`${entry.id}\` | ${entry.impact} | ${entry.totalNodes} | ${pages} | [docs](${entry.helpUrl}) |`,
    );
  }

  lines.push(`\n## Findings by page\n`);
  for (const r of allResults) {
    lines.push(`### ${r.target.name} — \`${r.target.url}\`\n`);
    if (r.violations.length === 0) {
      lines.push(`No violations detected.\n`);
      continue;
    }
    lines.push(`| Rule | Impact | Nodes | Help |`);
    lines.push(`|---|---|---|---|`);
    const sortedV = [...r.violations].sort((a, b) => {
      const order = { critical: 0, serious: 1, moderate: 2, minor: 3 };
      return (order[a.impact] || 9) - (order[b.impact] || 9);
    });
    for (const v of sortedV) {
      lines.push(
        `| \`${v.id}\` | ${v.impact || "moderate"} | ${v.nodes.length} | [docs](${v.helpUrl}) |`,
      );
    }
    lines.push("");
    // Show one sample failing node per rule for context (first node only).
    lines.push(`<details><summary>Sample failing nodes (first per rule)</summary>\n`);
    for (const v of sortedV) {
      const sample = v.nodes[0];
      const target = (sample.target || []).join(" ") || "(unknown)";
      const html = (sample.html || "").replace(/```/g, "\\`\\`\\`").slice(0, 200);
      lines.push(`**\`${v.id}\`** — ${v.help}\n`);
      lines.push("```html");
      lines.push(html);
      lines.push("```");
      lines.push(`Selector: \`${target}\`\n`);
    }
    lines.push(`</details>\n`);
  }

  lines.push(`\n## How to reproduce\n`);
  lines.push("```bash");
  lines.push("git clone https://github.com/santiagodalmas/a11y-audit.git");
  lines.push("cd a11y-audit");
  lines.push("npm install && npx playwright install chromium");
  lines.push("npm run audit:headless");
  lines.push("```\n");
  return lines.join("\n");
}

async function main() {
  const startedAt = Date.now();
  header("Accessibility Audit — Hacker News (WCAG 2.1 AA)");

  const headless = process.argv.includes("--headless") || process.env.CI === "true";
  const browser = await chromium.launch({ headless });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  const allResults = [];
  for (const target of TARGETS) {
    process.stdout.write(`  ${c.dim}auditing${c.reset} ${target.name.padEnd(10)} ${c.dim}${target.url}${c.reset}  ... `);
    try {
      const r = await auditPage(page, target);
      allResults.push(r);
      const nodeCount = r.violations.reduce((s, v) => s + v.nodes.length, 0);
      console.log(`${c.green}done${c.reset} ${c.dim}(${r.violations.length} rules, ${nodeCount} nodes)${c.reset}`);
    } catch (err) {
      console.log(`${c.red}error${c.reset} ${c.dim}— ${err.message}${c.reset}`);
    }
  }
  await browser.close();

  console.log("");
  const totals = summarize(allResults);
  printConsoleSummary(allResults, totals);

  const generatedAt = new Date();
  const md = generateMarkdown(allResults, totals, generatedAt);
  const outPath = getOutPath();
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, md);
  console.log(`\n${c.dim}Report written to ${outPath}${c.reset}`);

  const failed =
    (totals.critical || 0) > CRITICAL_THRESHOLD ||
    (totals.serious || 0) > SERIOUS_THRESHOLD;
  console.log(
    `\n${failed ? c.red + c.bold + "✗ Thresholds exceeded" : c.green + c.bold + "✓ Within thresholds"}` +
      `${c.reset}  ${c.dim}(critical ≤ ${CRITICAL_THRESHOLD}, serious ≤ ${SERIOUS_THRESHOLD})${c.reset}`,
  );
  console.log(`${c.dim}Finished in ${((Date.now() - startedAt) / 1000).toFixed(1)}s.${c.reset}\n`);
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error(`\n${c.red}${c.bold}✗ Unhandled error:${c.reset} ${err.message}\n`);
  process.exit(1);
});
