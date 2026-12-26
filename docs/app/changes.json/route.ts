import { changesJson } from "@/lib/changes";

// Written to out/changes.json by the static export.
export const dynamic = "force-static";

export function GET() {
  return Response.json(changesJson());
}
