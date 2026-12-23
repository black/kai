import { getSymbolIndex } from "@/lib/symbols";

// Written to out/foundations/symbols/data.json by the static export; the Symbols page fetches it.
export const dynamic = "force-static";

export function GET() {
  return Response.json(getSymbolIndex());
}
