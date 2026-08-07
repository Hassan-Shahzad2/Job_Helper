"use client";

import { useRef, useState } from "react";
import {
  Mail, FileText, Target, Zap, ArrowRight, ScrollText, MessagesSquare,
  UploadCloud, Loader2, FileCheck2, AlertCircle, Send,
} from "lucide-react";
import { CareerAction, CareerRequest } from "@/lib/types";
import { extractPdfText } from "@/lib/pdf";

type Props = {
  values: CareerRequest;
  disabled?: boolean;
  onChange: (patch: Partial<CareerRequest>) => void;
  onSubmit: () => void;
};

const ACTIONS: { id: CareerAction; label: string; icon: typeof ScrollText }[] = [
  { id: "cv_tailoring", label: "Tailor my CV", icon: ScrollText },
  { id: "interview_simulation", label: "Simulate interview", icon: MessagesSquare },
];

export default function CareerForm({ values, disabled, onChange, onSubmit }: Props) {
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email.trim());
  const resumeOk = values.resume.trim().length > 0;
  const jdOk = values.jobDescription.trim().length > 0;
  const ready = emailOk && resumeOk && jdOk;

  // Human-readable list of what's still needed, shown when the button is disabled.
  const missing = [
    !emailOk && "a valid email",
    !resumeOk && "your resume",
    !jdOk && "the job description",
  ].filter(Boolean) as string[];

  // Soft nudge — short inputs still submit, but better data gives better results.
  const thin = ready && (values.resume.trim().length < 40 || values.jobDescription.trim().length < 40);

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (ready && !disabled) onSubmit(); }}
      className="space-y-6"
    >
      {/* Email */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <FieldLabel icon={Mail}>Email</FieldLabel>
          <span className="font-mono text-[11px] text-muted">Where your report is sent</span>
        </div>
        <input
          type="email"
          required
          value={values.email}
          onChange={(e) => onChange({ email: e.target.value })}
          placeholder="you@domain.com"
          className="input"
        />
      </div>

      {/* Action toggle (Switch-node routing) */}
      <div>
        <FieldLabel icon={Zap}>What should we run?</FieldLabel>
        <div role="radiogroup" className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-base p-1.5">
          {ACTIONS.map(({ id, label, icon: Icon }) => {
            const active = values.action === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChange({ action: id })}
                className={[
                  "flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-2 py-3 text-[13px] font-medium transition-all duration-300 sm:px-4 sm:text-sm",
                  active
                    ? "bg-gradient-to-r from-fire to-fire-amber text-black shadow-fire"
                    : "text-muted hover:text-fg hover:bg-elevated",
                ].join(" ")}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Resume — paste or upload a PDF */}
      <DocInput
        label="Your resume"
        icon={FileText}
        value={values.resume}
        onText={(t) => onChange({ resume: t })}
        placeholder="Paste your current resume, or drop a PDF above…"
      />

      {/* Job description — paste or upload a PDF */}
      <DocInput
        label="Target job description"
        icon={Target}
        value={values.jobDescription}
        onText={(t) => onChange({ jobDescription: t })}
        placeholder="Paste the job description, or drop a PDF above…"
      />

      {/* Email report toggle (Gmail node) */}
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-base px-4 py-3.5">
        <button
          type="button"
          role="switch"
          aria-checked={values.emailReport}
          onClick={() => onChange({ emailReport: !values.emailReport })}
          className={[
            "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300",
            values.emailReport ? "bg-pulse" : "bg-elevated",
          ].join(" ")}
        >
          <span
            className={[
              "absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all duration-300",
              values.emailReport ? "left-[22px]" : "left-0.5",
            ].join(" ")}
          />
        </button>
        <div className="flex items-center gap-2">
          <Send className="h-4 w-4 text-pulse" />
          <div>
            <p className="text-sm font-medium text-fg">Email me the report</p>
            <p className="text-xs text-muted">Tailored CV · ATS score breakdown · interview deck</p>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={!ready || disabled}
        className={[
          "group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl px-6 py-4 text-[15px] font-semibold transition-all duration-300",
          ready && !disabled
            ? "bg-gradient-to-r from-fire via-fire-soft to-fire-amber text-black shadow-fire hover:brightness-110"
            : "cursor-not-allowed border border-border bg-elevated text-muted",
        ].join(" ")}
      >
        {ready && !disabled && (
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-white/25 [mask-image:linear-gradient(90deg,transparent,white,transparent)] animate-shimmer" />
        )}
        Run CareerPulse
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </button>

      {!ready && (
        <p className="text-center text-xs text-muted">
          Add {missing.join(", ").replace(/, ([^,]*)$/, " and $1")} to continue.
        </p>
      )}
      {thin && (
        <p className="text-center text-xs text-fire-soft">
          Tip: paste the full resume and job description for a more accurate result.
        </p>
      )}

      <p className="text-center font-mono text-[11px] uppercase tracking-widest text-muted">
        n8n · OpenAI · Gmail · Supabase
      </p>

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 0.9rem;
          border: 1px solid #1f2a3c;
          background: #0a0e17;
          padding: 0.75rem 0.9rem;
          font-size: 0.9rem;
          color: #e6ecf5;
          transition: border-color 0.2s, box-shadow 0.2s;
          outline: none;
        }
        .input::placeholder { color: #55647d; }
        .input:focus {
          border-color: #2dd4bf;
          box-shadow: 0 0 0 3px rgba(45, 212, 191, 0.18);
        }
      `}</style>
    </form>
  );
}

/* ---------- Resume / JD input: paste OR drop a PDF ---------- */
function DocInput({
  label, icon, value, onText, placeholder,
}: {
  label: string;
  icon: typeof Mail;
  value: string;
  onText: (text: string) => void;
  placeholder: string;
}) {
  const [parsing, setParsing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file?: File | null) {
    if (!file) return;
    if (file.type !== "application/pdf") {
      setError("Only PDF files are supported here — paste other formats as text.");
      return;
    }
    setError(null);
    setFileName(file.name);
    setParsing(true);
    try {
      const text = await extractPdfText(file);
      if (text) onText(text);
      else setError("That PDF has no selectable text (likely scanned). Paste the text instead.");
    } catch {
      setError("Couldn't read that PDF. Paste the text instead.");
    } finally {
      setParsing(false);
    }
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <FieldLabel icon={icon}>{label}</FieldLabel>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wide text-muted transition-colors hover:border-pulse/40 hover:text-pulse"
        >
          {parsing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
          {parsing ? "Reading…" : "Upload PDF"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files?.[0]); }}
        className={[
          "rounded-xl border transition-colors",
          dragging ? "border-pulse ring-2 ring-pulse/20" : "border-transparent",
        ].join(" ")}
      >
        <textarea
          value={value}
          onChange={(e) => onText(e.target.value)}
          rows={7}
          placeholder={placeholder}
          className="input scroll-slim resize-y font-mono text-[13px] leading-relaxed"
        />
      </div>

      {fileName && !error && (
        <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[11px] text-pulse">
          <FileCheck2 className="h-3.5 w-3.5" /> {fileName} — imported into the field above
        </p>
      )}
      {error && (
        <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[11px] text-fire-soft">
          <AlertCircle className="h-3.5 w-3.5" /> {error}
        </p>
      )}

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 0.9rem;
          border: 1px solid #1f2a3c;
          background: #0a0e17;
          padding: 0.75rem 0.9rem;
          font-size: 0.9rem;
          color: #e6ecf5;
          transition: border-color 0.2s, box-shadow 0.2s;
          outline: none;
        }
        .input::placeholder { color: #55647d; }
        .input:focus {
          border-color: #2dd4bf;
          box-shadow: 0 0 0 3px rgba(45, 212, 191, 0.18);
        }
      `}</style>
    </div>
  );
}

function FieldLabel({ icon: Icon, children }: { icon: typeof Mail; children: React.ReactNode }) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium text-fg">
      <Icon className="h-4 w-4 text-pulse" />
      {children}
    </label>
  );
}
