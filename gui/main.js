// main.js: Electron main process. Reads/watches ~/.efficient-skills/<session>/*.jsonl
// journal files written by bin/lib/journal.sh and ast-skills/mcp-server/src/journal.js.
//
// Design note: this GUI only ever *reads* journal files that were already written by a
// local program (bash script or the MCP server) to disk - it never itself streams raw
// log/process output. It is a viewer for the audit trail the token-frugal policy
// produces, not a place where raw text gets read into an LLM.
const { app, BrowserWindow, ipcMain } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = process.env.EFFICIENT_SKILLS_ROOT || path.join(os.homedir(), '.efficient-skills');
const CATEGORIES = ['ast', 'fallback', 'tools'];

let mainWindow;
let activeWatchers = [];

function stopWatchers() {
  for (const w of activeWatchers) {
    try {
      w.close();
    } catch {
      // ignore
    }
  }
  activeWatchers = [];
}

function listSessions() {
  if (!fs.existsSync(ROOT)) return [];
  const entries = fs.readdirSync(ROOT, { withFileTypes: true });
  const sessions = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(ROOT, entry.name);
    const metaPath = path.join(dir, 'session.json');
    let meta = { name: entry.name, started_at: null, cwd: null };
    if (fs.existsSync(metaPath)) {
      try {
        meta = { ...meta, ...JSON.parse(fs.readFileSync(metaPath, 'utf8')) };
      } catch {
        // malformed session.json - still list the directory, just with defaults
      }
    }
    const counts = {};
    for (const category of CATEGORIES) {
      const f = path.join(dir, `${category}.jsonl`);
      counts[category] = fs.existsSync(f)
        ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).length
        : 0;
    }
    sessions.push({ dir, name: meta.name, started_at: meta.started_at, cwd: meta.cwd, counts });
  }
  sessions.sort((a, b) => String(b.started_at).localeCompare(String(a.started_at)));
  return sessions;
}

function readJournalFile(dir, category) {
  const f = path.join(dir, `${category}.jsonl`);
  if (!fs.existsSync(f)) return [];
  return fs
    .readFileSync(f, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return { raw: line, parse_error: true };
      }
    });
}

function readSession(dir) {
  const result = {};
  for (const category of CATEGORIES) {
    result[category] = readJournalFile(dir, category);
  }
  return result;
}

function watchSession(dir, webContents) {
  stopWatchers();
  if (!fs.existsSync(dir)) return;
  // fs.watch on the directory catches create/modify of any *.jsonl file inside it -
  // simplest possible cross-platform live-tail without adding a dependency.
  try {
    const watcher = fs.watch(dir, { persistent: true }, (_eventType, filename) => {
      if (!filename || !filename.endsWith('.jsonl')) return;
      const category = filename.replace(/\.jsonl$/, '');
      if (!CATEGORIES.includes(category)) return;
      const entries = readJournalFile(dir, category);
      if (webContents && !webContents.isDestroyed()) {
        webContents.send('session:update', { category, entries });
      }
    });
    activeWatchers.push(watcher);
  } catch {
    // fs.watch can throw on some filesystems/platforms (e.g. certain network
    // mounts) - the GUI still works via manual refresh, it just won't auto-update.
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 750,
    title: 'efficient-agent-skills — token-frugal activity journal',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

ipcMain.handle('sessions:root', () => ROOT);
ipcMain.handle('sessions:list', () => listSessions());
ipcMain.handle('session:read', (_evt, dir) => readSession(dir));
ipcMain.handle('session:watch', (evt, dir) => {
  watchSession(dir, evt.sender);
  return true;
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  stopWatchers();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
