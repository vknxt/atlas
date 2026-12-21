import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("apps/web/public", { recursive: true });
copyFileSync(
  "node_modules/pdfjs-dist/build/pdf.worker.min.mjs",
  "apps/web/public/pdf.worker.min.js",
);
