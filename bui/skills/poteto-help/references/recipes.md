# Prompts worth copying

Swap in the real paths, skills, and done checks. Informal wording works.

## Understand

- `/bui:poteto-mode read <thread>. restate the underlying issue in your own words, in plain english.`
- `/bui:in-your-own-words <long or messy ask>`
- `/bui:sharpen <the prompt you're about to send>`
- `/bui:reframe <what you're building, in your own words>`
- `/bui:poteto-mode investigate why <symptom>. give me what we know, what data you used, and your best hypotheses. don't change any code yet.`
- `use /bui:how to understand <subsystem>. then use /bui:why to find out why it broke recently.`
- `/bui:recall my work on <topic> from last week, then read <issue>.`
- `/bui:teach me why you implemented it this way and not <other way>. what did you trade off?`
- `/bui:poteto-mode take over this branch. read the decision log, find what's done, and continue. don't redo finished work.`

## Build

- Bug: `/bui:poteto-mode <symptom>. repro first, then fix and verify.`
- Bug in an app: `/bui:poteto-mode repro this with /verify-<app>. if it repros on main, fix it and show me a video as proof.`
- Bug with a cheap test: `/bui:poteto-mode repro <bug> first. if there's a cheap test path, /bui:tdd it. then fix and rerun.`
- Feature: `/bui:poteto-mode add <behavior>. <current output> stays byte-identical. verify both.`
- Refactor: `/bui:poteto-mode move <code> into one module, zero behavior change. record the current output first and prove it's unchanged after.`
- Perf: `/bui:poteto-mode <operation> takes <time> on <fixture>. trace it, fix the measured cause, show me before and after.`

## Design and plan

- `/bui:poteto-mode prototype a few options for <feature>. take screenshots or videos for me to compare.`
- `/bui:poteto-mode we need <feature>. /bui:architect it first, and answer open questions with prototypes. let me review before proceeding.`
- `/bui:poteto-mode write a tutorial for how i would use <new package> first. then /bui:teach me why it beats the current one.`
- `ask /bui:arena for a second opinion on this thread and our approach.`
- `/bui:poteto-mode turn this design into a plan. small verifiable PRs, each with its own verification steps.`
- `/bui:poteto-mode plan the migration of <library> to <target>. small verifiable PRs. the result must match the original exactly, bugs included.`

## Review and ship

- `/bui:interrogate the whole branch, but skeptically. don't change anything yet. no nitpicks unless it's a real bug or regression.` Read the Dropped list too.
- `/bui:no-prose <dir or repo>` audits agent-facing markdown, encodes enforceable rules in code and lints, and prunes the rest by blinded ablation.
- `/bui:create-formal-verification-skill prove <property> holds in <module>, even when <steps> interleave or retry.` After merges or refactors in that code: `/bui:maintain-formal-verification-skill`.
- `/bui:swarm check every package under <dir> against its check script. one worker per package. one report.`
- `/bui:poteto-mode open the pr. small ordered commits, evidence in the description.`
- `/bui:poteto-mode babysit this pr. get it green.` For status only: `/bui:poteto-mode check on pr <number>. anything outstanding?`
- `/bui:poteto-mode land the stack.`

## Away and back

- `/bui:poteto-mode im going to bed. <goal> in a fresh worktree off <base>. done means <checks>. keep a decision log. don't ask me before committing. /loop until done. if you're truly stuck after a few hours, stop and write up why.`
- `/bui:show-me-your-work catch me up on what you did last night.` Read its Attention section first.
- `/bui:ketchup` catches you up on this chat since your last message and lists every call that waits on you.
- `/bui:poteto-mode full autopilot on this queue. each item is independent.`
- `/bui:poteto-mode autopilot these changes, but don't merge. i'll land them.`
- `/bui:reflect capture what we learned so the next run doesn't repeat it.` Approve only edits that change a future decision.
- `/bui:bro` restates the last reply in plain words.
