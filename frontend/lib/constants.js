export const AVAILABLE_TOOLS = [
  { id: "web_search", name: "Web Search", description: "Search the latest information online" },
  { id: "read_emails", name: "Read Emails", description: "Read and summarize email messages" },
  { id: "send_email", name: "Send Email", description: "Draft and send emails" },
  { id: "list_calendar_events", name: "List Calendar Events", description: "View upcoming calendar events" },
  { id: "create_calendar_event", name: "Create Calendar Event", description: "Create meetings and events" },
  { id: "analyze_image", name: "Analyze Image", description: "Understand attached images" },
  { id: "post_instagram", name: "Post to Instagram", description: "Create an Instagram post" },
];

export const APPROVAL_TOOLS = [
  "send_email",
  "create_calendar_event",
  "post_instagram",
];

export const PLANS = [
  { id: "starter", name: "Starter", credits: 5000, price: 499, description: "For personal projects", popular: false },
  { id: "pro", name: "Pro", credits: 15000, price: 999, description: "For active builders", popular: true },
  { id: "business", name: "Business", credits: 50000, price: 1999, description: "For advanced workflows", popular: false },
];
