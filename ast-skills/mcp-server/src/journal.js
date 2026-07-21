// journal.js: mirrors bin/lib/journal.sh's session-directory convention in Node,
// so the ast-skills MCP server journals every tool call into the same
// ~/.efficient-skills/<session>/ directory that bin/* scripts write to, and that
// the Electron GUI (gui/) tails and displays.
//
// Session resolution order (highest priority first):
//   1. process.env.EFFICIENT_SKILLS_SESSION_DIR, if set
//   2. contents of ~/.efficient-skills/.current-session, if that dir still exists
//   3. auto-create a fresh "adhoc-<timestamp>" session and point .current-session at it
import fs from 'fs';
import os from 'os';
import path from 'path';

const ROOT = process.env.EFFICIENT_SKILLS_ROOT || path.join(os.homedir(), '.efficient-skills');
const POINTER_FILE = path.join(ROOT, '.current-session');

function isoTimestamp() {
  return new Date().toISOString().replace(/\.\d+Z$/, 'Z');
}

export function resolveSessionDir() {
  if (process.env.EFFICIENT_SKILLS_SESSION_DIR) {
    fs.mkdirSync(process.env.EFFICIENT_SKILLS_SESSION_DIR, { recursive: true });
    return process.env.EFFICIENT_SKILLS_SESSION_DIR;
  }

  if (fs.existsSync(POINTER_FILE)) {
    const dir = fs.readFileSync(POINTER_FILE, 'utf8').trim();
    if (dir && fs.existsSync(dir)) {
      return dir;
    }
  }

  const name = `adhoc-${isoTimestamp().replace(/[:.]/g, '')}`;
  const dir = path.join(ROOT, name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'session.json'),
    JSON.stringify({ name, started_at: isoTimestamp(), cwd: process.cwd() }, null, 2)
  );
  fs.writeFileSync(POINTER_FILE, `${dir}\n`);
  return dir;
}

/**
 * Append one JSON line to <sessionDir>/<category>.jsonl, with a timestamp added
 * automatically. Never throws - journaling must never break the actual tool call.
 */
export function appendJournal(category, entry) {
  try {
    const dir = resolveSessionDir();
    const line = JSON.stringify({ ...entry, timestamp: isoTimestamp() });
    fs.appendFileSync(path.join(dir, `${category}.jsonl`), line + '\n');
  } catch {
    // Journaling is best-effort instrumentation, not a functional dependency -
    // silently skip rather than fail the real tool call it's describing.
  }
}
