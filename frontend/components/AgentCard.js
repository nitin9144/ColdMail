"use client";

import { Bot, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { glassPanel, ghostButton, whiteButton } from "@/lib/utils";
import { AVAILABLE_TOOLS } from "@/lib/constants";

export default function AgentCard({ agent, onDelete, onUse, deleting }) {
  const toolNames = (agent.tools || []).map((id) => AVAILABLE_TOOLS.find((tool) => tool.id === id)?.name).filter(Boolean);
  return (
    <article className={`${glassPanel} p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10">
            <Bot className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold">{agent.name}</h2>
            <p className="mt-1 text-xs text-white/40">{agent.tools?.length || 0} tools</p>
          </div>
        </div>
        <Button
          type="button"
          aria-label={`Delete ${agent.name}`}
          onClick={() => onDelete(agent)}
          disabled={deleting}
          className={`${ghostButton} h-9 w-9 p-0 text-rose-300`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      {agent.instructions && (
        <p className="mt-4 line-clamp-3 text-sm leading-6 text-white/55">{agent.instructions}</p>
      )}
      {toolNames.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {toolNames.slice(0, 3).map((name) => (
            <span key={name} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-white/60">{name}</span>
          ))}
          {toolNames.length > 3 && <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-white/60">+{toolNames.length - 3}</span>}
        </div>
      )}
      <Button type="button" onClick={() => onUse(agent)} className={`${whiteButton} mt-5 h-10 w-full rounded-xl`}>
        Use agent
      </Button>
    </article>
  );
}
