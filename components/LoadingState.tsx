"use client";

import { useEffect, useState } from "react";
import { Workflow, Sparkles, Database, Mail, Check, Loader2 } from "lucide-react";
import PulseLine from "./PulseLine";

export default function LoadingState({ withEmail = true }: { withEmail?: boolean }) {
  const stages = [
    { icon: Workflow, title: "n8n workflow", sub: "Routing your request" },
    { icon: Sparkles, title: "OpenAI", sub: "Analyzing resume vs. role" },
    ...(withEmail ? [{ icon: Mail, title: "Gmail", sub: "Emailing your report" }] : []),
    { icon: Database, title: "Supabase", sub: "Saving this run to history" },
  ];

  const [active, setActive] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setActive((s) => (s + 1) % stages.length), 850);
    return () => clearInterval(id);
  }, [stages.length]);

  return (
    <div className="animate-rise rounded-3xl border border-border bg-panel p-8 shadow-panel">
      <PulseLine className="h-10 w-full" />

      <div className="mt-6 space-y-3">
        {stages.map((s, i) => {
          const done = i < active;
          const running = i === active;
          const Icon = s.icon;
          return (
            <div
              key={s.title}
              className={[
                "flex items-center gap-4 rounded-2xl border px-4 py-3.5 transition-all duration-500",
                running ? "border-pulse/40 bg-elevated" : "border-border bg-base",
              ].join(" ")}
            >
              <span
                className={[
                  "grid h-10 w-10 place-items-center rounded-xl transition-colors",
                  done ? "bg-pulse/15 text-pulse"
                    : running ? "bg-fire/15 text-fire animate-pulse-glow"
                    : "bg-elevated text-muted",
                ].join(" ")}
              >
                {done ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-fg">{s.title}</p>
                <p className="text-xs text-muted">{s.sub}</p>
              </div>
              {running && <Loader2 className="ml-auto h-4 w-4 animate-spin text-pulse" />}
            </div>
          );
        })}
      </div>

      <p className="mt-6 text-center font-mono text-xs uppercase tracking-widest text-muted">
        Working<span className="animate-blink">…</span>
      </p>
    </div>
  );
}
