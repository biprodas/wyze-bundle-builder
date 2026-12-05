import { getCatalog } from "~/lib/bundle/data";

/** GET /api/bundle: the validated bundle data as JSON, prerendered at build time. */
export function GET() {
  return Response.json(getCatalog());
}
