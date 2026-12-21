import { contentPolicy } from "./lib/csp.mjs";
const publicPages = [
  "inicio",
  "recursos",
  "academy",
  "planos",
  "ajuda",
  "sobre",
  "contato",
  "privacidade",
  "termos",
];
const route = (page) => (page === "inicio" ? "/" : "/" + page);
const site = "https://atlas.rede.wine";
const config = {
  serverExternalPackages: ["better-sqlite3-multiple-ciphers"],
  devIndicators: false,
  poweredByHeader: false,
  async redirects() {
    // Keep a single canonical URL for each of the common international paths.
    return Object.entries({
      about: "sobre",
      contact: "contato",
      privacy: "privacidade",
      terms: "termos",
    }).map(([from, to]) => ({
      source: "/" + from,
      destination: "/" + to,
      permanent: true,
    }));
  },
  async rewrites() {
    return {
      beforeFiles: publicPages.map((page) => ({
        source: route(page),
        has: [
          {
            type: "header",
            key: "accept",
            value:
              "(?:.*?,\\s*)?text/markdown(?![^,]*;\\s*q=0(?:\\.0*)?\\s*(?:[,;]|$))(?:\\s*;[^,]*)?(?:,.*)?",
          },
        ],
        missing: [{ type: "header", key: "rsc" }],
        destination: "/leitura/" + page,
      })),
    };
  },
  async headers() {
    return [
      {
        source: "/:folder(daylight|voice|fotos)/:file*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      ...publicPages.map((page) => ({
        source: route(page),
        headers: [
          { key: "Vary", value: "Accept" },
          {
            key: "Link",
            value: [
              "<" + site + '/llms.txt>; rel="describedby"; type="text/plain"',
              "<" +
                site +
                "/leitura/" +
                page +
                '>; rel="alternate"; type="text/markdown"',
              "<" +
                site +
                '/sitemap.xml>; rel="sitemap"; type="application/xml"',
              "<" +
                site +
                '/.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"',
            ].join(", "),
          },
        ],
      })),
      {
        source: "/landscapes/:filename*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
          {
            key: "Content-Security-Policy",
            value: contentPolicy(null),
          },
          {
            key: "Permissions-Policy",
            value:
              "geolocation=(), camera=(), microphone=(self), payment=(), usb=()",
          },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
};
export default config;
