import { buildRobotsTxt } from "@/lib/seo/crawlers";

// Rendered as text (not app/robots.ts) so the Content-Signal line survives:
// Next.js 16.2 drops non-standard fields from the robots metadata route.
export const dynamic = "force-static";

export function GET() {
  return new Response(buildRobotsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
