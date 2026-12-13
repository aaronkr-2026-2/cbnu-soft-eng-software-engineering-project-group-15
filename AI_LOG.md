# AI_LOG.md

Every time you update your project, please make a note of what you did in the `AI_LOG.md` file, according to the following template.

---

## [Milestone name] — [Date]
**Tool(s) used:**
**What I asked for:**
**What I kept as-is:**
**What I changed or rejected, and why:**
**Something the AI got wrong that I had to catch:**

---

## Local setup: .env example and clear Supabase error (Group 11 contribution) — 2026-12-14
**Tool(s) used:** Claude Code (Claude Opus 5.5)
**What I asked for:** A small, verified improvement to another team's project.
**What I kept as-is:** The app, the booking flow and the Supabase table are unchanged.
**What I changed or rejected, and why:** Added `.env.example`; git-ignored `.env` so Supabase keys cannot be committed by mistake; `supabaseClient.js` now names the missing variable and says how to fix it, instead of `supabaseUrl is required.`; added "Run locally" steps to the README.
**Something the AI got wrong that I had to catch:** TBD - human review required.
