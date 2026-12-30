/**
 * robots.txt, built from one crawler list and one recorded policy.
 *
 * Policy (recorded in the AIO & SEO kit config, `crawlers` block, 2026-12-21):
 * search and user-triggered AI crawlers allowed, the major assistants' training
 * crawlers allowed, bulk harvesters with no referral path blocked, Google-Extended
 * and Applebot-Extended allowed. Content-Signal: search=yes, ai-input=yes, ai-train=yes.
 *
 * Every named crawler gets its own group so the decision is visible in the file.
 * A crawler that matches its own group ignores the `*` group (RFC 9309), so each
 * allowed group repeats the private-path disallows.
 *
 * Retired Anthropic tokens (anthropic-ai, Claude-Web) are deliberately absent:
 * Anthropic's current docs list ClaudeBot, Claude-User and Claude-SearchBot.
 *
 * Next.js 16.2 drops non-standard lines (Content-Signal) from app/robots.ts,
 * which is why robots.txt is rendered as text by app/robots.txt/route.ts.
 */
import { SITE_URL } from "@/lib/site-config";

export type CrawlerCategory = "search" | "user" | "training" | "bulk" | "control" | "other";

export interface Crawler {
  token: string;
  owner: string;
  category: CrawlerCategory;
}

export const CRAWLER_POLICY = {
  training: "allow",
  bulk: "block",
  googleExtended: "allow",
  applebotExtended: "allow",
  contentSignal: "search=yes, ai-input=yes, ai-train=yes",
} as const;

/** Paths no crawler needs. /rc is noindex via meta robots, so it stays crawlable for that tag to be read. */
export const PRIVATE_PATHS = ["/api/", "/_next/"];

export const AI_CRAWLERS: Crawler[] = [
  // Search and retrieval: never blocked (blocking removes the site from that engine's answers).
  { token: "OAI-SearchBot", owner: "OpenAI", category: "search" },
  { token: "Claude-SearchBot", owner: "Anthropic", category: "search" },
  { token: "PerplexityBot", owner: "Perplexity", category: "search" },
  { token: "DuckAssistBot", owner: "DuckDuckGo", category: "search" },
  // User-triggered fetches: never blocked.
  { token: "ChatGPT-User", owner: "OpenAI", category: "user" },
  { token: "Claude-User", owner: "Anthropic", category: "user" },
  { token: "Perplexity-User", owner: "Perplexity", category: "user" },
  { token: "MistralAI-User", owner: "Mistral", category: "user" },
  // Major assistants' training crawlers.
  { token: "GPTBot", owner: "OpenAI", category: "training" },
  { token: "ClaudeBot", owner: "Anthropic", category: "training" },
  // Bulk harvesters with no attribution or referral path.
  { token: "CCBot", owner: "Common Crawl", category: "bulk" },
  { token: "Bytespider", owner: "ByteDance", category: "bulk" },
  { token: "meta-externalagent", owner: "Meta", category: "bulk" },
  { token: "Amazonbot", owner: "Amazon", category: "bulk" },
  // Control tokens (no crawler of their own). Google-Extended also governs Gemini grounding.
  { token: "Google-Extended", owner: "Google", category: "control" },
  { token: "Applebot-Extended", owner: "Apple", category: "control" },
  // Already allowed in the previous robots.txt; kept allowed (no recorded decision to change them).
  { token: "GoogleOther", owner: "Google", category: "other" },
  { token: "Diffbot", owner: "Diffbot", category: "other" },
  { token: "FacebookBot", owner: "Meta", category: "other" },
  { token: "cohere-ai", owner: "Cohere", category: "other" },
  { token: "YouBot", owner: "You.com", category: "other" },
];

export function isBlocked(c: Crawler): boolean {
  switch (c.category) {
    case "training":
      return CRAWLER_POLICY.training === ("block" as string);
    case "bulk":
      return CRAWLER_POLICY.bulk === "block";
    case "control":
      return c.token === "Google-Extended"
        ? CRAWLER_POLICY.googleExtended === ("block" as string)
        : CRAWLER_POLICY.applebotExtended === ("block" as string);
    default:
      return false;
  }
}

/** The full robots.txt body. */
export function buildRobotsTxt(): string {
  const allowed = AI_CRAWLERS.filter((c) => !isBlocked(c)).map((c) => c.token);
  const blocked = AI_CRAWLERS.filter((c) => isBlocked(c)).map((c) => c.token);
  const disallows = PRIVATE_PATHS.map((p) => `Disallow: ${p}`);

  const lines: string[] = [
    "User-Agent: *",
    "Allow: /",
    ...disallows,
    `Content-Signal: ${CRAWLER_POLICY.contentSignal}`,
    "",
  ];
  if (allowed.length) {
    lines.push(...allowed.map((t) => `User-Agent: ${t}`), "Allow: /", ...disallows, "");
  }
  if (blocked.length) {
    lines.push(...blocked.map((t) => `User-Agent: ${t}`), "Disallow: /", "");
  }
  lines.push(`Host: ${SITE_URL}`, `Sitemap: ${SITE_URL}/sitemap.xml`, "");
  return lines.join("\n");
}
