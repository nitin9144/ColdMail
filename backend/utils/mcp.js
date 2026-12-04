import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import {
  GoogleMcpOAuthProvider,
  isGoogleMcpAuthorized,
  isGoogleMcpOAuthConfigured,
  isGoogleMcpOAuthEnabled,
} from "./googleMcpOAuth.js";

const gmailReadOnlyTools = new Set([
  "search_threads",
  "get_thread",
  "get_message",
]);
const gmailSendTools = new Set(["send_message"]);
const unavailableServices = new Set();

function parseHeaders(variableName) {
  const value = process.env[variableName];
  if (!value) return {};

  try {
    const headers = JSON.parse(value);
    if (!headers || typeof headers !== "object" || Array.isArray(headers)) {
      throw new Error("Expected a JSON object");
    }
    return headers;
  } catch (error) {
    throw new Error(`${variableName} must be a JSON object: ${error.message}`);
  }
}

export function getMcpUrl(service) {
  const urlVariable = `${service.toUpperCase()}_MCP_URL`;
  const url = process.env[urlVariable]?.trim();
  if (!url) return null;

  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error(`${urlVariable} must be a valid HTTP or HTTPS URL`);
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error(`${urlVariable} must use HTTP or HTTPS`);
  }

  return parsedUrl.toString();
}

function getServerConfig(service, providerOverride) {
  const prefix = service.toUpperCase();
  const url = getMcpUrl(service);
  if (!url) return null;

  if (isGoogleMcpOAuthEnabled(service)) {
    if (!isGoogleMcpOAuthConfigured(service)) return null;
    return {
      transport: "http",
      url,
      authProvider: providerOverride || new GoogleMcpOAuthProvider(service),
    };
  }

  return {
    transport: "http",
    url,
    headers: parseHeaders(`${prefix}_MCP_HEADERS`),
  };
}

export function getIntegrationStatus() {
  return Object.fromEntries(
    ["gmail", "calendar"].map((service) => {
      const endpointConfigured = Boolean(getMcpUrl(service));
      const oauthEnabled = isGoogleMcpOAuthEnabled(service);
      const oauthConfigured =
        !oauthEnabled || isGoogleMcpOAuthConfigured(service);
      const connected = oauthEnabled
        ? oauthConfigured &&
          isGoogleMcpAuthorized(service) &&
          !unavailableServices.has(service)
        : endpointConfigured && !unavailableServices.has(service);

      return [
        service,
        {
          configured: endpointConfigured && oauthConfigured,
          connected,
          accountName:
            service === "gmail" ? "Gmail MCP server" : "Google Calendar MCP server",
        },
      ];
    })
  );
}

export function createMcpClient(onlyServices, oauthProviders = {}) {
  const servers = {};
  const services = onlyServices || ["gmail", "calendar"];
  for (const service of services) {
    const config = getServerConfig(service, oauthProviders[service]);
    if (config) servers[service] = config;
  }
  if (Object.keys(servers).length === 0) return null;

  return new MultiServerMCPClient({
    servers,
    onConnectionError: "ignore",
    prefixToolNameWithServerName: true,
  });
}

function isAllowedTool(serverName, tool) {
  const normalize = (value) =>
    value
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/[_-]/g, " ")
      .toLowerCase();
  const name = normalize(tool.name);
  const description = normalize(`${tool.name} ${tool.description || ""}`);

  if (serverName === "gmail") {
    const prefix = `${serverName}_`;
    const unprefixedName = tool.name.startsWith(prefix)
      ? tool.name.slice(prefix.length)
      : tool.name;
    return (
      gmailReadOnlyTools.has(unprefixedName) ||
      gmailSendTools.has(unprefixedName)
    );
  }

  if (serverName === "calendar") {
    const unprefixedName = tool.name.startsWith("calendar_")
      ? tool.name.slice("calendar_".length)
      : tool.name;
    if (
      unprefixedName === "delete_event" ||
      unprefixedName === "list_calendars"
    ) {
      return true;
    }
    if (/\b(delete|remove|modify|update|cancel)\b/.test(description)) {
      return false;
    }
    const eventTool = /\b(events?|meetings?)\b/.test(name);
    const readTool = /\b(search|list|get|find|read)\b/.test(name);
    const createTool = /\b(create|add|insert|quick add)\b/.test(name);
    return eventTool && (readTool || createTool);
  }

  return false;
}

export async function getMcpTools(client) {
  if (!client) return [];

  const toolsets = await client.listToolsets();
  return Object.entries(toolsets).flatMap(([serverName, tools]) =>
    tools.filter((tool) => isAllowedTool(serverName, tool))
  );
}

export function hasMcpServiceTools(tools, service) {
  const prefix = `${service}_`;
  return tools.some((tool) => tool.name.startsWith(prefix));
}

export function setMcpServiceAvailable(service, available) {
  if (available) {
    unavailableServices.delete(service);
  } else {
    unavailableServices.add(service);
  }
}
