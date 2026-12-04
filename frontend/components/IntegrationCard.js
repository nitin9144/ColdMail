"use client";

import { Mail, CalendarDays, Camera, Check, Plug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { glassPanel, ghostButton, whiteButton } from "@/lib/utils";

const icons = { gmail: Mail, calendar: CalendarDays, instagram: Camera };

export default function IntegrationCard({ provider, data, onToggle, loading }) {
  const Icon = icons[provider] || Plug;
  const title = provider.charAt(0).toUpperCase() + provider.slice(1);
  return (
    <article className={`${glassPanel} p-5`}>
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-1 truncate text-xs text-white/45">
            {data.connected ? data.accountName : "Not connected"}
          </p>
        </div>
        {data.connected && <Check className="h-4 w-4 text-emerald-300" />}
      </div>
      <Button
        type="button"
        disabled={loading}
        onClick={() => onToggle(provider, data.connected)}
        className={`${data.connected ? ghostButton : whiteButton} mt-5 h-10 w-full rounded-xl text-sm`}
      >
        {loading ? "Please wait..." : data.connected ? "Disconnect" : "Connect"}
      </Button>
    </article>
  );
}
