import assert from "node:assert/strict";
import test from "node:test";

process.env.GMAIL_MCP_OAUTH_ENABLED = "true";
process.env.GMAIL_MCP_CLIENT_ID = "gmail-test-client";
process.env.GMAIL_MCP_CLIENT_SECRET = "gmail-test-secret";
process.env.GMAIL_MCP_SCOPES =
  "https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send";
process.env.GMAIL_MCP_REDIRECT_URI =
  "http://localhost:8000/api/integrations/gmail/callback";
process.env.CALENDAR_MCP_OAUTH_ENABLED = "true";
process.env.CALENDAR_MCP_CLIENT_ID = "calendar-test-client";
process.env.CALENDAR_MCP_CLIENT_SECRET = "calendar-test-secret";
process.env.CALENDAR_MCP_SCOPES =
  "https://www.googleapis.com/auth/calendar.events";
process.env.CALENDAR_MCP_REDIRECT_URI =
  "http://localhost:8000/api/integrations/calendar/callback";

const { createGoogleMcpAuthorizationUrl } = await import(
  "../utils/googleMcpOAuth.js"
);

test("Google OAuth URL includes Gmail consent, callback, and PKCE parameters", () => {
  const url = createGoogleMcpAuthorizationUrl(
    "gmail",
    "test-state",
    "test-challenge"
  );

  assert.equal(url.origin, "https://accounts.google.com");
  assert.equal(url.pathname, "/o/oauth2/v2/auth");
  assert.equal(url.searchParams.get("client_id"), "gmail-test-client");
  assert.equal(
    url.searchParams.get("redirect_uri"),
    "http://localhost:8000/api/integrations/gmail/callback"
  );
  assert.equal(
    url.searchParams.get("scope"),
    "https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send"
  );
  assert.equal(url.searchParams.get("code_challenge_method"), "S256");
  assert.equal(url.searchParams.get("code_challenge"), "test-challenge");
  assert.equal(url.searchParams.get("state"), "test-state");
  assert.equal(url.searchParams.get("access_type"), "offline");
  assert.equal(url.searchParams.get("prompt"), "consent");
  assert.equal(url.searchParams.has("client_secret"), false);
});

test("Google OAuth URL uses the calendar scope and callback", () => {
  const url = createGoogleMcpAuthorizationUrl(
    "calendar",
    "test-state",
    "test-challenge"
  );

  assert.equal(url.searchParams.get("client_id"), "calendar-test-client");
  assert.equal(
    url.searchParams.get("redirect_uri"),
    "http://localhost:8000/api/integrations/calendar/callback"
  );
  assert.equal(
    url.searchParams.get("scope"),
    "https://www.googleapis.com/auth/calendar.events"
  );
});
