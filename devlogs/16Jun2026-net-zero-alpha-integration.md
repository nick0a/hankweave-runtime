# 16Jun2026 Net Zero Alpha Integration

## What I did

- Created `net-zero-alpha/local-runtime-overrides` from `origin/release/alpha` at v0.7.2.
- Replayed the local `Respect Codex path override` commit onto the v0.7.2 base.
- Ported local model alias/runtime metadata changes onto the remote alpha branch.
- Kept the personal fork homepage in `package.json` without downgrading the v0.7.2 package metadata.
- Restored Claude Code OAuth token acceptance in the SDK manager and environment wizard while keeping the v0.7.2 legacy-auth fallback.

## Decisions made

- Used a separate worktree so the existing dirty `hankweave-runtime` checkout was not disturbed.
- Kept the remote v0.7.2 dependency and engine updates, rather than carrying over local v0.6.2 metadata.
- Preserved `CLAUDE_CODE_OAUTH_TOKEN` and `CLAUDE_CODE_OAUTH_TOKEN_FILE_DESCRIPTOR` behavior because the remote v0.7.0 auth change removed that path.

## Verification

- `bun test tests/unit/claude-agent-sdk-manager.test.ts tests/unit/llm-provider-registry.test.ts`
- `bun run typecheck`
- `bun run generate-schemas`

## Loose ends / risks

- The branch needs to be pushed to `nick0a/hankweave-runtime`.

## Next steps

- Run focused unit tests for Claude SDK manager and LLM provider registry.
- Run typecheck if the focused tests pass.
- Commit and push the integration branch.
