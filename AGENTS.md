# AGENTS.md

This file tells AI agents (Claude Code, GPT-class models, etc.) how to work
in this project.

<!-- eod-debrief:devlog-rule:v1 -->

## Devlog Rule — MANDATORY

Every working session in this project **must** produce or update a devlog.
The EOD Debrief pipeline uses these as the primary signal for what was done
that day; if the devlog is missing, the day's work is invisible.

### Where

Write devlogs at:

```
devlogs/{DDMmmYYYY}-{topic-slug}.md      e.g. devlogs/31May2026-extractor_mtime_fix.md
```

(The pipeline also accepts `YYYY-MM-DD-*.md`, `YYYYMMDD-*.md`, and any
`.md` inside `devlogs/` updated today. Pick one format and stay consistent.)

### What to put in a devlog

Keep it short but specific. Roughly:

```markdown
# {Topic} — {DD Mmm YYYY}

## What I did
A few sentences describing the actual work. Name files, functions, and
specific decisions. Skip generic framing.

## Decisions made
Bullet list of any meaningful technical choices. Each one should be
defensible against "why didn't you do the other thing".

## Loose ends / risks
What's uncommitted, half-baked, or likely to break. Anything you'd warn
your next self about.

## Next steps
2–4 concrete things to pick up first next session, ordered.
```

### When to write it

At natural session breaks. The pipeline runs daily at 17:00 — if the devlog
isn't written by then, the project is reported as "missed" and you'll get a
notification.

If you're an AI agent: write the devlog **before** you finish the session,
not after. Treat it as part of the work, not paperwork.

## Other agent conventions

- Prefer editing existing files over creating new ones.
- Don't add documentation files unless explicitly requested.
- When in doubt about a design choice, ask rather than guess.
