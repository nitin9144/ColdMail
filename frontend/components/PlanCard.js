"use client";

import { Coins, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { glassPanel, ghostButton, whiteButton } from "@/lib/utils";

export default function PlanCard({ plan, onBuy, loading }) {
  return (
    <article className={`${glassPanel} relative p-6 ${plan.popular ? "border-violet-400/40 bg-violet-400/[0.08]" : ""}`}>
      {plan.popular && (
        <span className="absolute right-4 top-4 rounded-full bg-violet-400 px-2.5 py-1 text-[10px] font-semibold text-white">POPULAR</span>
      )}
      <h2 className="text-xl font-semibold">{plan.name}</h2>
      <p className="mt-2 text-sm text-white/45">{plan.description}</p>
      <div className="mt-6 flex items-end gap-1">
        <span className="text-4xl font-semibold">₹{plan.price}</span>
        <span className="pb-1 text-sm text-white/40">/ once</span>
      </div>
      <div className="mt-5 flex items-center gap-2 rounded-xl bg-white/5 px-3 py-3 text-sm">
        <Coins className="h-4 w-4 text-amber-300" />
        {plan.credits.toLocaleString()} credits
      </div>
      <ul className="mt-5 space-y-2 text-sm text-white/65">
        {["Instant credit delivery", "Mock checkout ready", "Use across all agents"].map((feature) => (
          <li key={feature} className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-300" />{feature}</li>
        ))}
      </ul>
      <Button type="button" disabled={loading} onClick={() => onBuy(plan)} className={`${plan.popular ? whiteButton : ghostButton} mt-6 h-11 w-full rounded-xl`}>
        {loading ? "Processing..." : "Buy now"}
      </Button>
    </article>
  );
}
