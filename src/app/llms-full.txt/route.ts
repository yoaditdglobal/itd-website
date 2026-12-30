import { buildLlmsFullTxt } from "@/lib/seo/llms";

// llms.txt plus every customer story and the glossary in full, as markdown.
export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsFullTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
