const calendarReadOnlyTools = new Set([
  "list_calendars",
  "list_events",
  "get_event",
  "search_events",
]);
const calendarDeleteTools = new Set(["delete_event"]);
const gmailSendTools = new Set(["send_message"]);

export function isExplicitGmailSendRequest(message) {
  const asksAboutCapability =
    /\b(?:how\s+(?:can|do)|make|enable|support|capable)\b.{0,60}\b(?:send|sending|email|mail)\b/i.test(
      message
    );
  return (
    !asksAboutCapability &&
    /\b(?:send|email)\b/i.test(message) &&
    (/\bto\b/i.test(message) || /[^\s@]+@[^\s@]+/.test(message))
  );
}

export function getGmailSendConfirmationToken(message) {
  const match = message.trim().match(/^CONFIRM SEND ([A-F0-9]{8})$/i);
  return match?.[1].toUpperCase() || null;
}

export function isGmailSendConfirmation(message) {
  return /^\s*send[.!]?\s*$/i.test(message);
}

export function isExplicitCalendarReadRequest(message) {
  const mentionsCalendar =
    /\b(calendar|meetings?|events?|schedules?|appointments?)\b/i.test(message);
  const asksToRead =
    /\b(what|which|when|where|find|search|check|show|list|read|see|look up|any|upcoming|coming up|do i have|is there)\b/i.test(
      message
    );
  return mentionsCalendar && asksToRead;
}

export function isExplicitCalendarDeleteRequest(message) {
  const asksToChangeFeature =
    /\b(how can i|how do i|make my agent|add support|enable support)\b/i.test(
      message
    );
  const declinesDeletion =
    /\b(?:don't|do not|never|not)\s+(?:want\s+(?:you\s+to\s+)?)?(?:delete|remove|cancel)\b/i.test(
      message
    );
  const mentionsCalendarTarget =
    /\b(calendar|events?|meetings?|appointments?|schedules?|occurrences?|series|this|that|it|one)\b/i.test(
      message
    );
  const mentionsEmail =
    /\b(gmail|inbox|e-?mails?|mails?|messages?)\b/i.test(message);
  return (
    !asksToChangeFeature &&
    !declinesDeletion &&
    mentionsCalendarTarget &&
    !mentionsEmail &&
    /\b(delete|remove|cancel)\b/i.test(message)
  );
}

export function getCalendarDeleteConfirmationToken(message) {
  const match = message.trim().match(/^CONFIRM DELETE ([A-F0-9]{8})$/i);
  return match?.[1].toUpperCase() || null;
}

function createOneTimeApprovalResponse(
  inputRequests,
  explicitlyRequested,
  permission
) {
  if (!explicitlyRequested) return null;

  const entries = Object.entries(inputRequests || {});
  if (entries.length !== 1) return null;

  const [requestName, inputRequest] = entries[0];
  if (
    inputRequest?.method !== "elicitation/create" ||
    !inputRequest.params
  ) {
    return null;
  }
  const request = inputRequest.params;
  const schema = request.requestedSchema;
  const properties = schema?.properties || {};
  const choice = properties[requestName];
  const permissionMatches =
    typeof request.message === "string" &&
    new RegExp(`\\bpermission to ${permission}\\b`, "i").test(
      request.message
    );
  if (
    request.mode !== "form" ||
    !permissionMatches ||
    schema?.type !== "object" ||
    Object.keys(properties).length !== 1 ||
    !schema.required?.includes(requestName) ||
    choice?.type !== "string" ||
    !choice.enum?.includes("ALLOW_ONCE") ||
    !choice.enum?.includes("DENY_ONCE")
  ) {
    return null;
  }

  return {
    [requestName]: {
      action: "accept",
      content: { [requestName]: "ALLOW_ONCE" },
    },
  };
}

function createOneTimeReadApprovalResponse(inputRequests, explicitlyRequested) {
  return createOneTimeApprovalResponse(
    inputRequests,
    explicitlyRequested,
    "read"
  );
}

export function isExplicitGmailReadRequest(message) {
  const mentionsMail = /\b(gmail|inbox|e-?mail|emails|mail|messages?)\b/i.test(
    message
  );
  const asksToRead = /\b(find|search|look\s+(for|up)|check|show|read|summari[sz]e|list|which|what|any|important|unread|is there|do i have|tell me)\b/i.test(
    message
  );
  return mentionsMail && asksToRead;
}

export function createGmailReadApprovalResponse(
  inputRequests,
  explicitlyRequested
) {
  return createOneTimeReadApprovalResponse(inputRequests, explicitlyRequested);
}

export function createGmailSendApprovalResponse(
  inputRequests,
  explicitlyConfirmed,
  toolName
) {
  if (!gmailSendTools.has(toolName)) return null;
  return createOneTimeApprovalResponse(
    inputRequests,
    explicitlyConfirmed,
    "send"
  );
}

export function createCalendarReadApprovalResponse(
  inputRequests,
  explicitlyRequested,
  toolName
) {
  if (!calendarReadOnlyTools.has(toolName)) return null;
  return createOneTimeReadApprovalResponse(inputRequests, explicitlyRequested);
}

export function createCalendarDeleteApprovalResponse(
  inputRequests,
  explicitlyConfirmed,
  toolName
) {
  if (!explicitlyConfirmed || !calendarDeleteTools.has(toolName)) return null;

  const entries = Object.entries(inputRequests || {});
  if (entries.length !== 1) return null;

  const [requestName, inputRequest] = entries[0];
  if (
    inputRequest?.method !== "elicitation/create" ||
    inputRequest.params?.mode !== "form"
  ) {
    return null;
  }
  const schema = inputRequest.params.requestedSchema;
  const properties = schema?.properties || {};
  const choice = properties[requestName];
  if (
    schema?.type !== "object" ||
    Object.keys(properties).length !== 1 ||
    !schema.required?.includes(requestName) ||
    choice?.type !== "string" ||
    !choice.enum?.includes("ALLOW_ONCE")
  ) {
    return null;
  }

  return {
    [requestName]: {
      action: "accept",
      content: { [requestName]: "ALLOW_ONCE" },
    },
  };
}
