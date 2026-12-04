import clsx from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const glassPanel =
  "border border-white/10 bg-white/5 backdrop-blur-xl shadow-lg rounded-3xl";
export const whiteButton =
  "bg-white text-zinc-950 hover:bg-white/90 focus-visible:ring-white";
export const ghostButton =
  "border border-white/10 bg-transparent text-white hover:bg-white/10";
export const fieldClass =
  "border-white/10 bg-white/5 text-white placeholder:text-white/40 focus-visible:border-white/30 focus-visible:ring-white/20";
export const hideScrollbar =
  "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
export const menuContent =
  "border-white/10 bg-zinc-950/95 text-white backdrop-blur-xl";
