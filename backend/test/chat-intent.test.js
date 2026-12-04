import assert from "node:assert/strict";
import test from "node:test";
import {
  findExactCalendarEventMatches,
  getGmailSendDetails,
  getCalendarDayRangeFromText,
  isCalendarDeleteConfirmation,
  getRequestedServices,
  hasActiveCalendarDeleteIntent,
} from "../controllers/chat.controller.js";

test("mail wording selects Gmail without requiring the word Gmail", () => {
  assert.deepEqual(getRequestedServices("Is there any mail I got today?"), [
    "gmail",
  ]);
  assert.deepEqual(getRequestedServices("Show today's messages"), ["gmail"]);
});

test("Gmail send previews validate and display the exact supported fields", () => {
  assert.deepEqual(
    getGmailSendDetails({
      to: "01617711924_aids@vipstc.edu.in",
      subject: "Test email",
      body: "This is a test.",
      cc: ["copy@example.com"],
    }),
    {
      to: "01617711924_aids@vipstc.edu.in",
      cc: "copy@example.com",
      bcc: "",
      subject: "Test email",
      body: "This is a test.",
    }
  );
  assert.throws(
    () =>
      getGmailSendDetails({
        to: "not-an-email",
        subject: "Test",
        body: "Message",
      }),
    /invalid address/
  );
  assert.throws(
    () =>
      getGmailSendDetails({
        to: "person@example.com",
        subject: "Test",
        body: "Message",
        attachments: ["hidden"],
      }),
    /unsupported fields/
  );
});

test("calendar wording selects Calendar and mixed requests select both", () => {
  assert.deepEqual(getRequestedServices("What meetings do I have today?"), [
    "calendar",
  ]);
  assert.deepEqual(getRequestedServices("Remove this event"), ["calendar"]);
  assert.equal(
    getRequestedServices("Find a meeting invite in my email"),
    undefined
  );
  assert.equal(getRequestedServices("Hi"), undefined);
});

test("event details continue a recent explicit deletion request", () => {
  const history = [
    { role: "user", content: "Delete the class schedule from my calendar" },
    {
      role: "assistant",
      content:
        "I couldn't find it. Please provide the exact title, date, or time.",
    },
  ];

  assert.equal(
    hasActiveCalendarDeleteIntent("Class Friday, 4 December, 4:00-5:00pm", history),
    true
  );
  assert.equal(
    hasActiveCalendarDeleteIntent("Find today's unread emails", history),
    false
  );
  assert.equal(
    hasActiveCalendarDeleteIntent(
      "Class Friday, 4 December",
      [
        ...history,
        { role: "user", content: "I don't want you to delete it" },
      ]
    ),
    false
  );
});

test("short delete-this-schedule follow-ups are routed to Calendar", () => {
  assert.equal(hasActiveCalendarDeleteIntent("now delete this schedule"), true);
  assert.deepEqual(getRequestedServices("now delete this schedule"), [
    "calendar",
  ]);
});

test("date-specific deletion lookups use a timezone-free local day range", () => {
  assert.deepEqual(getCalendarDayRangeFromText("2026-12-06"), {
    startTime: "2026-12-06T00:00:00",
    endTime: "2026-12-07T00:00:00",
  });
  assert.deepEqual(getCalendarDayRangeFromText("2026‑12‑06"), {
    startTime: "2026-12-06T00:00:00",
    endTime: "2026-12-07T00:00:00",
  });
  assert.deepEqual(
    getCalendarDayRangeFromText(
      "Class Friday, 4 December 2026, 4:00-5:00pm",
      new Date("2026-01-01T00:00:00Z")
    ),
    {
      startTime: "2026-12-04T00:00:00",
      endTime: "2026-12-05T00:00:00",
    }
  );
  assert.equal(
    getCalendarDayRangeFromText("Class on February 30, 2026"),
    null
  );
});

test("exact deletion lookup matches the event title and supplied time range", () => {
  const event = {
    summary: "Class",
    start: { dateTime: "2026-12-04T16:00:00+05:30" },
    end: { dateTime: "2026-12-04T17:00:00+05:30" },
  };
  assert.deepEqual(
    findExactCalendarEventMatches(
      [event],
      "Class Friday, 4 December, 4:00-5:00pm"
    ),
    [event]
  );
  assert.deepEqual(
    findExactCalendarEventMatches(
      [event],
      "Class Friday, 4 December, 5:00-6:00pm"
    ),
    []
  );
});

test("follow-up deletion uses the created event title without treating assistant time as user input", () => {
  const event = {
    summary: "Adobe Firefly Offer Deadline",
    start: { dateTime: "2026-12-06T09:00:00Z" },
    end: { dateTime: "2026-12-06T09:15:00Z" },
  };
  const conversation = [
    "Adobe Firefly offer ends 2026-12-06. Schedule a reminder for this.",
    "Your reminder has been created for Adobe Firefly Offer Deadline on 2026-12-06 from 03:30 AM to 03:45 AM IST (09:00–09:15 AM UTC).",
    "now delete this schedule",
  ].join("\n");
  const userMessages = [
    "Adobe Firefly offer ends 2026-12-06. Schedule a reminder for this.",
    "now delete this schedule",
  ].join("\n");

  assert.deepEqual(
    findExactCalendarEventMatches([event], conversation, userMessages),
    [event]
  );
});

test("short natural-language deletion confirmations are recognized", () => {
  assert.equal(isCalendarDeleteConfirmation("confirm"), true);
  assert.equal(isCalendarDeleteConfirmation("yes"), true);
  assert.equal(isCalendarDeleteConfirmation("confirm the meeting time"), false);
});
