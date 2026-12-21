import {
  email,
  origin,
  pages,
  pageUrl,
  plans,
  type PublicPage,
} from "./public-guide";
import { atlas } from "./sources";

export function metadataFor(page: PublicPage) {
  const { title, description } = pages[page];
  const url = pageUrl(page);
  return {
    title: !title.includes("|") ? title + " | Atlas" : title,
    description,
    alternates: {
      canonical: url,
      types: { "text/markdown": origin + "/leitura/" + page },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "Atlas",
      locale: "pt_BR",
      type: "website" as const,
    },
  };
}

export function Discovery({ page }: { page: PublicPage }) {
  const { title, description } = pages[page];
  const url = pageUrl(page);
  const publisher = { "@id": origin + "/#organization" };
  const site = { "@id": origin + "/#website" };
  const graph = [
    {
      "@type": "Organization",
      ...publisher,
      name: "Atlas",
      alternateName: "ATLAS Juris",
      url: origin + "/",
      logo: origin + "/icon.svg",
      email,
      telephone: "+5561986751463",
      description: pages.inicio.description,
      sameAs: [atlas + "/sobre", atlas + "/"],
      address: {
        "@type": "PostalAddress",
        addressLocality: "São Paulo",
        addressRegion: "SP",
        addressCountry: "BR",
      },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email,
        url: pageUrl("contato"),
        availableLanguage: "pt-BR",
      },
    },
    {
      "@type": "WebSite",
      ...site,
      url: origin + "/",
      name: "Atlas",
      inLanguage: "pt-BR",
      publisher,
    },
    {
      "@type":
        page === "sobre"
          ? "AboutPage"
          : page === "contato"
            ? "ContactPage"
            : "WebPage",
      "@id": url + "#page",
      url,
      name: title,
      description,
      isPartOf: site,
      inLanguage: "pt-BR",
      publisher,
    },
    ...(page === "inicio" || page === "planos"
      ? [
          {
            "@type": "SoftwareApplication",
            "@id": origin + "/#app",
            name: "Atlas",
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            url: origin + "/",
            publisher,
            description: pages.inicio.description,
            offers: plans.map((p) => ({
              "@type": "Offer",
              name: p.name,
              priceCurrency: "BRL",
              price: p.price,
              url: pageUrl("planos"),
              description: p.detail,
            })),
          },
        ]
      : []),
  ];
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": graph,
          }).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
