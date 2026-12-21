import { pageUrl, pages, slugs, titleOf, planText } from "./public-guide";

const tools = [
  {
    name: "atlas_consultar_planos",
    description: "Compare os planos públicos do Atlas e seus preços em reais.",
    text:
      planText +
      "\nDetalhes e condições em " +
      pageUrl("planos") +
      ". Contratação no site principal.",
  },
  {
    name: "atlas_listar_recursos",
    description:
      "Encontre os recursos, o simulado da OAB e os canais de atendimento do Atlas.",
    text: slugs
      .slice(1)
      .map(
        (key) =>
          titleOf(key) + " — " + pages[key].description + " " + pageUrl(key),
      )
      .join("\n"),
  },
];
export const catalog = tools.map(({ name, description }) => ({
  name,
  description,
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  annotations: { readOnlyHint: true, openWorldHint: false },
}));
export function toolOutput(name: unknown) {
  const tool = tools.find((t) => t.name === name);
  if (tool) return { content: [{ type: "text", text: tool.text }] };
}

// Run before hydration. Only publish the static catalogue on public pages.
const paths = slugs.map((page) => new URL(pageUrl(page)).pathname);
export const webTools = `(() => {
  if (!${JSON.stringify(paths)}.includes(location.pathname)) return;
  const tools = ${JSON.stringify(catalog.map((tool) => ({ ...tool, answer: toolOutput(tool.name) }))).replace(/</g, "\\u003c")};
  const installed = new Set();
  const pending = new Set();
  function register(spec, finalAttempt) {
    const {name, description, inputSchema, annotations, answer} = spec;
    if (installed.has(name) || pending.has(name)) return;
    const tool = {
      name, description, inputSchema, annotations,
      execute: async () => ({content: answer.content.map(item => ({...item}))})
    };
    function rejected() {
      pending.delete(name);
      if (finalAttempt) console.warn("Atlas: WebMCP indisponível para", name);
      else if (document.readyState === "complete") register(spec, true);
    }
    pending.add(name);
    try {
      let result;
      if (typeof document.modelContext?.registerTool === "function") {
        result = document.modelContext.registerTool(tool);
      } else if (typeof navigator.modelContext?.registerTool === "function") {
        result = navigator.modelContext.registerTool(tool);
      } else {
        pending.delete(name);
        return;
      }
      Promise.resolve(result).then(() => {
        pending.delete(name);
        installed.add(name);
      }, rejected);
    } catch { rejected(); }
  }
  function install(finalAttempt) {
    for (const spec of tools) register(spec, finalAttempt);
  }
  document.addEventListener("DOMContentLoaded", () => install(false), {once:true});
  window.addEventListener("load", () => install(true), {once:true});
  window.addEventListener("pageshow", event => {
    if (event.persisted) install(true);
  });
  install(false);
})();`;
