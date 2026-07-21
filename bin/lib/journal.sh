#!/usr/bin/env bash
# journal.sh: shared helper for writing structured, append-only journal entries
# under a per-session directory that the Electron GUI (gui/) tails and displays.
#
# Session directory convention (shared with ast-skills/mcp-server/src/journal.js so
# bash tools and the MCP server agree on where to write):
#
#   ~/.efficient-skills/<session-name>/
#       session.json     - {name, started_at, cwd}
#       ast.jsonl         - one line per ast-skills invocation (AST tier)
#       fallback.jsonl    - one line per tier-4 raw-read fallback (see log-fallback)
#       tools.jsonl       - one line per bin/* accelerator invocation (tiers 2-3)
#
#   ~/.efficient-skills/.current-session
#       plain text file containing the absolute path of the active session dir.
#       Used instead of relying on an exported env var, because agent tool calls
#       in this kind of environment often run each shell command in a fresh
#       process with no inherited environment - a pointer file survives that.
#
# Resolution order for "which session to write to" (highest priority first):
#   1. $EFFICIENT_SKILLS_SESSION_DIR, if set (explicit override for a single call)
#   2. contents of ~/.efficient-skills/.current-session, if that dir still exists
#   3. auto-create a fresh "adhoc-<timestamp>" session and point .current-session at it
#
# Source this file (`source lib/journal.sh`) then call:
#   journal_session_dir                        - print/create the resolved session dir
#   journal_append <category> <json-object>    - append one JSONL line to <category>.jsonl

EFFICIENT_SKILLS_ROOT="${EFFICIENT_SKILLS_ROOT:-$HOME/.efficient-skills}"

journal_session_dir() {
  if [[ -n "${EFFICIENT_SKILLS_SESSION_DIR:-}" ]]; then
    mkdir -p "$EFFICIENT_SKILLS_SESSION_DIR"
    echo "$EFFICIENT_SKILLS_SESSION_DIR"
    return 0
  fi

  local pointer="$EFFICIENT_SKILLS_ROOT/.current-session"
  if [[ -f "$pointer" ]]; then
    local dir
    dir="$(cat "$pointer" 2>/dev/null)"
    if [[ -n "$dir" && -d "$dir" ]]; then
      echo "$dir"
      return 0
    fi
  fi

  # No active session: auto-create one so tools never fail for lack of a session.
  local name="adhoc-$(date -u +%Y%m%dT%H%M%SZ)"
  local dir="$EFFICIENT_SKILLS_ROOT/$name"
  mkdir -p "$dir"
  echo "$EFFICIENT_SKILLS_ROOT" > /dev/null # ensure root exists (mkdir -p above covers it)
  printf '%s\n' "$dir" > "$pointer"
  if command -v jq >/dev/null 2>&1; then
    jq -n --arg name "$name" --arg ts "$(date -u +%Y-%m-%dT%H:%M:%SZ)" --arg cwd "$PWD" \
      '{name:$name, started_at:$ts, cwd:$cwd}' > "$dir/session.json"
  else
    printf '{"name":"%s","started_at":"%s","cwd":"%s"}\n' \
      "$name" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$PWD" > "$dir/session.json"
  fi
  echo "$dir"
}

# journal_append <category> <json-object-as-string-without-timestamp>
# Adds a "timestamp" field automatically and appends to <session>/<category>.jsonl.
journal_append() {
  local category="$1"
  local json_obj="$2"
  local dir
  dir="$(journal_session_dir)"
  local ts
  ts="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

  if command -v jq >/dev/null 2>&1; then
    jq -c --arg ts "$ts" '. + {timestamp: $ts}' <<< "$json_obj" >> "$dir/$category.jsonl" 2>/dev/null \
      || echo "$json_obj" >> "$dir/$category.jsonl"
  else
    # Best-effort without jq: splice a timestamp field into the object literal.
    echo "${json_obj%\}}, \"timestamp\":\"$ts\"}" >> "$dir/$category.jsonl"
  fi
}
