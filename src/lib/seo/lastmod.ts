import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

/**
 * Real "last modified" dates for sitemap.xml, taken from git history.
 *
 * The date for a URL is the most recent commit that touched the files the page
 * renders from: its route folder (page.tsx and siblings), plus the shared data
 * file for data-driven routes (case studies, integrations). Nothing here ever
 * falls back to "now": when git is missing, the clone is shallow, or no source
 * is found, the function returns undefined and the sitemap omits lastmod for
 * that URL. A missing lastmod is honest; a build-time lastmod on every URL is
 * not, and search engines learn to ignore it.
 *
 * Runs at build time only (sitemap.xml is statically generated).
 */

const ROOT = process.cwd();
const APP = path.join(ROOT, "src", "app");
const DATA_FILE = "src/lib/data.ts";

let gitUsable: boolean | null = null;
const cache = new Map<string, string | undefined>();

function canUseGit(): boolean {
  if (gitUsable !== null) return gitUsable;
  try {
    const shallow = execFileSync("git", ["rev-parse", "--is-shallow-repository"], {
      cwd: ROOT,
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    // A shallow clone gives every file the date of the one fetched commit,
    // which is the same problem as a build-time date. Omit instead.
    gitUsable = shallow === "false";
  } catch {
    gitUsable = false;
  }
  return gitUsable;
}

/** ISO date (YYYY-MM-DD) of the newest commit touching any of the paths. */
function lastCommitDate(paths: string[]): string | undefined {
  const key = paths.join("|");
  if (cache.has(key)) return cache.get(key);
  let date: string | undefined;
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...paths], {
      cwd: ROOT,
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    date = /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : undefined;
  } catch {
    date = undefined;
  }
  cache.set(key, date);
  return date;
}

/** First dynamic segment folder ([slug], [id] ...) directly inside a route folder. */
function dynamicChild(dir: string): string | undefined {
  if (!existsSync(dir)) return undefined;
  return readdirSync(dir, { withFileTypes: true }).find(
    (d) => d.isDirectory() && d.name.startsWith("[") && !d.name.startsWith("[["),
  )?.name;
}

/** Source files a public URL path renders from, relative to the repo root. */
export function sourcesForPath(urlPath: string): string[] {
  const clean = urlPath.replace(/^\/+|\/+$/g, "");
  const staticDir = path.join(APP, clean);
  if (existsSync(path.join(staticDir, "page.tsx"))) {
    // The home page folder is the whole app dir: use only its own page file.
    if (clean === "") return ["src/app/page.tsx"];
    return [path.relative(ROOT, staticDir)];
  }
  // Data-driven route: /parent/<slug> rendered by /parent/[slug]/page.tsx.
  const parent = path.dirname(clean);
  const parentDir = path.join(APP, parent === "." ? "" : parent);
  const dyn = dynamicChild(parentDir);
  if (dyn) return [path.relative(ROOT, path.join(parentDir, dyn)), DATA_FILE];
  return [];
}

/** Real last-modified date for a URL path, or undefined when it cannot be known. */
export function lastModifiedFor(urlPath: string): string | undefined {
  if (!canUseGit()) return undefined;
  const sources = sourcesForPath(urlPath);
  if (!sources.length) return undefined;
  return lastCommitDate(sources);
}
