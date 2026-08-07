# CareerPulse AI

A sleek Next.js (App Router) frontend for an AI-powered career platform. Paste your
resume and a target job description, pick an action, and get an instant ATS match
score, a tailored CV with highlighted changes, or a generated interview set.

## Stack
- Next.js 14 (App Router) · React 18 · TypeScript
- Tailwind CSS · Lucide React icons
- Backend automation: n8n webhook → OpenAI → Gmail → Supabase

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000

`.env.local` is already set to your n8n production webhook URL, so it works
immediately while n8n runs on the same machine and the workflow is **Active**.
Leave the URL blank to run on mock data instead.

## Responsive
Layout is fluid and tested from ~360px phones up to desktop: the hero, form,
loading pipeline, and result view all reflow. A proper mobile viewport is set,
and horizontal overflow is disabled.

## Publishing (deploy to the internet)

**The one gotcha:** `localhost:5678` means "this computer". A deployed website
runs in your visitors' browsers, which cannot see your localhost. So before
publishing you must give n8n a PUBLIC url.

### Step 1 — Expose n8n publicly (pick one)
- **Quickest (free, for demos):** install ngrok, then run `ngrok http 5678`.
  It prints a public URL like `https://ab12.ngrok-free.app`. Your webhook becomes
  `https://ab12.ngrok-free.app/webhook/82815e3a-aad2-4dbc-91d7-b271c762240c`.
- **Permanent:** use n8n Cloud, or host n8n on a server/VPS with its own domain.

Keep n8n running and the workflow **Active** for the public URL to respond.

### Step 2 — Deploy the frontend (Vercel is easiest)
1. Push this folder to a GitHub repo.
2. Go to vercel.com → New Project → import the repo.
3. Under **Environment Variables**, add:
   - Name: `NEXT_PUBLIC_N8N_WEBHOOK_URL`
   - Value: your PUBLIC n8n webhook URL from Step 1
   (`NEXT_PUBLIC_` vars are baked in at build time — set it before deploying.)
4. Deploy. You'll get a public URL like `https://careerpulse-ai.vercel.app`.

### Step 3 — Allow the new origin in n8n (CORS)
In the n8n **Webhook** node → Options → **Allowed Origins (CORS)**, set it to your
Vercel domain (e.g. `https://careerpulse-ai.vercel.app`) or `*`. Save, re-activate.

That's it — your published site now talks to your live n8n workflow.

## Structure
```
app/
  layout.tsx        Root layout, fonts, mobile viewport
  page.tsx          State orchestrator: idle → loading → success/error
  globals.css       Theme, gradients, reduced-motion
components/
  CareerForm.tsx    Inputs, PDF upload, action toggle, email switch
  LoadingState.tsx  Animated n8n → OpenAI → Gmail → Supabase pipeline
  ResultView.tsx    ATS score, keyword badges, change diffs, questions
  PulseLine.tsx     Animated EKG signature element
lib/
  types.ts          Shared types
  api.ts            Webhook handler + mock fallback
  pdf.ts            Client-side PDF text extraction
```

## Expected webhook response
The app POSTs `{ email, action, resume, jobDescription, emailReport }` and expects
JSON shaped like the types in `lib/types.ts` — for CV mode: `matchScore`, `summary`,
`optimizedResume`, `changes[]`, `keywords[]`; for interview mode: `questions[]`
(each optionally with `idealAnswer` and `rubric[]`). Missing fields fall back to
defaults, so partial responses still render.

## Notes
- Built for Tailwind v3. On v4, move `colors`/`keyframes` into `@theme` in CSS.
- The PDF worker loads from unpkg the first time a PDF is parsed (needs internet).
- To hide the webhook URL from the browser, proxy it through a Next.js route
  handler (`app/api/run/route.ts`) and call that instead of `NEXT_PUBLIC_`.
