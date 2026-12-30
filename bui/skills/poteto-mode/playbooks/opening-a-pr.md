### Opening a PR

Invoked at the end of every other playbook.

Work from a git worktree off trunk, and keep unrelated work out of it. Rebase into small, landable commits. Run `/simplify` over the diff before commit.

Title: `type(scope): subject`, naming a real symbol when one carries the change. Body: follow [pr-evidence](../../pr-evidence/SKILL.md). It opens with why, then what changes and the proof, in up to 200 words.

Stack follow-ups by base branch. Open PRs ready, through the run's PR tool with `draft: false`. Without one, use `gh pr create` without `--draft`, or `origin pr create --status open` when Origin's CLI resolves the repository. Opening a PR does not start a babysit.
