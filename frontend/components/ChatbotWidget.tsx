"use client";

import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import Script from "next/script";

const CHATBOT_ID = "fzEdQ7jBjllp2lTjBP78T";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

declare global {
  interface Window {
    chatbase: ((...args: unknown[]) => void) & {
      q?: unknown[][];
    };
  }
}

function initChatbase() {
  if (!window.chatbase || (window.chatbase("getState") as unknown) !== "initialized") {
    window.chatbase = ((...args: unknown[]) => {
      if (!window.chatbase.q) {
        window.chatbase.q = [];
      }
      window.chatbase.q.push(args);
    }) as typeof window.chatbase;
    window.chatbase = new Proxy(window.chatbase, {
      get(target, prop: string) {
        if (prop === "q") return target.q;
        return (...args: unknown[]) => target(prop, ...args);
      },
    }) as typeof window.chatbase;
  }
}

export function ChatbotWidget() {
  const { user, token, isAuthenticated } = useAuth();

  // Initialize chatbase queue on mount
  useEffect(() => {
    initChatbase();
  }, []);

  // Identify the user with Chatbase when they log in
  useEffect(() => {
    if (!isAuthenticated || !user || !token) return;

    async function identifyUser() {
      try {
        const res = await fetch(`${API_BASE_URL}/chatbot-token/`, {
          headers: { Authorization: `Token ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();

        if (window.chatbase) {
          window.chatbase("identify", { token: data.token });
        }
      } catch {
        // Silently fail — chatbot works without identity too
      }
    }

    identifyUser();
  }, [isAuthenticated, user, token]);

  return (
    <Script
      id={CHATBOT_ID}
      src="https://www.chatbase.co/embed.min.js"
      strategy="lazyOnload"
      data-domain="www.chatbase.co"
    />
  );
}
