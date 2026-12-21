import { markdownFor, markdownPaths } from "@/lib/seo/llms";

/**
 * Markdown mirrors. Public URLs are `<page>.md` (e.g.
 * /resources/case-studies/red-label.md), rewritten here by next.config.ts.
 * /md/* itself is sent with X-Robots-Tag: noindex so it never competes with
 * the HTML pages. Only data-driven pages (customer stories, glossary) have a
 * mirror: their text comes from the same data the HTML renders.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return markdownPaths().map((p) => ({ slug: p.replace(/^\//, "").split("/") }));
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug?: string[] }> },
) {
  const { slug } = await params;
  const body = markdownFor(`/${(slug ?? []).join("/")}`);
  if (body === null) return new Response("Not found", { status: 404 });
  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
