import "server-only";
import data from "~/data/bundle.json";
import { parseCatalog } from "./catalog";

// Read once at module scope: keeps the page and API prerendered, and bad data fails the build.
const catalog = parseCatalog(data);

/** Single source of bundle data for the page and GET /api/bundle. */
export function getCatalog() {
  return catalog;
}
