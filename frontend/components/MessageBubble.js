"use client";

import { Bot } from "lucide-react";
import { glassPanel } from "@/lib/utils";

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((?:https?:\/\/)[^)]+\))/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={index} className="rounded bg-black/20 px-1 py-0.5 text-xs">{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (link) return <a key={index} href={link[2]} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{link[1]}</a>;
    return <span key={index}>{part}</span>;
  });
}

function renderMessageContent(content) {
  return content.split("\n").map((line, index) => {
    if (/^[-*]\s/.test(line)) {
      return <div key={index} className="ml-2 flex gap-2"><span>•</span><span>{renderInline(line.replace(/^[-*]\s/, ""))}</span></div>;
    }
    return <div key={index}>{renderInline(line)}{index < content.split("\n").length - 1 && <br />}</div>;
  });
}

export default function MessageBubble({ message }) {
  const isUser = message.role === "user";
  if (message.role === "system") {
    return <div className="mx-auto my-2 text-center text-xs text-white/40">{message.content}</div>;
  }
  return (
    <div className={`flex items-end gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/10">
          <Bot className="h-4 w-4" />
        </div>
      )}
      <div className={`max-w-[82%] sm:max-w-[70%] ${isUser ? "rounded-3xl rounded-br-md bg-white px-4 py-3 text-zinc-950" : `${glassPanel} px-4 py-3 text-white`}`}>
        <div className="whitespace-pre-wrap text-sm leading-6">{renderMessageContent(message.content)}</div>
        {message.imageUrl && (
          <img src={message.imageUrl} alt="Attached" className="mt-3 max-h-52 rounded-xl object-cover" />
        )}
        <div className={`mt-1 text-[10px] ${isUser ? "text-zinc-500" : "text-white/35"}`}>
          {message.timestamp}
        </div>
      </div>
    </div>
  );
}
