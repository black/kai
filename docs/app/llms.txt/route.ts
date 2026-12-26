import { llmsText } from "@/lib/changes";

// Written to out/llms.txt by the static export.
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsText(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
