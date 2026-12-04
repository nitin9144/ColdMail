import assert from "node:assert/strict";
import test from "node:test";
import {
  createCalendarDeleteApprovalResponse,
  createCalendarReadApprovalResponse,
  createGmailReadApprovalResponse,
  createGmailSendApprovalResponse,
  getCalendarDeleteConfirmationToken,
  getGmailSendConfirmationToken,
  isExplicitCalendarDeleteRequest,
  isExplicitCalendarReadRequest,
  isExplicitGmailReadRequest,
  isExplicitGmailSendRequest,
  isGmailSendConfirmation,
} from "../utils/mcpApproval.js";

const readApprovalRequest = {
  approval_choice: {
    method: "elicitation/create",
    params: {
      mode: "form",
      message: "This agent needs permission to read 2 external items.",
      requestedSchema: {
        type: "object",
        properties: {
          approval_choice: {
            type: "string",
            enum: ["ALLOW_ONCE", "ALLOW_TOOL_ALWAYS", "DENY_ONCE"],
          },
        },
        required: ["approval_choice"],
      },
    },
  },
};

const calendarReadApprovalRequest = {
  approval_choice: {
    method: "elicitation/create",
    params: {
      mode: "form",
      message:
        "To answer your request, this agent needs permission to read 5 external items.",
      requestedSchema: {
        type: "object",
        properties: {
          approval_choice: {
            type: "string",
            enum: ["ALLOW_ONCE", "ALLOW_OWNER_ALWAYS", "DENY_ONCE"],
          },
        },
        required: ["approval_choice"],
      },
    },
  },
};

const calendarDeleteApprovalRequest = {
  approval_choice: {
    method: "elicitation/create",
    params: {
      mode: "form",
      message:
        "This agent needs permission to delete 1 external item.",
      requestedSchema: {
        type: "object",
        properties: {
          approval_choice: {
            type: "string",
            enum: ["ALLOW_ONCE", "ALLOW_OWNER_ALWAYS", "DENY_ONCE"],
          },
        },
        required: ["approval_choice"],
      },
    },
  },
};
const gmailSendApprovalRequest = {
  approval_choice: {
    method: "elicitation/create",
    params: {
      mode: "form",
      message: "This agent needs permission to send 1 external item.",
      requestedSchema: {
        type: "object",
        properties: {
          approval_choice: {
            type: "string",
            enum: ["ALLOW_ONCE", "DENY_ONCE"],
          },
        },
        required: ["approval_choice"],
      },
    },
  },
};

test("explicit Gmail read requests receive only one-time read approval", () => {
  assert.equal(isExplicitGmailReadRequest("Find the internship mail from Gmail"), true);
  assert.equal(isExplicitGmailReadRequest("Is there any mail I got today?"), true);
  assert.deepEqual(
    createGmailReadApprovalResponse(readApprovalRequest, true),
    {
      approval_choice: {
        action: "accept",
        content: { approval_choice: "ALLOW_ONCE" },
      },
    }
  );
});

test("email sending requires a direct request and a separate send confirmation", () => {
  assert.equal(
    isExplicitGmailSendRequest(
      "Send a test mail to 01617711924_aids@vipstc.edu.in"
    ),
    true
  );
  assert.equal(
    isExplicitGmailSendRequest("Make my agent capable of sending mails"),
    false
  );
  assert.equal(
    isExplicitGmailSendRequest("How can I send an email?"),
    false
  );
  assert.equal(isGmailSendConfirmation("SEND"), true);
  assert.equal(isGmailSendConfirmation("send it to everyone"), false);
  assert.equal(
    getGmailSendConfirmationToken("CONFIRM SEND A1B2C3D4"),
    "A1B2C3D4"
  );
  assert.deepEqual(
    createGmailSendApprovalResponse(
      gmailSendApprovalRequest,
      true,
      "send_message"
    ),
    {
      approval_choice: {
        action: "accept",
        content: { approval_choice: "ALLOW_ONCE" },
      },
    }
  );
  assert.equal(
    createGmailSendApprovalResponse(
      gmailSendApprovalRequest,
      false,
      "send_message"
    ),
    null
  );
  assert.equal(
    createGmailSendApprovalResponse(
      gmailSendApprovalRequest,
      true,
      "get_message"
    ),
    null
  );
});

test("explicit Calendar read requests get one-time approval only for read tools", () => {
  assert.equal(isExplicitCalendarReadRequest("What meetings do I have coming up?"), true);
  assert.equal(isExplicitCalendarReadRequest("Create a Calendar event"), false);
  assert.deepEqual(
    createCalendarReadApprovalResponse(
      calendarReadApprovalRequest,
      true,
      "list_events"
    ),
    {
      approval_choice: {
        action: "accept",
        content: { approval_choice: "ALLOW_ONCE" },
      },
    }
  );
  assert.deepEqual(
    createCalendarReadApprovalResponse(
      calendarReadApprovalRequest,
      true,
      "list_calendars"
    ),
    {
      approval_choice: {
        action: "accept",
        content: { approval_choice: "ALLOW_ONCE" },
      },
    }
  );
  assert.equal(
    createCalendarReadApprovalResponse(
      calendarReadApprovalRequest,
      true,
      "create_event"
    ),
    null
  );
});

test("Calendar deletion requires a direct request and exact one-time confirmation", () => {
  assert.equal(isExplicitCalendarDeleteRequest("Remove this event"), true);
  assert.equal(isExplicitCalendarDeleteRequest("How do I enable delete support?"), false);
  assert.equal(isExplicitCalendarDeleteRequest("I don't want you to delete it"), false);
  assert.equal(isExplicitCalendarDeleteRequest("Delete the unread email"), false);
  assert.equal(
    getCalendarDeleteConfirmationToken("CONFIRM DELETE 12AB34CD"),
    "12AB34CD"
  );
  assert.equal(getCalendarDeleteConfirmationToken("CONFIRM DELETE"), null);
  assert.deepEqual(
    createCalendarDeleteApprovalResponse(
      calendarDeleteApprovalRequest,
      true,
      "delete_event"
    ),
    {
      approval_choice: {
        action: "accept",
        content: { approval_choice: "ALLOW_ONCE" },
      },
    }
  );
  assert.deepEqual(
    createCalendarDeleteApprovalResponse(
      {
        approval_choice: {
          ...calendarDeleteApprovalRequest.approval_choice,
          params: {
            ...calendarDeleteApprovalRequest.approval_choice.params,
            message: "Confirm this one-time action.",
            requestedSchema: {
              ...calendarDeleteApprovalRequest.approval_choice.params
                .requestedSchema,
              properties: {
                approval_choice: {
                  type: "string",
                  enum: ["ALLOW_ONCE", "ALLOW_OWNER_ALWAYS"],
                },
              },
            },
          },
        },
      },
      true,
      "delete_event"
    ),
    {
      approval_choice: {
        action: "accept",
        content: { approval_choice: "ALLOW_ONCE" },
      },
    }
  );
  assert.equal(
    createCalendarDeleteApprovalResponse(
      calendarDeleteApprovalRequest,
      true,
      "update_event"
    ),
    null
  );
});

test("approval is not granted without explicit intent or the expected consent form", () => {
  assert.equal(
    createGmailReadApprovalResponse(readApprovalRequest, false),
    null
  );
  assert.equal(
    createGmailReadApprovalResponse(
      {
        ...readApprovalRequest,
        approval_choice: {
          ...readApprovalRequest.approval_choice,
          params: {
            ...readApprovalRequest.approval_choice.params,
            message: "Allow an unrelated action?",
          },
        },
      },
      true
    ),
    null
  );
});
