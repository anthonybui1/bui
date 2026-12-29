#!/usr/bin/env node

// Ports pstack, which is written for Cursor, to bui, which is written for Claude Code. scripts/sync-upstream.sh runs it on
// each upstream import, so upstream changes arrive already ported and merge cleanly. Keep it mechanical: edits that need
// judgment belong in ordinary commits on main.
//
// usage: port-upstream.mjs <dir>, where <dir> holds pstack/ and scripts/

import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";

const root = process.argv[2];
if (!root || !existsSync(join(root, "pstack"))) {
  console.error("usage: port-upstream.mjs <dir>, where <dir> holds pstack/");
  process.exit(2);
}

// These need Cursor or Grok Bot, so Claude Code can't run them.
const DROP = [".cursor-plugin", "automations", "docs/harness", "skills/make-bot-ui"];

// Applied to every text file, in order.
const NAMES = [
  [/https:\/\/github\.com\/cursor\/plugins/g, "https://github.com/anthonybui1/bui"],
  [/marketplace add cursor\/plugins/g, "marketplace add anthonybui1/bui"],
  [/(?<![\w/.-])cursor-plugins(?![\w/-])/g, "bui"],
  // The lookbehind keeps words such as "upstack".
  [/(?<![A-Za-z])pstack(?![a-z])/g, "bui"],
  [/\bPSTACK\b/g, "BUI"],
];

// Applied to markdown, in order. Longer phrases come before the words inside them.
const SLUG = "`<slug>` is the workspace path with every character that is not a letter or digit changed to `-`";
const CLAUDE = [
  // Models. The Agent tool takes a model alias and an effort level.
  [/claude-opus-\d+-\d+-(xhigh|high|medium|low)(?:-fast)?/g, "opus $1"],
  [/claude-fable-\d+-\d+-(xhigh|high|medium|low)/g, "fable $1"],
  [/gemini-\d+-neon-xhigh/g, "sonnet high"],
  [/`auto`(?: or|,| and) `inherit-parent`|`inherit-parent`(?: or|,| and) `auto`/g, "`inherit`"],
  [/bui-models\.mdc/g, "bui-models.md"],
  [/^is_background: true\nmodel: opus xhigh$/gm, "model: opus\neffort: xhigh"],
  // An alias follows the newest model, so prose names no version.
  [/\b(Opus|opus|Fable|fable) 5\.\d\b/g, "$1"],

  // Tools.
  [/`Task` (call|tool|subagent)/g, "`Agent` $1"],
  [/\bTask subagent/g, "subagent"],
  [/\bTask (tool|call|spawn)/g, "Agent $1"],
  [/`Task`/g, "`Agent`"],
  [/AskQuestion/g, "AskUserQuestion"],
  [/`allow_multiple: true`/g, "`multiSelect: true`"],
  [/\btodo ?list tool\b/gi, "task list"],
  [/\btodo ?list\b/gi, "task list"],
  [/`subagent_type: generalPurpose` and `readonly: true`/g, '`subagent_type: "Explore"`'],
  [/`subagent_type: generalPurpose`/g, '`subagent_type: "general-purpose"`'],
  [/generalPurpose/g, "general-purpose"],
  [/subagent_type: "(poteto-agent|comment-sicko)"/g, 'subagent_type: "bui:$1"'],

  // Files.
  [/`agent-transcripts\/` directory/g, "`~/.claude/projects/<slug>/` directory"],
  [/the system prompt names (?:the|this) path/g, SLUG],
  [/~\/\.cursor\/projects\/\*\//g, "~/.claude/projects/*/"],
  [/\.cursor\/worktrees\/myrepo\/x/g, ".claude/worktrees/x"],
  [/\.cursor\/(skills|rules)/g, ".claude/$1"],

  // Built-ins and companion plugins.
  [/Cursor's `\/loop` command/g, "the built-in `/loop` command"],
  [/a Cursor cloud agent/g, 'a subagent in its own worktree (`isolation: "worktree"`)'],
  [/the `deslop` skill from the `cursor-team-kit` plugin \(`\/deslop`\)/g, "`/simplify`"],
  [/`\/deslop` from (?:the )?`cursor-team-kit`(?: plugin)?/g, "`/simplify`"],
  [/\/deslop\b/g, "/simplify"],
  [/such as `control-ui` or `control-cli` from `cursor-team-kit`/g, "such as the project's `verify-*` skill or the built-in `/verify`"],
  [/`control-ui` or `control-cli` from `cursor-team-kit`/g, "the project's `verify-*` skill, or the built-in `/verify`"],
  [/another vendor's model/g, "another Claude model"],
  [/from another vendor(?=,)/g, "from another model family"],

  // Review bots.
  [/^# Bugbot triage/gm, "# Review bot triage"],
  [/\bbugbot-triage\b/g, "review-bot-triage"],
  [/\b(the|a|each|later|six|eight) Bugbot\b/gi, "$1 review bot"],
  [/Bugbot or review-automation comments/g, "review bot comments"],
  [/\bBugbot\b/g, "the review bot"],

  // Frontmatter fields that only Cursor reads.
  [/^(?:icon: crown|color: yellow)\n(?=[\s\S]*?^---$)/gm, ""],
];

const PORT = join(root, "bui");
renameSync(join(root, "pstack"), PORT);
for (const path of DROP) rmSync(join(PORT, path), { recursive: true, force: true });

const apply = (text, rules) => rules.reduce((out, [from, to]) => out.replace(from, to), text);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}
function renameAll(dir) {
  for (const name of readdirSync(dir)) {
    const next = apply(name, [NAMES[3], [/^bugbot-triage/, "review-bot-triage"]]);
    if (next !== name) renameSync(join(dir, name), join(dir, next));
    if (statSync(join(dir, next)).isDirectory()) renameAll(join(dir, next));
  }
}
renameAll(root);

const SKILLS = join(PORT, "skills");
const skills = readdirSync(SKILLS).filter((name) => existsSync(join(SKILLS, name, "SKILL.md")));
const any = [...skills].sort((a, b) => b.length - a.length).join("|");

// "the **arena** skill" becomes a link, because Claude Code's Skill tool refuses skills that only a user may start. Claude
// reads the linked file instead.
const BOLD = new RegExp(`the \\*\\*((?:principle-)?[a-z-]+)\\*\\* (principle )?skill`, "g");
// Claude Code prefixes a plugin's commands.
const COMMAND = new RegExp(`(?<=^|[\\s\`(|"'>])/(${any})(?![\\w/.<-])`, "gm");

for (const path of walk(root)) {
  // Recorded test fixtures must match what the tools print.
  if (/\/scripts\/test\//.test(path)) continue;
  const bytes = readFileSync(path);
  if (bytes.includes(0)) continue;
  const text = bytes.toString("utf8");
  let out = apply(text, NAMES);
  if (path.endsWith(".md")) {
    out = apply(out, CLAUDE);
    const from = posix.dirname(relative(PORT, path));
    out = out.replace(BOLD, (match, name, principle) => {
      const skill = [name, `principle-${name}`].find((each) => skills.includes(each));
      if (!skill || relative(PORT, path).startsWith("docs/")) return match;
      return `the [**${name}**](${posix.relative(from, `skills/${skill}/SKILL.md`)}) ${principle ?? ""}skill`;
    });
    out = out.replace(COMMAND, "/bui:$1");
  }
  // We version bui ourselves, so upstream's version bumps must not reach a merge.
  if (path.endsWith("plugin.json")) out = out.replace(/"version": "[^"]*"/, '"version": "0.0.0"');
  if (out !== text) writeFileSync(path, out);
}

mkdirSync(join(PORT, ".claude-plugin"));
renameSync(join(PORT, "plugin.json"), join(PORT, ".claude-plugin", "plugin.json"));
