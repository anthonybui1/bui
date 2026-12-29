# bui

<img src="bui/assets/logo.png" alt="A red and white buoy floating on the sea" width="160">

A Claude Code plugin of agent skills for writing less, but higher quality code. A fork of [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, ported from Cursor to Claude Code.

## Install

```text
/plugin marketplace add anthonybui1/bui
/plugin install bui@bui
```

Then run `/bui:setup-bui` once to pick models, and start tasks with `/bui:poteto-mode`. The [plugin README](bui/README.md) lists every skill.

## Change a skill

1. Edit files in `bui/`. To try them without installing, run `claude --plugin-dir ./bui`.
2. Run `node scripts/check-bui-docs.mjs`.
3. Bump `version` in `bui/.claude-plugin/plugin.json`, so installed copies update.

## Pull in upstream changes

```bash
scripts/sync-upstream.sh
```

The script takes the latest pstack, ports it from Cursor to Claude Code with `scripts/port-upstream.mjs`, records the result on the `upstream` branch, and merges that into the current branch. Read the merge before you push: the port replaces known names and phrases, so new Cursor wording can come through unchanged. Push `main` and `upstream` together, because the next sync needs both.

## License

MIT. See [LICENSE](bui/LICENSE).
