---
name: setup-bui
description: Configure which models bui uses per role and at what reasoning budget. Detects your available models and writes a rule that overrides the skill defaults. Use for /bui:setup-bui, "configure bui models", "bui budget", or changing bui's model choices.
---

# Setup bui

Write `~/.claude/rules/bui-models.md`, which sets bui's model and effort per role. Claude Code loads every `.md` file in `~/.claude/rules/` into each new session.

## Steps

### 1. Detect available models

The models are the values that the `Agent` tool's `model` field accepts, such as `opus`, `sonnet`, `haiku`, and `fable`, and the efforts are the values its `effort` field accepts. Never write a value the tool does not list. `inherit` is always valid and means the role runs on the session's model.

### 2. Load current state

If `~/.claude/rules/bui-models.md` exists, read it and treat its `# budget` line and its role values as the current choices. Drop a line whose role is not in step 5, and tell the user. Otherwise start from the step 5 defaults.

### 3. Budget, map, and confirm

**(a) Ask for a budget.** Use `AskUserQuestion`. Offer these three options with these exact labels, and name the current budget when the rule records one. With no rule, say that `small` matches the skill defaults.

- `large — xhigh reasoning`
- `medium — high reasoning`
- `small — medium reasoning`

**(b) Apply it.** Start from the step 5 defaults, and on a re-run keep any role the user changed to another model, list, or `inherit`. Then set every role's effort from this table. `inherit` does not change. No role runs above `xhigh`.

| Budget | Code roles, `judgment and prose` | `arena runners`, `arena cross-judge pool`, `swarm workers`, `interrogate reviewers` |
| --- | --- | --- |
| `large` | `xhigh` | `high` |
| `medium` | `high` | `medium` |
| `small` (the defaults) | `medium` | `medium` |

**(c) Show the roles and confirm.** Show every role with its value. Use `AskUserQuestion` to ask whether to accept them or change specific roles, offering the detected models and `inherit`. `arena runners` and `interrogate reviewers` are lists, and one subagent runs per entry, so the length sets the count. `arena cross-judge pool` is a list in order of preference, and Arena runs one judge, the first entry that is not the session's own model. `swarm workers` is the model for every worker unless a race names one per arm.

### 4. Validate

Every value is `inherit` or `<model> <effort>` with a model and an effort from step 1, at `xhigh` or below. If one is not, stop and ask again.

### 5. Write the rule

Overwrite the whole file, so re-runs stay idempotent. Write no frontmatter. Never put the role lines in `CLAUDE.md`. Shape:

```
# bui model configuration. One line per role, as `<model> <effort>`. Delete a line to fall back to the skill default.
# `inherit` as a value: the role runs on the session's model (omit the Agent tool's `model` and `effort`).
# budget: small (medium)
feature, refactoring: opus medium
bug-fix: opus medium
perf-issue: opus medium
hillclimb: opus medium
judgment and prose: opus medium
arena runners: fable medium, opus medium, sonnet medium
arena cross-judge pool: opus medium, sonnet medium
swarm workers: opus medium
interrogate reviewers: fable medium, opus medium, sonnet medium
```

### 6. Confirm

Tell the user the rule was written and that it applies to new sessions. Re-running this skill updates it.

### 7. Offer a verification skill (optional)

Check whether the project has a way to drive the real app for proof (a `verify-*` skill, or an existing harness). If not, offer once: "want a project-local verification skill, so agents can drive the app the way a user does and prove changes work? I can generate one with /create-verification-skill." On yes, invoke `/bui:create-verification-skill` (resolves wherever bui is installed: workspace, user, or plugin). On no, move on without pushing.

### 8. Offer a formal verification skill (optional)

Check whether the project already has a formal verification skill (a project skill that runs a model checker, a proof, or another verifier against the code). If not, offer once: "want a formal verification skill, so agents can prove a key property of your code holds in every case in scope, not only the cases tests reach? I can generate one with /create-formal-verification-skill." On yes, invoke `/bui:create-formal-verification-skill` (resolves wherever bui is installed: workspace, user, or plugin). On no, move on without pushing.
