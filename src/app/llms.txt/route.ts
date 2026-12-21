import { buildLlmsTxt } from "@/lib/seo/llms";

// Generated at build from site-config, lib/data.ts and lib/glossary.ts.
// Replaces the hand-written public/llms.txt (which listed case studies that
// were never on the site and linked the /integrations redirect).
export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
