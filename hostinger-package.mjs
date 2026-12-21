import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  lstatSync,
  mkdtempSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { execFileSync } from "node:child_process";
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const base = "apps/web";
mkdirSync("test-results", { recursive: true });
const target = mkdtempSync("test-results/hostinger-");
const out = (name, content) => writeFileSync(join(target, name), content);
const copy = (file) => {
  const src = join(base, file);
  if (!lstatSync(src).isFile()) throw Error(file);
  mkdirSync(dirname(join(target, file)), { recursive: true });
  copyFileSync(src, join(target, file));
};
for (const folder of ["public", "app", "lib", "components"]) {
  for (const entry of readdirSync(join(base, folder), {
    recursive: true,
    withFileTypes: true,
  })) {
    if (entry.isDirectory()) continue;
    if (
      !entry.isFile() ||
      entry.name.startsWith(".") ||
      !/\.(tsx?|css|m?js|avif|webp|svg|json|txt|mp3|woff2)$/.test(entry.name)
    )
      throw Error("Unexpected file " + entry.name);
    if (["pdf.worker.min.mjs", "pdf.worker.min.js"].includes(entry.name))
      continue;
    copy(join(entry.parentPath, entry.name).slice(join(base).length + 1));
  }
}
for (const file of ["tsconfig.json", "postcss.config.mjs", "proxy.ts"]) copy(file);
const config = readFileSync(join(base, "next.config.mjs"), "utf8");
out(
  "next.config.mjs",
  config.replace(
    "const config = {",
    `const config = {
  outputFileTracingIncludes: {"/api*": ["./node_modules/better-sqlite3-multiple-ciphers/prebuilds/linux-x64.node"]},
  experimental: { cpus: 2 },`,
  ),
);
out(".npmrc", "ignore-scripts=true\naudit=false\nfund=false\n");
out(
  "worker.mjs",
  `import {copyFileSync} from "node:fs";
console.log("Atlas build runtime",process.version);
copyFileSync("node_modules/pdfjs-dist/build/pdf.worker.min.mjs","public/pdf.worker.min.js");
`,
);
const app = read("apps/web/package.json");
const root = read("package.json");
const pkg = {
  name: "atlas",
  private: true,
  type: "module",
  engines: { node: "24.x" },
  scripts: {
    build: "node worker.mjs && next build --webpack",
    start: "next start",
  },
  dependencies: { ...app.dependencies, ...app.devDependencies },
};
for (const name of [
  "typescript",
  "@types/node",
  "@types/react",
  "@types/react-dom",
])
  pkg.dependencies[name] = root.devDependencies[name];
const lock = read("package-lock.json");
lock.packages[""] = {
  name: pkg.name,
  dependencies: pkg.dependencies,
  engines: pkg.engines,
};
// Flatten workspace-specific dependencies and keep Next's pinned PostCSS.
for (const [key, value] of Object.entries(lock.packages)) {
  if (!key.startsWith("apps/web/node_modules/")) continue;
  if (key !== "apps/web/node_modules/postcss")
    throw Error("Review workspace dependency " + key);
  lock.packages["node_modules/next/node_modules/postcss"] ??=
    lock.packages["node_modules/postcss"];
  lock.packages["node_modules/postcss"] = value;
  delete lock.packages[key];
}
delete lock.packages["apps/web"];
delete lock.packages["node_modules/web"];
for (const item of Object.values(lock.packages)) delete item.dev;
out("package.json", JSON.stringify(pkg, null, 2));
out("package-lock.json", JSON.stringify(lock));
const name =
  "atlas_" +
  new Date().toISOString().replace(/[-:]/g, "").replace("T", "_").slice(0, 15) +
  ".zip";
execFileSync("tar", [
  "-a",
  "-cf",
  join("test-results", name),
  "-C",
  target,
  ...readdirSync(target),
]);
console.log(
  JSON.stringify({
    target,
    name,
    bytes: lstatSync(join("test-results", name)).size,
  }),
);
