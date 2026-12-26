// Health check (production-ready list #28): uptime monitor is URL ko
// ping karke bata sakta hai ke site zinda hai. Koi data/secret nahi.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    { ok: true, service: "pakistan-job-updates" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
