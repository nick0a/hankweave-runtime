# CLAUDE.md

Project-specific guidance for Claude Code working in this repository.

## Read AGENTS.md first

`AGENTS.md` in this directory carries the canonical rules for any agent
operating here — most importantly the **devlog rule** which is mandatory.

## Devlog reminder

Before ending any working session, ensure `devlogs/{DDMmmYYYY}-{topic}.md`
exists for today and reflects what you actually did. See `AGENTS.md` for
format. This is checked nightly by the EOD Debrief pipeline.

## Style

- Match existing code patterns in the repo before introducing new ones.
- Keep PRs focused; one concern per commit.
- Don't sprinkle emoji.
- Use absolute paths in shell snippets you give the user.

## When to ask

Ask before:
- Adding a new dependency
- Restructuring a directory
- Changing public APIs
- Deleting code that isn't obviously dead
