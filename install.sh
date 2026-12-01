#!/usr/bin/env bash
set -euo pipefail

# Cross-platform installer for Vid Editing Suite (vid-editing-skill + 3 sub-skills)
# Installs symlinks cleanly for Antigravity (~/.gemini/config/skills), Claude Code (~/.claude/skills),
# shared agent conventions (~/.agents/skills), or a specified workspace (.agents/skills).

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_DIR=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --workspace)
      WORKSPACE_DIR="$2"
      shift 2
      ;;
    *)
      echo "Usage: $0 [--workspace /path/to/project]" >&2
      exit 1
      ;;
  esac
done

link_skill() {
  local src="$1"
  local dst_dir="$2"
  local name="$3"
  mkdir -p "$dst_dir"
  local target="$dst_dir/$name"
  if [[ -L "$target" || -e "$target" ]]; then
    rm -rf "$target"
  fi
  ln -s "$src" "$target"
  echo "  linked $name -> $target"
}

if [[ -n "$WORKSPACE_DIR" ]]; then
  TARGET_ROOT="$(cd "$WORKSPACE_DIR" && pwd)/.agents/skills"
  echo "Installing compiled Vid Editing Suite into workspace: $TARGET_ROOT"
  link_skill "$REPO_DIR" "$TARGET_ROOT" "vid-editing-skill"
  for sub in talking-head-arch-reel editorial-3d-brand-film iso-ui-motion-interludes; do
    link_skill "$REPO_DIR/skills/$sub" "$TARGET_ROOT" "$sub"
  done
  exit 0
fi

for root in "$HOME/.gemini/config/skills" "$HOME/.claude/skills" "$HOME/.agents/skills"; do
  echo "Installing into $root ..."
  link_skill "$REPO_DIR" "$root" "vid-editing-skill"
  for sub in talking-head-arch-reel editorial-3d-brand-film iso-ui-motion-interludes; do
    link_skill "$REPO_DIR/skills/$sub" "$root" "$sub"
  done
done

echo "Done! Installed compiled skill 'vid-editing-skill' and all 3 specialized sub-skills."
