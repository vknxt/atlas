"use client";
import { useEffect, useEffectEvent } from "react";

const channel = "atlas-session-change";
const checkEvent = "atlas-check-session";
let sender: string | undefined;

export function announceSessionChange() {
  // No identifiers or account data cross tabs.
  if (typeof BroadcastChannel === "undefined") return;
  const bus = new BroadcastChannel(channel);
  sender ??= crypto.randomUUID();
  bus.postMessage(sender);
  bus.close();
}

export function checkSession() {
  window.dispatchEvent(new Event(checkEvent));
}

export function useSessionWatch(
  tag: string | undefined,
  onExpired: () => void,
) {
  const expire = useEffectEvent((checked: string) => {
    if (tag === checked) onExpired();
  });
  useEffect(() => {
    if (!tag) return;
    let active = true;
    let running = false;
    let queued = false;
    const controller = new AbortController();
    async function check() {
      if (!active || !tag) return;
      if (running) {
        queued = true;
        return;
      }
      running = true;
      try {
        const response = await fetch("/api?view=session", {
          cache: "no-store",
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(15000),
          ]),
        });
        if (response.status !== 401 && !response.ok) return;
        const state = response.status === 401 ? null : await response.json();
        if (active && state?.tag !== tag) expire(tag);
      } catch {
        // Keep local work intact during temporary network failures.
      } finally {
        running = false;
        if (queued) {
          queued = false;
          void check();
        }
      }
    }
    const visible = () => {
      if (!document.hidden) void check();
    };
    // Revocation on another device does not send a BroadcastChannel event.
    // Only visible signed-in tabs poll, without extending the session.
    const timer = window.setInterval(visible, 60000);
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) void check();
    };
    const bus =
      typeof BroadcastChannel === "undefined"
        ? null
        : new BroadcastChannel(channel);
    if (bus)
      bus.onmessage = (event) => {
        if (event.data !== sender) void check();
      };
    window.addEventListener(checkEvent, check);
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("pageshow", restore);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(timer);
      bus?.close();
      window.removeEventListener(checkEvent, check);
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("pageshow", restore);
    };
  }, [tag]);
}
