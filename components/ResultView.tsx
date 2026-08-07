"use client";

import { useEffect, useState } from "react";
import {
  RotateCcw, TrendingUp, ArrowRight, Copy, Check, ChevronDown,
  MessageSquareText, Lightbulb, Tags, Mail, ListChecks,
} from "lucide-react";
import { CareerResult, InterviewQuestion } from "@/lib/types";

export default function ResultView({
  result, email, emailReport, onReset,
}: {
  result: CareerResult;
  email: string;
  emailReport: boolean;
  onReset: () => void;
}) {
  return (
    <div className="animate-rise space-y-5">
      <div className="flex items-center justify-between">
        <span className="rounded-full border border-pulse/30 bg-pulse/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-pulse">
          {result.type === "cv_tailoring" ? "CV tailored" : "Interview ready"}
        </span>
        <button
          onClick={onReset}
          className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-muted transition-colors hover:bg-elevated hover:text-fg"
        >
          <RotateCcw className="h-4 w-4" /> Start over
        </button>
      </div>

      {emailReport && email && (
        <div className="flex items-center gap-3 rounded-2xl border border-pulse/30 bg-pulse/10 px-4 py-3 text-sm text-pulse">
          <Mail className="h-4 w-4 shrink-0" />
          <span>Your report is on its way to <span className="font-semibold">{email}</span>.</span>
        </div>
      )}

      {"matchScore" in result && result.matchScore != null && (
        <ScoreBar score={result.matchScore} />
      )}

      <p className="rounded-2xl border border-border bg-panel px-5 py-4 text-sm leading-relaxed text-fg/90">
        {result.summary}
      </p>

      {result.type === "cv_tailoring" ? (
        <CvView result={result} />
      ) : (
        <InterviewView result={result} />
      )}
    </div>
  );
}

/* ---------- ATS match score ---------- */
function ScoreBar({ score }: { score: number }) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setW(score), 120);
    return () => clearTimeout(t);
  }, [score]);

  return (
    <div className="rounded-3xl border border-border bg-panel p-6 shadow-panel">
      <div className="mb-3 flex items-end justify-between">
        <span className="flex items-center gap-2 text-sm font-medium text-muted">
          <TrendingUp className="h-4 w-4 text-fire" /> ATS match score
        </span>
        <span className="font-mono text-3xl font-bold text-fire tabular-nums">{score}%</span>
      </div>
      <div className="relative h-3 overflow-hidden rounded-full bg-base">
        <div
          className="h-full rounded-full bg-gradient-to-r from-fire via-fire-amber to-pulse transition-[width] duration-[1100ms] ease-out"
          style={{ width: `${w}%` }}
        />
        <span
          className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-pulse animate-bar-pulse transition-[left] duration-[1100ms] ease-out"
          style={{ left: `calc(${w}% - 6px)` }}
        />
      </div>
    </div>
  );
}

/* ---------- CV Tailoring ---------- */
function CvView({ result }: { result: Extract<CareerResult, { type: "cv_tailoring" }> }) {
  return (
    <div className="space-y-5">
      {result.keywords.length > 0 && (
        <section>
          <SectionTitle icon={Tags}>Keyword coverage</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {result.keywords.map((k) => (
              <span
                key={k.term}
                className={[
                  "rounded-lg border px-2.5 py-1 font-mono text-xs",
                  k.matched
                    ? "border-pulse/40 bg-pulse/10 text-pulse"
                    : "border-fire/40 bg-fire/10 text-fire-soft",
                ].join(" ")}
              >
                {k.matched ? "✓ " : "+ "}{k.term}
              </span>
            ))}
          </div>
        </section>
      )}

      {result.changes.length > 0 && (
        <section>
          <SectionTitle icon={ArrowRight}>Highlighted changes</SectionTitle>
          <div className="space-y-3">
            {result.changes.map((c, i) => (
              <div key={i} className="rounded-2xl border border-border bg-panel p-4">
                <p className="text-sm text-muted line-through decoration-fire/50">{c.before}</p>
                <p className="mt-2 rounded-lg bg-pulse/10 px-3 py-2 text-sm text-fg ring-1 ring-pulse/25">
                  {c.after}
                </p>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-wide text-muted">
                  {c.reason}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {result.optimizedResume && (
        <section>
          <SectionTitle icon={MessageSquareText}>Optimized resume</SectionTitle>
          <CopyBlock text={result.optimizedResume} />
        </section>
      )}
    </div>
  );
}

/* ---------- Interview Simulation ---------- */
function InterviewView({ result }: { result: Extract<CareerResult, { type: "interview_simulation" }> }) {
  return (
    <section>
      <SectionTitle icon={MessageSquareText}>Practice questions</SectionTitle>
      <div className="space-y-3">
        {result.questions.map((q, i) => (
          <QuestionCard key={i} index={i} q={q} />
        ))}
      </div>
    </section>
  );
}

function QuestionCard({ index, q }: { index: number; q: InterviewQuestion }) {
  const [open, setOpen] = useState(false);
  const hasReveal = Boolean(q.idealAnswer || (q.rubric && q.rubric.length));

  return (
    <div className="rounded-2xl border border-border bg-panel p-4 transition-colors hover:border-pulse/30">
      <div className="mb-2 flex items-center gap-2">
        <span className="font-mono text-xs text-muted tabular-nums">Q{index + 1}</span>
        <span className="rounded-md border border-fire/30 bg-fire/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-fire-soft">
          {q.category}
        </span>
      </div>
      <p className="text-sm font-medium leading-relaxed text-fg">{q.question}</p>
      <p className="mt-2 flex gap-2 text-xs leading-relaxed text-muted">
        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pulse" />
        {q.tip}
      </p>

      {hasReveal && (
        <>
          <button
            onClick={() => setOpen((o) => !o)}
            className="mt-3 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide text-pulse transition-colors hover:text-pulse-cyan"
          >
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
            {open ? "Hide model answer" : "Show model answer"}
          </button>

          {open && (
            <div className="mt-3 space-y-3 border-t border-border pt-3">
              {q.idealAnswer && (
                <div>
                  <p className="mb-1 font-mono text-[10px] uppercase tracking-wide text-muted">Recommended answer</p>
                  <p className="rounded-lg bg-base px-3 py-2 text-sm leading-relaxed text-fg/90">{q.idealAnswer}</p>
                </div>
              )}
              {q.rubric && q.rubric.length > 0 && (
                <div>
                  <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide text-muted">
                    <ListChecks className="h-3.5 w-3.5" /> Scoring rubric
                  </p>
                  <ul className="space-y-1.5">
                    {q.rubric.map((r, i) => (
                      <li key={i} className="flex gap-2 text-xs leading-relaxed text-fg/85">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pulse" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ---------- shared bits ---------- */
function SectionTitle({ icon: Icon, children }: { icon: typeof Tags; children: React.ReactNode }) {
  return (
    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-fg">
      <Icon className="h-4 w-4 text-fire" />
      {children}
    </h3>
  );
}

function CopyBlock({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="relative rounded-2xl border border-border bg-base p-4">
      <button
        onClick={copy}
        className="absolute right-3 top-3 flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-xs text-muted transition-colors hover:text-fg"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-pulse" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? "Copied" : "Copy"}
      </button>
      <pre className="scroll-slim max-h-72 overflow-auto whitespace-pre-wrap pr-16 font-mono text-[13px] leading-relaxed text-fg/90">
        {text}
      </pre>
    </div>
  );
}
