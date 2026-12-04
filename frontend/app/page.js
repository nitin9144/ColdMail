"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Mail, MessageSquareText } from "lucide-react";
import ChatInput from "@/components/ChatInput";
import MessageBubble from "@/components/MessageBubble";
import { chat } from "@/features/chat";
import { getMe } from "@/features/auth";

const suggestions = [
  { icon: Mail, text: "Is there any important unread mail in my inbox?" },
  { icon: CalendarDays, text: "What meetings do I have coming up?" },
  { icon: MessageSquareText, text: "Find deadlines in my unread emails" },
];

function timestamp() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Home() {
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    let active = true;
    getMe()
      .then(() => active && setAuthReady(true))
      .catch((error) => {
        if (!active) return;
        if (error?.response?.status === 401) {
          router.replace("/login");
        } else {
          setAuthError(
            error?.response?.data?.message ||
              error.message ||
              "Unable to connect to the backend"
          );
        }
      });
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (!authReady) return;
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading, authReady]);

  async function sendMessage(forcedText) {
    const text = (forcedText ?? input).trim();
    if (!text || loading) return;

    const history = messages
      .slice(-4)
      .map(({ role, content }) => ({ role, content: content.slice(-2000) }));
    setInput("");
    setMessages((items) => [
      ...items,
      { role: "user", content: text, timestamp: timestamp() },
    ]);
    setLoading(true);

    try {
      const response = await chat(text, history);
      setMessages((items) => [
        ...items,
        {
          role: "assistant",
          content: response.aiResponse,
          timestamp: timestamp(),
        },
      ]);
    } catch (error) {
      if (error?.response?.status === 401) {
        router.replace("/login");
        return;
      }
      const message =
        error?.response?.data?.message ||
        error.message ||
        "Unable to send message";
      setMessages((items) => [
        ...items,
        { role: "assistant", content: message, timestamp: timestamp() },
      ]);
    } finally {
      setLoading(false);
    }
  }

  if (!authReady) {
    return (
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl items-center justify-center px-5 text-center">
        <p role={authError ? "alert" : undefined} className="text-sm text-white/60">
          {authError || "Checking your session..."}
        </p>
      </main>
    );
  }

  return (
    <main className="flex h-[calc(100vh-4rem)] min-h-0 flex-col">
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {messages.length === 0 ? (
          <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center px-5 py-12 text-center">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/10 shadow-xl">
              <MessageSquareText className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-semibold sm:text-3xl">
              Your inbox, made easier
            </h1>
            <p className="mt-2 text-sm text-white/55 sm:text-base">
              Ask about Gmail or your Google Calendar. Schedule something when
              you explicitly ask.
            </p>
            <div className="mt-8 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
              {suggestions.map(({ icon: Icon, text }) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => sendMessage(text)}
                  disabled={loading}
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-white/75 transition hover:bg-white/10 disabled:opacity-50"
                >
                  <Icon className="h-4 w-4 shrink-0 text-violet-300" />
                  {text}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6">
            {messages.map((message, index) => (
              <MessageBubble key={`${message.timestamp}-${index}`} message={message} />
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-white/40">
                <span>Checking your connected services...</span>
                <span className="flex gap-1">
                  {[0, 1, 2].map((item) => (
                    <i
                      key={item}
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/60"
                      style={{ animationDelay: `${item * 150}ms` }}
                    />
                  ))}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
      <ChatInput
        value={input}
        onChange={setInput}
        onSend={() => sendMessage()}
        loading={loading}
      />
    </main>
  );
}
