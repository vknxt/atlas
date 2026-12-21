import "./landscapes.css";
import { AtlasIntro } from "./atlas-intro";
import "./utilities.css";
import "./style.css";
import "./portal.css";
import "@fontsource-variable/host-grotesk/index.css";
import "./type/newsreader.css";
import "../public/assets/motion/motion.css";
import "./landing.css";
import "./edition.css";
import "./landing-home.css";
import "./chat.css";
import "./chat-arrival.css";
import "./inner-pages.css";
import "./dialogs.css";
import "./atlas-intro.css";
import "./atlas-design.css";
import "./chat-finish.css";
import "./workspace-nav.css";
import "./chat-library.css";
import "./mobile.css";
import "./guide.css";
import "./resources.css";
import "./theme.css";
import "./access.css";
import { webTools } from "./public-tools";
import { headers } from "next/headers";
const title = "Atlas | Assistente jurídico para advocacia e OAB",
  description =
    "Pesquise em documentos, confira citações e exporte minutas, revisões de contratos e fichas de estudo para Word.";
export const viewport = {
  themeColor: "#e6f0ff",
  interactiveWidget: "resizes-content",
};
export const metadata = {
  other: { "page-type": "software", "site-kind": "software" },
  title,
  description,
  openGraph: { title, description },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get("x-atlas-nonce") ?? undefined;
  return (
    <html
      lang="pt-BR"
      data-type="software"
      data-ground="sky"
      data-radius="soft"
      data-buttons="arrow"
      data-motion=""
      suppressHydrationWarning
    >
      <head>
        <script
          id="atlas-webmcp"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: webTools }}
        />
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `(() => {
                const root = document.documentElement;
                try {
                  const theme = JSON.parse(localStorage.getItem('atlas.chat.preferences.v1') || 'null')?.theme ?? localStorage.getItem('atlas.theme');
                  if (theme === 'night' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches))
                    root.dataset.atlasNight = '';
                } catch {}
                // Reserve the longer transition for chat. Skip the snapshot under the logo.
                addEventListener("pagereveal", event => {
                  if (root.hasAttribute("data-atlas-intro") ||
                      matchMedia("(prefers-reduced-motion: reduce)").matches) {
                    const transition = event.viewTransition;
                    if (!transition) return;
                    // Skipping intentionally rejects the ready promise.
                    transition.ready.catch(() => {});
                    transition.skipTransition();
                  } else if (location.pathname !== "/chat" && event.viewTransition) {
                    root.dataset.pageArrival = "";
                    event.viewTransition.finished.finally(() => delete root.dataset.pageArrival);
                  }
                });
                root.classList.add('m-enter');
                setTimeout(() => root.classList.add('m-enter-done'), 700);
                if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                const type = performance.getEntriesByType('navigation')[0]?.type;
                if (type === 'back_forward') return;
                // Atlas sends no referrer. Keep internal navigation instant in this tab.
                try {
                  if (type !== 'reload' && sessionStorage.getItem('atlas.intro') === 'seen') return;
                  sessionStorage.setItem('atlas.intro', 'seen');
                } catch {}
                root.dataset.atlasIntro = 'opening';
                if ('atlasNight' in root.dataset) root.dataset.introNight = '';
                // A missing bundle must never leave the page behind a loading screen.
                setTimeout(() => {
                  if (root.dataset.atlasIntro === 'opening') delete root.dataset.atlasIntro;
                }, 6000);
              })()`,
          }}
        />
      </head>
      <body>
        <AtlasIntro />
        {children}
      </body>
    </html>
  );
}
