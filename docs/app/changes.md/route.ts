import { changesMarkdown } from "@/lib/changes";

// Written to out/changes.md by the static export: the Changes page for agents.
export const dynamic = "force-static";

export function GET() {
  return new Response(changesMarkdown(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
