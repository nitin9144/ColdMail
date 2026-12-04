import mongoose from "mongoose";

export const ALLOWED_AGENT_TOOLS = [
  "web_search",
  "read_emails",
  "send_email",
  "list_calendar_events",
  "create_calendar_event",
  "analyze_image",
  "post_instagram",
];

const agentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    knowledgeBase: { type: String, required: true, trim: true },
    instructions: { type: String, required: true, trim: true },
    tools: [
      {
        type: String,
        trim: true,
        enum: ALLOWED_AGENT_TOOLS,
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

agentSchema.index(
  { userId: 1, name: 1 },
  {
    unique: true,
    collation: { locale: "en", strength: 2 },
  }
);

export default mongoose.models.Agent || mongoose.model("Agent", agentSchema);
