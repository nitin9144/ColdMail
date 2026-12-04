import mongoose from "mongoose";
import { z } from "zod";
import Agent, { ALLOWED_AGENT_TOOLS } from "../models/agent.model.js";

const createAgentSchema = z.object({
  name: z.string().trim().min(1, "Agent name is required").max(100),
  instructions: z.string().trim().min(1, "Instructions are required"),
  knowledgeBase: z.string().trim().min(1, "Knowledge base is required"),
  tools: z
    .array(z.enum(ALLOWED_AGENT_TOOLS))
    .optional()
    .default([]),
});

export async function createAgent(req, res, next) {
  try {
    const parsed = createAgentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }

    const { name, instructions, knowledgeBase, tools } = parsed.data;
    const duplicate = await Agent.findOne({
      userId: req.user._id,
      name,
    }).collation({ locale: "en", strength: 2 });

    if (duplicate) {
      return res.status(400).json({ message: "Agent name should be unique" });
    }

    const agent = await Agent.create({
      userId: req.user._id,
      name,
      instructions,
      knowledgeBase,
      tools,
    });

    res.json(agent);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ message: "Agent name should be unique" });
    }
    next(error);
  }
}

export async function getAllAgents(req, res, next) {
  try {
    const agents = await Agent.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.json(agents);
  } catch (error) {
    next(error);
  }
}

export async function deleteAgent(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Agent not found" });
    }

    const agent = await Agent.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });
    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }

    res.json({ message: "Agent deleted successfully" });
  } catch (error) {
    next(error);
  }
}
