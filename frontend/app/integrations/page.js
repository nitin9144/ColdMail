"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Mail, PlugZap } from "lucide-react";
import { getMe } from "@/features/auth";
import { getIntegrations } from "@/features/integration";
import { glassPanel } from "@/lib/utils";

const services = [
  {
    id: "gmail",
    title: "Gmail",
    icon: Mail,
    envName: "GMAIL_MCP_URL",
    oauthName: "GMAIL_MCP_CLIENT_ID",
    secretName: "GMAIL_MCP_CLIENT_SECRET",
  },
  {
    id: "calendar",
    title: "Google Calendar",
    icon: CalendarDays,
    envName: "CALENDAR_MCP_URL",
    oauthName: "CALENDAR_MCP_CLIENT_ID",
    secretName: "CALENDAR_MCP_CLIENT_SECRET",
  },
];

const backendUrl = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000")
  .replace(/\/$/, "");

export default function IntegrationsPage() {
  const router = useRouter();
  const [integrations, setIntegrations] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getMe()
      .then(() => getIntegrations())
      .then((items) => active && setIntegrations(items))
      .catch((caught) => {
        if (!active) return;
        if (caught?.response?.status === 401) {
          router.replace("/login");
          return;
        }
        setError(
          caught?.response?.data?.message ||
            caught.message ||
            "Unable to load MCP connection status"
        );
      });
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
          <PlugZap className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold">Connections</h1>
          <p className="mt-1 text-sm text-white/50">
            Only Gmail and Google Calendar MCP servers are used.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {services.map(({ id, title, icon: Icon, envName, oauthName, secretName }) => {
          const configured = integrations?.[id]?.configured;
          const connected = integrations?.[id]?.connected;
          return (
            <article key={id} className={`${glassPanel} p-5`}>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-semibold">{title}</h2>
                  <p className="mt-1 text-xs text-white/45">
                    {integrations === null
                      ? "Checking configuration..."
                      : connected
                        ? "Connected"
                        : configured
                          ? "Ready to connect"
                          : "OAuth settings required"}
                  </p>
                </div>
              </div>
              <p className="mt-5 text-sm text-white/55">
                {configured
                  ? connected
                    ? "Your Google account is connected."
                    : `Connect your Google account to authorize ${title} access.`
                  : (
                      <>
                        Set <code className="text-white/80">{envName}</code>,{" "}
                        <code className="text-white/80">{oauthName}</code>, and{" "}
                        <code className="text-white/80">{secretName}</code> in{" "}
                        <code className="text-white/80">backend/.env</code>, enable
                        OAuth, then restart the backend.
                      </>
                    )}
              </p>
              <a
                href={`${backendUrl}/api/integrations/${id}/connect${connected ? "?reauthorize=true" : ""}`}
                className="mt-5 inline-flex h-10 items-center rounded-xl bg-white px-4 text-sm font-medium text-zinc-950 transition hover:bg-white/90"
              >
                {connected ? "Reconnect Google account" : "Connect Google account"}
              </a>
            </article>
          );
        })}
      </div>

      <section className={`${glassPanel} mt-6 p-5`}>
        <h2 className="font-semibold">Connect your MCP servers</h2>
        <p className="mt-2 text-sm leading-6 text-white/55">
          Set your Google OAuth client ID and secret in{" "}
          <code className="text-white/80">backend/.env</code>, then add the
          callback URLs shown there to the OAuth client&apos;s authorized
          redirect URIs in Google Cloud. The backend stores OAuth tokens
          encrypted; the frontend never receives them.
        </p>
      </section>
    </main>
  );
}
