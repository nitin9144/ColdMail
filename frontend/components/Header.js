"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, LogOut, Workflow } from "lucide-react";
import toast from "react-hot-toast";
import { logout } from "@/features/auth";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || error.message || "Unable to sign out"
      );
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#09090b]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="Go to assistant" className="flex items-center gap-2 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-zinc-950">
            <Workflow className="h-5 w-5" />
          </span>
          <span>Mail & Calendar</span>
        </Link>
        {pathname !== "/login" && (
          <nav className="flex items-center gap-2">
            <Link
              href="/integrations"
              aria-current={pathname === "/integrations" ? "page" : undefined}
              className={`flex h-10 items-center gap-2 rounded-xl border px-3 text-sm transition ${
                pathname === "/integrations"
                  ? "border-white/20 bg-white/10"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
              }`}
            >
              <CalendarDays className="h-4 w-4" />
              Connections
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 text-sm transition hover:bg-white/10"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
