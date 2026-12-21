import { origin } from "../public-guide";
export const dynamic = "force-static";
export function GET() {
  return new Response(
    `User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /
Disallow: /chat
Disallow: /api

Sitemap: ${origin}/sitemap.xml
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
