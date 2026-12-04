"use client";

import { useEffect, useRef } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fieldClass, glassPanel, whiteButton } from "@/lib/utils";

export default function ChatInput({ value, onChange, onSend, loading }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = "44px";
    textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 128)}px`;
  }, [value]);

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  }

  return (
    <div className="sticky bottom-0 z-20 border-t border-white/5 bg-[#09090b]/80 px-3 py-3 backdrop-blur-xl sm:px-6">
      <div className={`${glassPanel} mx-auto max-w-3xl rounded-2xl p-2`}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          rows={1}
          aria-label="Message"
          placeholder="Ask about your email or calendar..."
          className={`${fieldClass} max-h-32 min-h-11 w-full resize-none rounded-xl border-0 bg-transparent px-3 py-3 text-sm outline-none`}
        />
        <div className="flex justify-end">
          <Button type="button" onClick={onSend} disabled={!value.trim() || loading} aria-label="Send message" className={`${whiteButton} h-9 w-9 rounded-xl p-0`}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
