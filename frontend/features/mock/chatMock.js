export function generateMockReply(message, agent = null) {
  const text = message.trim();
  if (text.length === 0) {
    return { type: "message", aiResponse: "What would you like help with?" };
  }

  if (/email/i.test(text) && agent?.tools?.includes("send_email")) {
    const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    return {
      type: "approval_required",
      toolName: "send_email",
      args: {
        to: emailMatch?.[0] || "recipient@example.com",
        subject: "Hello from Automate AI",
        body: `Regarding: ${text}`,
      },
      message: "I can send this email. Please review the details.",
    };
  }
  if (/email/i.test(text) && agent) {
    return { type: "message", aiResponse: `${agent.name} doesn't have the send_email tool enabled.` };
  }
  if (/calendar|meeting|schedule/i.test(text) && agent?.tools?.includes("create_calendar_event")) {
    const scheduleMatch = text.match(/tomorrow(?: at)?\s*[0-9: ]*(?:am|pm)?/i);
    return {
      type: "approval_required",
      toolName: "create_calendar_event",
      args: {
        title: "Meeting",
        startTime: scheduleMatch?.[0]?.trim() || "Tomorrow at 8:00 PM",
        endTime: "Tomorrow at 9:00 PM",
      },
      message: "I prepared a calendar event. Please review it.",
    };
  }
  if (/calendar|meeting|schedule/i.test(text) && agent) {
    return { type: "message", aiResponse: `${agent.name} doesn't have the create_calendar_event tool enabled.` };
  }
  if (/instagram|post/i.test(text) && agent?.tools?.includes("post_instagram")) {
    if (!agent._mockImageUrl) {
      return { type: "message", aiResponse: "Attach an image and I can prepare an Instagram post for approval." };
    }
    return {
      type: "approval_required",
      toolName: "post_instagram",
      args: {
        imageUrl: agent._mockImageUrl,
        caption: "Created with Automate AI",
      },
      message: "I prepared an Instagram post. Please review it.",
    };
  }
  if (/instagram|post/i.test(text) && agent) {
    return { type: "message", aiResponse: `${agent.name} doesn't have the post_instagram tool enabled.` };
  }
  if (/search|weather|news/i.test(text) && agent?.tools?.includes("web_search")) {
    return {
      type: "message",
      aiResponse: `Here is a mock search summary for "${text}":\n\n- The latest information is trending across this topic.\n- Key sources and live updates would appear here in real mode.\n- Ask a follow-up for a deeper summary.`,
    };
  }
  if (/search|weather|news/i.test(text) && agent) {
    return { type: "message", aiResponse: `${agent.name} doesn't have the web_search tool enabled.` };
  }
  return {
    type: "message",
    aiResponse: `Thanks for your message: "${text}"${agent ? `\n\nI’m ready to help as ${agent.name}.` : ""}`,
  };
}
