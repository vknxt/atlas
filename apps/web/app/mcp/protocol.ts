import { origin } from "../public-guide";
import { catalog } from "../public-tools";
export const versions = ["2025-11-25", "2025-06-18", "2025-03-26"];
export const serverInfo = {
  name: "atlas-publico",
  title: "Atlas",
  version: "1.0.0",
};
export const capabilities = { tools: { listChanged: false } };
const endpoint = origin + "/mcp";
export const card = {
  name: serverInfo.name,
  version: "1.0",
  protocolVersion: versions[0],
  serverInfo,
  description: "Consulte o catálogo e os planos públicos do Atlas.",
  iconUrl: origin + "/icon.svg",
  documentationUrl: origin + "/llms.txt",
  url: endpoint,
  endpoint,
  transport: { type: "streamable-http", endpoint },
  capabilities,
  authentication: { required: false },
  tools: catalog,
};
