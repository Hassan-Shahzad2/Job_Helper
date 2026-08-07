import { CareerAction, CareerRequest, CareerResult } from "./types";

const WEBHOOK_URL = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL;

/** POST the form to the n8n webhook and map the response to a typed result. */
export async function runCareerPulse(payload: CareerRequest): Promise<CareerResult> {
  // No webhook configured yet → return realistic demo data so the UI is testable.
  if (!WEBHOOK_URL) {
    await delay(2200);
    return mockResult(payload.action);
  }

  let res: Response;
  try {
    res = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    // fetch throws on connection refused or a CORS block (no response reaches JS).
    throw new Error(
      "Couldn't reach the webhook. Check that n8n is running, the URL is correct, " +
        "and the Webhook node's Allowed Origins (CORS) permits http://localhost:3000."
    );
  }

  if (!res.ok) {
    throw new Error(`The automation didn't complete (status ${res.status}). Try again.`);
  }

  const raw = await res.json();
  // n8n's "Respond to Webhook" often returns [{...}] or {json:{...}} — unwrap it.
  const data = unwrap(raw);
  return normalize(data, payload.action);
}

/** Pull the useful object out of common n8n response envelopes. */
function unwrap(raw: any): any {
  let d = raw;
  if (Array.isArray(d)) d = d[0] ?? {};
  if (d && typeof d === "object" && "json" in d && d.json) d = d.json;
  return d ?? {};
}

/** Defensive mapping — n8n/OpenAI output shapes vary, so fill sensible defaults. */
function normalize(data: any, action: CareerAction): CareerResult {
  if (action === "cv_tailoring") {
    return {
      type: "cv_tailoring",
      matchScore: clampScore(data?.matchScore ?? data?.score ?? 0),
      summary: data?.summary ?? "Your resume was tailored to the target role.",
      optimizedResume: data?.optimizedResume ?? data?.cv ?? "",
      changes: Array.isArray(data?.changes) ? data.changes : [],
      keywords: Array.isArray(data?.keywords) ? data.keywords : [],
    };
  }
  return {
    type: "interview_simulation",
    matchScore: data?.matchScore != null ? clampScore(data.matchScore) : undefined,
    summary: data?.summary ?? "Here's your tailored interview prep set.",
    questions: Array.isArray(data?.questions) ? data.questions : [],
  };
}

const clampScore = (n: number) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

function mockResult(action: CareerAction): CareerResult {
  if (action === "cv_tailoring") {
    return {
      type: "cv_tailoring",
      matchScore: 87,
      summary:
        "Strong alignment. We surfaced 6 missing keywords and rewrote 3 bullets to lead with quantified impact.",
      optimizedResume:
        "Senior Frontend Engineer — React, Next.js, TypeScript\n" +
        "• Led migration to Next.js App Router, cutting TTFB by 42% across 8 products.\n" +
        "• Built a design-system used by 30+ engineers, reducing UI defects 55%.\n" +
        "• Owned CI/CD and Playwright coverage, shipping 4x more frequently.",
      changes: [
        {
          before: "Worked on the frontend and helped improve performance.",
          after: "Led Next.js App Router migration, cutting TTFB by 42% across 8 products.",
          reason: "Added an active verb, the JD's core stack, and a measurable outcome.",
        },
        {
          before: "Made components for the team.",
          after: "Built a design-system used by 30+ engineers, reducing UI defects 55%.",
          reason: "Quantified scope and impact the JD asks for.",
        },
      ],
      keywords: [
        { term: "Next.js App Router", matched: true },
        { term: "TypeScript", matched: true },
        { term: "Playwright", matched: true },
        { term: "Design systems", matched: true },
        { term: "GraphQL", matched: false },
        { term: "Accessibility (WCAG)", matched: false },
      ],
    };
  }
  return {
    type: "interview_simulation",
    matchScore: 82,
    summary: "8 questions generated across behavioral, technical, and system-design tracks for this role.",
    questions: [
      {
        category: "System design",
        question: "Design a resume-tailoring pipeline that stays responsive under load. Where do you put the AI call?",
        tip: "Talk queues + streaming. Mention idempotency and how you'd log runs to Supabase.",
        idealAnswer:
          "Accept the request at a webhook, enqueue the job, and return immediately. A worker calls the LLM asynchronously, streams partial output back over SSE/websocket, and writes the final result plus a run record to Supabase. Make the job idempotent with a request key so retries don't double-charge the model or duplicate rows.",
        rubric: [
          "Separates fast intake from slow AI work (queue / async worker)",
          "Handles idempotency and retries explicitly",
          "Mentions streaming or progressive UI for perceived speed",
          "Persists results and run metadata for history",
        ],
      },
      {
        category: "Technical",
        question: "How would you highlight diffs between an original and an AI-optimized resume in the UI?",
        tip: "Mention token/word-level diffing and rendering additions vs. removals distinctly.",
        idealAnswer:
          "Run a word- or token-level diff (e.g. Myers) between the original and optimized bullets, then render additions and removals with distinct colors and a short reason per change. Keep the original visible so the user can accept or reject each edit rather than trusting a black box.",
        rubric: [
          "Names a real diffing approach (token/word-level)",
          "Distinguishes additions vs. removals visually",
          "Keeps the user in control (accept/reject changes)",
          "Explains the reasoning behind each edit",
        ],
      },
      {
        category: "Behavioral",
        question: "Tell me about a time you shipped an AI feature that behaved unpredictably in production.",
        tip: "Use STAR. Land on the guardrail or eval you added afterward.",
        idealAnswer:
          "Situation: an AI feature returned inconsistent output for some inputs. Task: stabilize it without pulling the feature. Action: I reproduced the failures, added input validation and an output schema check, and built a small eval set to catch regressions before deploy. Result: error reports dropped sharply and we shipped changes with confidence.",
        rubric: [
          "Follows STAR structure clearly",
          "Owns the problem without blaming others",
          "Describes a concrete guardrail or eval added",
          "Ends with a measurable outcome",
        ],
      },
    ],
  };
}
