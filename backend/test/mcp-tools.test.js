import assert from "node:assert/strict";
import test from "node:test";
import { getMcpTools, hasMcpServiceTools } from "../utils/mcp.js";

test("service availability requires at least one prefixed tool", () => {
  assert.equal(
    hasMcpServiceTools([{ name: "gmail_search_threads" }], "gmail"),
    true
  );
  assert.equal(
    hasMcpServiceTools([{ name: "calendar_list_events" }], "gmail"),
    false
  );
  assert.equal(hasMcpServiceTools([], "gmail"), false);
});

test("Gmail exposes exact read and send tools regardless of descriptions", async () => {
  const toolNames = [
    "gmail_search_threads",
    "gmail_get_thread",
    "gmail_get_message",
    "gmail_send_message",
    "gmail_create_draft",
    "gmail_update_message_labels",
  ];
  const client = {
    async listToolsets() {
      return {
        gmail: toolNames.map((name) => ({
          name,
          description:
            "This description mentions set, drafts, labels, and updates.",
        })),
      };
    },
  };

  const tools = await getMcpTools(client);

  assert.deepEqual(
    tools.map((tool) => tool.name),
    [
      "gmail_search_threads",
      "gmail_get_thread",
      "gmail_get_message",
      "gmail_send_message",
    ]
  );
});

test("Calendar exposes delete_event but keeps other destructive tools blocked", async () => {
  const toolNames = [
    "calendar_list_events",
    "calendar_get_event",
    "calendar_list_calendars",
    "calendar_search_events",
    "calendar_create_event",
    "calendar_delete_event",
    "calendar_update_event",
    "calendar_delete_calendar",
  ];
  const client = {
    async listToolsets() {
      return {
        calendar: toolNames.map((name) => ({
          name,
          description: `This tool may delete, update, or cancel events: ${name}`,
        })),
      };
    },
  };

  const tools = await getMcpTools(client);

  assert.deepEqual(
    tools.map((tool) => tool.name),
    ["calendar_list_calendars", "calendar_delete_event"]
  );
});
