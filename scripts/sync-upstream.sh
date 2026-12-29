#!/usr/bin/env bash
# Imports the latest pstack from cursor/plugins and merges it into the current branch.
#
# The `upstream` branch holds pstack as scripts/port-upstream.mjs ports it to Claude Code, with none of our edits. Each import adds one commit to it
# whose second parent is pstack's own history, so `git log upstream` shows the original commits.
#
# usage: scripts/sync-upstream.sh [--import-only]
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
SOURCE=${UPSTREAM_URL:-https://github.com/cursor/plugins.git}
HERE=$PWD
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

if [ "${1:-}" != "--import-only" ] && [ -n "$(git status --porcelain)" ]; then
  echo "Commit or stash your changes first." >&2
  exit 1
fi

# A fresh clone has the branch only as origin/upstream.
if ! git show-ref --verify --quiet refs/heads/upstream && git show-ref --verify --quiet refs/remotes/origin/upstream; then
  git branch --quiet upstream origin/upstream
fi

git clone --quiet "$SOURCE" "$WORK/plugins"
SHA=$(git -C "$WORK/plugins" rev-parse HEAD)
SPLIT=$(git -C "$WORK/plugins" subtree split -q --prefix=pstack)
git -C "$WORK/plugins" branch --quiet pstack-split "$SPLIT"
git fetch --quiet --no-tags "$WORK/plugins" pstack-split

mkdir -p "$WORK/tree/scripts"
cp -Rp "$WORK/plugins/pstack" "$WORK/tree/pstack"
cp -p "$WORK/plugins/scripts/check-pstack-docs.mjs" "$WORK/tree/scripts/"
node "$HERE/scripts/port-upstream.mjs" "$WORK/tree"

GIT_DIR=$(git rev-parse --absolute-git-dir)
export GIT_INDEX_FILE="$WORK/index"
git --git-dir="$GIT_DIR" --work-tree="$WORK/tree" add --all --force .
TREE=$(git write-tree)
unset GIT_INDEX_FILE

PARENTS=(-p "$SPLIT")
if OLD=$(git rev-parse --verify --quiet refs/heads/upstream); then
  if [ "$(git rev-parse "$OLD^{tree}")" = "$TREE" ]; then
    echo "Already up to date with cursor/plugins@${SHA:0:12}."
    exit 0
  fi
  PARENTS=(-p "$OLD" -p "$SPLIT")
fi
NEW=$(git commit-tree "$TREE" "${PARENTS[@]}" -m "Import pstack from cursor/plugins@${SHA:0:12}" -m "Ported to Claude Code by scripts/port-upstream.mjs.")
git update-ref refs/heads/upstream "$NEW"
echo "upstream is now cursor/plugins@${SHA:0:12}."

if [ "${1:-}" = "--import-only" ]; then exit 0; fi

git merge --no-edit upstream
node scripts/check-bui-docs.mjs
echo "Merged. Review the changes, then push main and upstream."
