import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import {
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const storePath = fileURLToPath(new URL("../.mcp-oauth.enc", import.meta.url));
const googleAuthorizationUrl =
  "https://accounts.google.com/o/oauth2/v2/auth";
const googleTokenUrl = "https://oauth2.googleapis.com/token";
const services = {
  gmail: {
    prefix: "GMAIL",
    defaultScope:
      "https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send",
  },
  calendar: {
    prefix: "CALENDAR",
    defaultScope: "https://www.googleapis.com/auth/calendar.events",
  },
};

let oauthStore;

function getService(service) {
  const config = services[service];
  if (!config) throw new Error("Unknown Google MCP service");
  return config;
}

function getEncryptionKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is required to protect saved Google OAuth tokens");
  }
  return createHash("sha256")
    .update(`google-mcp-oauth:${secret}`)
    .digest();
}

function readStore() {
  if (oauthStore) return oauthStore;

  try {
    const envelope = JSON.parse(readFileSync(storePath, "utf8"));
    const decipher = createDecipheriv(
      "aes-256-gcm",
      getEncryptionKey(),
      Buffer.from(envelope.iv, "base64")
    );
    decipher.setAuthTag(Buffer.from(envelope.tag, "base64"));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(envelope.data, "base64")),
      decipher.final(),
    ]);
    oauthStore = JSON.parse(plaintext.toString("utf8"));
  } catch (error) {
    if (error.code === "ENOENT") {
      oauthStore = {};
      return oauthStore;
    }
    throw new Error(
      "Could not decrypt saved MCP OAuth data. Keep JWT_SECRET unchanged or remove backend/.mcp-oauth.enc to authorize again."
    );
  }

  return oauthStore;
}

function writeStore() {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const plaintext = Buffer.from(JSON.stringify(oauthStore));
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const envelope = JSON.stringify({
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    data: encrypted.toString("base64"),
  });
  const temporaryPath = `${storePath}.tmp`;

  writeFileSync(temporaryPath, envelope, { mode: 0o600 });
  renameSync(temporaryPath, storePath);
}

function readServiceStore(service) {
  return readStore()[service] || {};
}

function updateServiceStore(service, updates) {
  oauthStore = readStore();
  oauthStore[service] = { ...readServiceStore(service), ...updates };
  writeStore();
}

function getEnvValue(service, suffix) {
  const { prefix } = getService(service);
  return process.env[`${prefix}_MCP_${suffix}`]?.trim() || "";
}

function isPlaceholder(value) {
  return !value || /^YOUR_[A-Z0-9_]+$/.test(value);
}

function getRedirectUrl(service) {
  const configuredUrl = getEnvValue(service, "REDIRECT_URI");
  if (configuredUrl) return configuredUrl;

  const backendUrl =
    process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8000}`;
  return new URL(
    `/api/integrations/${service}/callback`,
    backendUrl
  ).toString();
}

async function requestGoogleTokens(parameters) {
  const response = await fetch(googleTokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: parameters,
  });

  let tokens;
  try {
    tokens = await response.json();
  } catch {
    throw new Error("Google OAuth returned an invalid token response");
  }

  if (!response.ok) {
    const error = new Error(
      tokens.error_description ||
        `Google OAuth token request failed with status ${response.status}`
    );
    error.status = response.status;
    throw error;
  }
  if (
    typeof tokens.access_token !== "string" ||
    typeof tokens.token_type !== "string"
  ) {
    throw new Error("Google OAuth returned an incomplete token response");
  }

  return tokens;
}

export function isGoogleMcpOAuthEnabled(service) {
  return getEnvValue(service, "OAUTH_ENABLED").toLowerCase() === "true";
}

export function isGoogleMcpOAuthConfigured(service) {
  return (
    isGoogleMcpOAuthEnabled(service) &&
    !isPlaceholder(getEnvValue(service, "CLIENT_ID")) &&
    !isPlaceholder(getEnvValue(service, "CLIENT_SECRET"))
  );
}

export function isGoogleMcpAuthorized(service) {
  const saved = readServiceStore(service);
  return Boolean(saved.tokens?.refresh_token || saved.tokens?.access_token);
}

export class GoogleMcpOAuthProvider {
  constructor(service) {
    if (!isGoogleMcpOAuthConfigured(service)) {
      throw new Error(
        `${service.toUpperCase()}_MCP_CLIENT_ID and ${service.toUpperCase()}_MCP_CLIENT_SECRET must be configured`
      );
    }

    this.service = service;
    this.authorizationUrl = null;
    const { defaultScope } = getService(service);
    this.scopes = (
      getEnvValue(service, "SCOPES") || defaultScope
    ).split(/[,\s]+/).filter(Boolean);
    this._redirectUrl = getRedirectUrl(service);
  }

  get redirectUrl() {
    return this._redirectUrl;
  }

  get clientMetadata() {
    return {
      redirect_uris: [this._redirectUrl],
      token_endpoint_auth_method: "client_secret_post",
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      client_name: `Mail and Calendar Assistant (${this.service})`,
      scope: this.scopes.join(" "),
    };
  }

  async clientInformation() {
    const saved = readServiceStore(this.service).clientInformation;
    if (saved) return saved;

    return {
      client_id: getEnvValue(this.service, "CLIENT_ID"),
      client_secret: getEnvValue(this.service, "CLIENT_SECRET"),
      redirect_uris: [this._redirectUrl],
      token_endpoint_auth_method: "client_secret_post",
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
    };
  }

  async saveClientInformation(clientInformation) {
    updateServiceStore(this.service, { clientInformation });
  }

  async tokens() {
    const tokens = readServiceStore(this.service).tokens;
    if (
      !tokens?.refresh_token ||
      !tokens.expires_at ||
      tokens.expires_at > Date.now() + 60_000
    ) {
      return tokens;
    }

    const refreshed = await requestGoogleTokens(
      new URLSearchParams({
        client_id: getEnvValue(this.service, "CLIENT_ID"),
        client_secret: getEnvValue(this.service, "CLIENT_SECRET"),
        grant_type: "refresh_token",
        refresh_token: tokens.refresh_token,
      })
    );
    const updatedTokens = {
      ...tokens,
      ...refreshed,
      refresh_token: refreshed.refresh_token || tokens.refresh_token,
      expires_at:
        Date.now() + (Number(refreshed.expires_in) || 3600) * 1000,
    };
    await this.saveTokens(updatedTokens);
    return updatedTokens;
  }

  async saveTokens(tokens) {
    updateServiceStore(this.service, { tokens });
  }

  async state() {
    const state = randomBytes(32).toString("base64url");
    updateServiceStore(this.service, { state });
    return state;
  }

  async saveCodeVerifier(codeVerifier) {
    updateServiceStore(this.service, { codeVerifier });
  }

  async saveAuthorizationFlow(authorizationFlow) {
    updateServiceStore(this.service, { authorizationFlow });
  }

  async codeVerifier() {
    const verifier = readServiceStore(this.service).codeVerifier;
    if (!verifier) throw new Error("OAuth code verifier is missing");
    return verifier;
  }

  async saveDiscoveryState(discoveryState) {
    updateServiceStore(this.service, { discoveryState });
  }

  async discoveryState() {
    return readServiceStore(this.service).discoveryState;
  }

  async redirectToAuthorization(authorizationUrl) {
    this.authorizationUrl = authorizationUrl;
  }

  async matchesState(state) {
    const expected = readServiceStore(this.service).state;
    if (!expected || typeof state !== "string") return false;
    const expectedBuffer = Buffer.from(expected);
    const suppliedBuffer = Buffer.from(state);
    return (
      expectedBuffer.length === suppliedBuffer.length &&
      timingSafeEqual(expectedBuffer, suppliedBuffer)
    );
  }

  async clearPendingAuthorization() {
    const saved = readServiceStore(this.service);
    delete saved.state;
    delete saved.codeVerifier;
    delete saved.authorizationFlow;
    updateServiceStore(this.service, saved);
  }
}

export function createGoogleMcpAuthorizationUrl(service, state, codeChallenge) {
  const provider = new GoogleMcpOAuthProvider(service);
  const url = new URL(googleAuthorizationUrl);
  url.searchParams.set("client_id", getEnvValue(service, "CLIENT_ID"));
  url.searchParams.set("redirect_uri", provider.redirectUrl);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", provider.scopes.join(" "));
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("access_type", "offline");
  url.searchParams.set("prompt", "consent");
  url.searchParams.set("include_granted_scopes", "true");
  return url;
}

export async function beginGoogleMcpOAuth(service) {
  const provider = new GoogleMcpOAuthProvider(service);
  const state = await provider.state();
  const codeVerifier = randomBytes(32).toString("base64url");
  const codeChallenge = createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  await provider.saveCodeVerifier(codeVerifier);
  await provider.saveAuthorizationFlow("google");
  return createGoogleMcpAuthorizationUrl(service, state, codeChallenge);
}

export async function finishGoogleMcpOAuth(service, code, state) {
  const provider = new GoogleMcpOAuthProvider(service);
  if (!(await provider.matchesState(state))) {
    const error = new Error("Invalid or expired OAuth state");
    error.status = 400;
    throw error;
  }

  const saved = readServiceStore(service);
  if (saved.authorizationFlow === "google") {
    const tokenResponse = await requestGoogleTokens(
      new URLSearchParams({
        client_id: getEnvValue(service, "CLIENT_ID"),
        client_secret: getEnvValue(service, "CLIENT_SECRET"),
        code,
        code_verifier: await provider.codeVerifier(),
        grant_type: "authorization_code",
        redirect_uri: provider.redirectUrl,
      })
    );
    const refreshToken =
      tokenResponse.refresh_token || saved.tokens?.refresh_token;
    if (!refreshToken) {
      throw new Error(
        "Google did not return a refresh token. Reconnect and approve offline access."
      );
    }
    await provider.saveTokens({
      ...tokenResponse,
      refresh_token: refreshToken,
      expires_at:
        Date.now() + (Number(tokenResponse.expires_in) || 3600) * 1000,
    });
    await provider.clearPendingAuthorization();
    return;
  }

  const endpoint = getEnvValue(service, "URL");
  if (!endpoint) throw new Error(`${service.toUpperCase()}_MCP_URL is required`);

  const transport = new StreamableHTTPClientTransport(new URL(endpoint), {
    authProvider: provider,
  });

  try {
    await transport.finishAuth(code);
    await provider.clearPendingAuthorization();
  } finally {
    await transport.close();
  }
}

export function getGoogleMcpOAuthState(service) {
  return readServiceStore(service);
}
