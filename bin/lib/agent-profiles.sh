#!/usr/bin/env bash
# agent-profiles.sh: shared registry of where known coding agents keep their
# always-on context files and their session transcripts, so context-audit and
# session-audit don't need the caller to already know these paths by heart.
#
# Not meant to be run directly; sourced by bin/context-audit and
# bin/session-audit.
#
# Provenance / confidence per agent (so results can be trusted appropriately):
#   - copilot: verified against real local ~/.copilot/session-state/*/events.jsonl
#     on the machine this was written on (type/data/id/timestamp/parentId shape,
#     tool.execution_start/tool.execution_complete/assistant.message/etc. event
#     types all directly observed).
#   - claude:  based on publicly documented community reverse-engineering of
#     ~/.claude/projects/**/*.jsonl (type user/assistant/summary/
#     file-history-snapshot; message.role/content). NOT verified against a real
#     local install — no ~/.claude directory existed on the machine this was
#     written on. If your version's field names differ, session-audit falls
#     back to per-line byte counts labeled "unparsed" rather than failing.
#   - codex: based on publicly documented Codex CLI rollout format
#     (~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl; type event_msg/
#     response_item/turn_context/session_start, payload.*). Also NOT verified
#     locally, same caveat as claude above.
#   - generic: repo-root context-file conventions used by several other tools
#     (Cursor, Windsurf, Cline, Gemini CLI). Context files only — these tools'
#     session-transcript formats aren't covered by session-audit yet.

# agent_list: print every known agent tag, one per line.
agent_list() {
  printf '%s\n' claude copilot codex generic
}

# agent_context_globs <agent>: print candidate always-on context file glob
# patterns for that agent, one per line. "~" is expanded by the caller against
# $HOME; relative patterns are resolved against the current working directory
# (i.e. a repo checkout), since that's where an agent is normally invoked from.
agent_context_globs() {
  case "$1" in
    claude)
      cat <<'EOF'
~/.claude/CLAUDE.md
./CLAUDE.md
./.claude/CLAUDE.md
EOF
      ;;
    copilot)
      cat <<'EOF'
./AGENTS.md
./.github/copilot-instructions.md
./.github/instructions/*.instructions.md
EOF
      ;;
    codex)
      cat <<'EOF'
./AGENTS.md
~/.codex/AGENTS.md
EOF
      ;;
    generic)
      cat <<'EOF'
./.cursorrules
./.cursor/rules/*.mdc
./.windsurfrules
./.clinerules
./GEMINI.md
EOF
      ;;
    *)
      echo "agent_context_globs: unknown agent '$1'" >&2
      return 2
      ;;
  esac
}

# agent_session_globs <agent>: print candidate session-transcript glob
# patterns for that agent, one per line. Session support currently exists for
# claude, copilot, and codex only (see session-audit).
agent_session_globs() {
  case "$1" in
    claude)
      echo "~/.claude/projects/*/*.jsonl"
      ;;
    copilot)
      echo "~/.copilot/session-state/*/events.jsonl"
      ;;
    codex)
      echo "~/.codex/sessions/*/*/*/rollout-*.jsonl"
      ;;
    generic)
      # No known session-log convention for this bucket of tools.
      ;;
    *)
      echo "agent_session_globs: unknown agent '$1'" >&2
      return 2
      ;;
  esac
}

# agent_expand_glob <pattern>: expand a single glob pattern (with ~ meaning
# $HOME) to the files that actually exist, one per line. Silent (no error) if
# nothing matches, since most agents won't be present on any given machine.
agent_expand_glob() {
  local pattern="$1"
  case "$pattern" in
    "~"*) pattern="${HOME}${pattern#\~}" ;;
  esac
  # Use a subshell with nullglob so a non-matching pattern expands to nothing
  # instead of being returned literally.
  (
    shopt -s nullglob 2>/dev/null || true
    for f in $pattern; do
      [[ -f "$f" ]] && printf '%s\n' "$f"
    done
  )
}
