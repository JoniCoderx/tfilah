// Cloudflare Pages Function: /ma-mevarchim/ (the tool's own page only, not the pages of single foods).
// The built page, with the visitors' rating added once there are enough real ratings. See functions/api/rate.js.
import { servePage } from "../api/rate.js";
export const onRequest = ctx => servePage(ctx, "brachot");
