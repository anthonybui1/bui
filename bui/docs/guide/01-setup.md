# Set up bui

In this page you install the plugin, pick which models bui uses, and run your first task. Setup is one command plus a short conversation.

## Install the plugin

In Claude Code, run:

```text
/plugin marketplace add anthonybui1/bui
/plugin install bui@bui
```

Claude Code prefixes plugin commands, so every bui command has a `bui:` prefix, such as `/bui:poteto-mode`.

## Pick your models

Run:

```text
/bui:setup-bui
```

[`/bui:setup-bui`](../../skills/setup-bui/SKILL.md) detects the models you have access to, asks for a reasoning budget, shows you each role (code delegates, judgment, the review panels), and asks what you want. Answer the questions. It writes `~/.claude/rules/bui-models.md`, a small rule every bui skill reads.

The defaults are the same as the `small` budget. Code, prose, judgment, and swarm workers run on Opus at `medium` reasoning, and the review panels mix Fable, Opus, and Sonnet at `medium`. No role runs above `xhigh`. Outside a review panel, Fable runs only when you name it for a task or after two Opus runs of the same brief fail their check. The `medium` budget raises code, prose, and judgment to `high`. `large` raises them to `xhigh`, and the panels and swarm workers to `high`. Both spend more tokens.

You only override what you care about. A role with no line in the rule keeps the skill's default. To restore a default, delete that role's line. A rerun of `/bui:setup-bui` keeps the roles you changed.

Set a role to `inherit` and its subagents run on your session's model. For a panel role the value is a list, and one subagent runs per entry, so the list length sets the panel size. Setup also configures `swarm workers`, the default model for every `/bui:swarm` worker unless a race names a model for each arm.

## Accept the verification offers, or don't

At the end of setup, `/bui:setup-bui` looks for a way to prove app behavior in your project, either a `verify-*` skill or an existing harness. If it finds neither, it offers once to generate one with [`/bui:create-verification-skill`](../../skills/create-verification-skill/SKILL.md).

Say yes and it writes `.claude/skills/verify-<app>/`, a project-local skill that teaches agents to drive your app the way a user does. It proves the skill works once before handing it over. Say no and setup moves on. You can run `/bui:create-verification-skill` yourself any time. [Verify and ship](./06-verify-and-ship.md#create-a-project-verification-skill) covers it in depth.

If you're new to bui, say yes. An agent that can check its own work keeps going until the check passes. An agent that can't hands every result back to you to check by hand. Of everything in this guide, the verification skill pays off the most.

Then setup offers once to generate a formal verification skill with [`/bui:create-formal-verification-skill`](../../skills/create-formal-verification-skill/SKILL.md), unless the project already has one. Tests check the cases someone thought to write. A formal verification skill checks one key property of your code, such as "a job never runs twice at once", in every case within a stated scope. Say yes when your code has concurrency, retries, a state machine, or a parser, where a bug is costly and tests rarely reach the case that breaks. Otherwise say no, and run it later if that changes. [Verify and ship](./06-verify-and-ship.md#prove-a-property-with-a-formal-verification-skill) covers it.

After setup, start a new session. The model rule applies to new sessions.

## Keep the cost in check

bui spends extra tokens on subagents and review panels. That's the price of the rigor. To spend fewer:

- Rerun `/bui:setup-bui` and pick the `small` reasoning budget, if you chose a larger one, or cheaper models. A strong model in the main chat with cheaper, faster models in the code roles is a good split.
- Set a role to `inherit` so it runs on the chat's own model.
- Shorten a panel list. Each entry runs one subagent.
- Save `/bui:poteto-mode` for work that needs rigor. A small, obvious edit doesn't.

## Run your first task

Pick something real but small, and describe it the way you'd describe it to a colleague:

```text
/bui:poteto-mode add a --json flag to this command. text output stays byte-identical. verify both.
```

Watch the task list. Its first items are the matched playbook's steps copied in, the Feature playbook for this prompt.

From here you can type normal follow-ups. The skill stays in the conversation, but its pull fades as the chat grows, so start each new task with `/bui:poteto-mode`.

Next: [Route work through `/bui:poteto-mode`](./02-poteto-mode.md).
