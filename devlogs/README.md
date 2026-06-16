# Devlogs

Daily working notes for this project.

## Naming convention

```
{DDMmmYYYY}-{topic-slug}.md
```

e.g. `31May2026-extractor_mtime_fix.md`

The EOD Debrief pipeline also accepts `YYYY-MM-DD-*.md`, `YYYYMMDD-*.md`,
and any `.md` in this folder updated today. Pick one format and stay
consistent.

## Why these matter

The notebooklm-pipeline runs daily at 17:00. For each project with
activity, it looks for a devlog dated today. If one exists, it pushes a
NotebookLM notebook with the devlog as the **primary source** and the day's
git diffs as supporting evidence — then triggers an Audio Overview steered
by your devlog narrative.

No devlog → no notebook for that project (and a "missed devlogs" report
fires instead, telling you what you forgot to log).

## Template

```markdown
# {Topic} — {DD Mmm YYYY}

## What I did
A few sentences describing the actual work. Name files, functions, and
specific decisions. Skip generic framing.

## Decisions made
- Choice A over choice B because…
- Stuck with the existing pattern from X for consistency.

## Loose ends / risks
- foo.py:42 has a temp hardcode that needs cleanup before merge.
- Haven't tested the migration on a real db yet.

## Next steps
1. Run the migration against staging tomorrow morning.
2. Wire the new endpoint into the frontend hook.
3. Write the integration test that covers the auth-fail branch.
```
