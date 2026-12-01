// Cloudflare Pages Function: /tehillim-yachad/
// The built page, with the visitors' rating added once there are enough real ratings. See functions/api/rate.js.
import { servePage } from "../api/rate.js";
export const onRequest = ctx => servePage(ctx, "yachad");
