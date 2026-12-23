"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const endpoint = process.env.NEXT_PUBLIC_METRICS_PATH;
const choice = "mtl-measurement";

export default function Measurement() {
  const path = usePathname();
  const [enabled, setEnabled] = useState(false);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    if (!endpoint) return;
    const sync = () => {
      try {
        setEnabled(localStorage.getItem(choice) === "yes");
      } catch {
        setBlocked(true);
      }
    };
    window.addEventListener("storage", sync);
    const timer = window.setTimeout(sync, 0);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (
      !enabled ||
      !endpoint ||
      !/^\/[a-z0-9/_-]+$/i.test(endpoint) ||
      endpoint.startsWith("//")
    )
      return;
    if (!/^\/[a-z0-9/-]*$/.test(path) || !document.querySelector("h1")) return;
    const send = (event: string) => {
      void fetch(endpoint, {
        method: "POST",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event, path }),
        keepalive: true,
        redirect: "error",
      }).catch(() => {});
    };
    send("pageview");
    try {
      if (!sessionStorage.getItem(choice)) {
        if (localStorage.getItem("mtl-visited")) send("returning_session");
        if (
          document.referrer &&
          /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(
            new URL(document.referrer).hostname,
          )
        )
          send("search_landing");
        localStorage.setItem("mtl-visited", "yes");
        sessionStorage.setItem(choice, "yes");
      }
    } catch {
      /* Storage is optional. */
    }
    if (!path.includes("-calculator")) return;
    let used = false;
    let timer: number;
    const input = (e: Event) => {
      if (
        !(e.target instanceof Element) ||
        !e.target.closest("main input,main select")
      )
        return;
      if (!used) send("calculator_use");
      used = true;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (
          !document.querySelector(
            'main [role="alert"],main :invalid,main [aria-invalid="true"],main input:placeholder-shown',
          ) &&
          Array.from(
            document.querySelectorAll<HTMLInputElement>("main input"),
          ).every((i) => i.value !== "")
        )
          send("calculation_complete");
      }, 800);
    };
    const click = (e: MouseEvent) => {
      if (
        e.target instanceof Element &&
        e.target.closest("[data-related-tools] a")
      )
        send("related_calculator_click");
    };
    document.addEventListener("input", input);
    document.addEventListener("click", click);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("input", input);
      document.removeEventListener("click", click);
    };
  }, [enabled, path]);

  if (!endpoint || path !== "/privacy-policy") return null;
  return (
    <div className="p-4 text-center">
      {blocked ? (
        "Measurement unavailable in this browser."
      ) : (
        <button
          className="rounded-lg border p-3"
          onClick={() => {
            try {
              if (enabled) {
                localStorage.removeItem(choice);
                localStorage.removeItem("mtl-visited");
                sessionStorage.removeItem(choice);
              } else localStorage.setItem(choice, "yes");
              setEnabled(!enabled);
            } catch {
              setBlocked(true);
              setEnabled(false);
            }
          }}
        >
          {enabled
            ? "Turn off optional measurement"
            : "Allow optional measurement"}
        </button>
      )}
    </div>
  );
}
