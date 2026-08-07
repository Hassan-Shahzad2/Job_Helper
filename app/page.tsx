"use client";

import { useState } from "react";
import { Activity, AlertTriangle } from "lucide-react";
import { CareerRequest, CareerResult, Status } from "@/lib/types";
import { runCareerPulse } from "@/lib/api";
import PulseLine from "@/components/PulseLine";
import CareerForm from "@/components/CareerForm";
import LoadingState from "@/components/LoadingState";
import ResultView from "@/components/ResultView";

const EMPTY: CareerRequest = {
  email: "",
  action: "cv_tailoring",
  resume: "",
  jobDescription: "",
  emailReport: true,
};

export default function Home() {
  const [form, setForm] = useState<CareerRequest>(EMPTY);
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<CareerResult | null>(null);
  const [error, setError] = useState<string>("");

  const patch = (p: Partial<CareerRequest>) => setForm((f) => ({ ...f, ...p }));

  async function handleSubmit() {
    setStatus("loading");
    setError("");
    try {
      const data = await runCareerPulse(form);
      setResult(data);
      setStatus("success");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      setStatus("error");
    }
  }

  function reset() {
    setStatus("idle");
    setResult(null);
    setError("");
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:py-16">
      {/* Hero */}
      <header className="mb-8 text-center sm:mb-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-panel px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-pulse">
          <Activity className="h-3.5 w-3.5" /> AI career copilot
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
          Career<span className="text-fire">Pulse</span> AI
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          Align your CV to any job description for an instant ATS score, or run a role-specific
          interview simulation — paste text or drop a PDF.
        </p>
        <PulseLine className="mx-auto mt-6 h-8 w-56" />
      </header>

      {/* Card */}
      <section className="rounded-3xl border border-border bg-panel/70 p-4 shadow-panel backdrop-blur sm:p-8">
        {status === "idle" || status === "error" ? (
          <>
            {status === "error" && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl border border-fire/40 bg-fire/10 px-4 py-3 text-sm text-fire-soft">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <CareerForm values={form} onChange={patch} onSubmit={handleSubmit} />
          </>
        ) : status === "loading" ? (
          <LoadingState withEmail={form.emailReport} />
        ) : (
          result && (
            <ResultView
              result={result}
              email={form.email}
              emailReport={form.emailReport}
              onReset={reset}
            />
          )
        )}
      </section>

      <footer className="mt-8 text-center font-mono text-[11px] uppercase tracking-widest text-muted">
        n8n · OpenAI · Gmail · Supabase
      </footer>
    </main>
  );
}
