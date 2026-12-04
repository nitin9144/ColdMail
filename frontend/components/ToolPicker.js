"use client";

import { Check } from "lucide-react";
import { AVAILABLE_TOOLS, APPROVAL_TOOLS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function ToolPicker({ selected, onChange }) {
  function toggle(id) {
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {AVAILABLE_TOOLS.map((tool) => {
        const active = selected.includes(tool.id);
        return (
          <button
            key={tool.id}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(tool.id)}
            className={cn(
              "flex min-h-24 items-start gap-3 rounded-2xl border p-4 text-left transition",
              active ? "border-violet-400/50 bg-violet-400/10" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
            )}
          >
            <span className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", active ? "border-white bg-white text-zinc-950" : "border-white/25")}>
              {active && <Check className="h-3 w-3" />}
            </span>
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-2 text-sm font-medium">
                {tool.name}
                {APPROVAL_TOOLS.includes(tool.id) && (
                  <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-2 py-0.5 text-[10px] text-amber-200">Needs approval</span>
                )}
              </span>
              <span className="mt-1 block text-xs leading-5 text-white/45">{tool.description}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
