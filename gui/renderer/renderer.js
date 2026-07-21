// renderer.js: plain DOM, no framework - this is a small local dev tool, adding a
// UI framework dependency would be exactly the kind of unnecessary weight this
// project argues against elsewhere.
let currentData = { ast: [], tools: [], fallback: [] };
let selectedDir = null;

function fmtTime(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleTimeString();
  } catch {
    return ts;
  }
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderAst(entries) {
  const tbody = document.querySelector('#panel-ast tbody');
  tbody.innerHTML = entries
    .slice()
    .reverse()
    .map((e) => {
      // Two schemas can appear here: the vendored MCP server's own journal
      // calls (tool/slug/language/...) and self-reported entries from
      // `bin/log-ast` for any other AST tool (skill/target/result/...).
      // Normalize both to the same four display columns.
      const toolCol = e.tool || e.skill || '';
      const detail = e.slug || e.target || e.language || '';
      const languageCol = e.language || '';
      const success = e.success !== false && !e.error;
      const matchedVal = e.matched === true || e.matched === 'true'
        ? true
        : e.matched === false || e.matched === 'false'
        ? false
        : e.matched;
      const result = e.error
        ? `<span class="fail">${escapeHtml(e.error)}</span>`
        : e.result_count !== undefined
        ? `${e.result_count} skills`
        : e.result
        ? `${escapeHtml(e.result)}`
        : matchedVal !== undefined
        ? (matchedVal ? 'matched' : 'no match')
        : e.est_tokens_saved
        ? `<span class="ok">~${e.est_tokens_saved} tokens saved</span>`
        : success
        ? '<span class="ok">ok</span>'
        : '';
      return `<tr><td>${fmtTime(e.timestamp)}</td><td>${escapeHtml(toolCol)}</td><td>${escapeHtml(detail)}</td><td>${escapeHtml(languageCol)}</td><td>${result}</td></tr>`;
    })
    .join('');
}

function renderTools(entries) {
  const tbody = document.querySelector('#panel-tools tbody');
  tbody.innerHTML = entries
    .slice()
    .reverse()
    .map((e) => {
      const detail = e.command || e.file || e.source || e.path || '';
      const result = e.est_tokens_saved
        ? `<span class="ok">~${e.est_tokens_saved} tokens saved</span>`
        : e.outcome
        ? escapeHtml(e.outcome)
        : e.exit_status !== undefined
        ? e.exit_status === 0
          ? '<span class="ok">ok</span>'
          : `<span class="fail">exit ${e.exit_status}</span>`
        : '';
      return `<tr><td>${fmtTime(e.timestamp)}</td><td>${escapeHtml(e.tool)}</td><td>${escapeHtml(detail)}</td><td>${result}</td></tr>`;
    })
    .join('');
}

function renderFallback(entries) {
  const tbody = document.querySelector('#panel-fallback tbody');
  tbody.innerHTML = entries
    .slice()
    .reverse()
    .map(
      (e) =>
        `<tr><td>${fmtTime(e.timestamp)}</td><td>${escapeHtml(e.source)}</td><td>${escapeHtml(e.reason)}</td><td>${escapeHtml(e.attempted)}</td><td>${e.est_tokens ? '~' + e.est_tokens : ''}</td></tr>`
    )
    .join('');
}

function renderStats() {
  const astSaved = currentData.ast.reduce((sum, e) => sum + (e.est_tokens_saved || 0), 0);
  const toolsSaved = currentData.tools.reduce((sum, e) => sum + (e.est_tokens_saved || 0), 0);
  const fallbackSpent = currentData.fallback.reduce((sum, e) => sum + (e.est_tokens || 0), 0);

  document.getElementById('stat-ast').textContent = currentData.ast.length;
  document.getElementById('stat-tools').textContent = currentData.tools.length;
  document.getElementById('stat-fallback').textContent = currentData.fallback.length;
  document.getElementById('stat-tokens-saved').textContent = (astSaved + toolsSaved).toLocaleString();
  document.getElementById('stat-tokens-spent').textContent = fallbackSpent.toLocaleString();
}

function renderAll() {
  renderAst(currentData.ast);
  renderTools(currentData.tools);
  renderFallback(currentData.fallback);
  renderStats();
}

function setupTabs() {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`panel-${btn.dataset.tab}`).classList.add('active');
    });
  });
}

async function selectSession(session, listItemEl) {
  document.querySelectorAll('#session-list li').forEach((li) => li.classList.remove('selected'));
  if (listItemEl) listItemEl.classList.add('selected');
  document.getElementById('app').classList.remove('no-session');

  selectedDir = session.dir;
  currentData = await window.efficientSkills.readSession(session.dir);
  renderAll();
  await window.efficientSkills.watchSession(session.dir);
}

async function loadSessions() {
  const root = await window.efficientSkills.getRoot();
  document.getElementById('root-path').textContent = root;

  const sessions = await window.efficientSkills.listSessions();
  const list = document.getElementById('session-list');
  list.innerHTML = '';

  if (sessions.length === 0) {
    document.getElementById('app').classList.add('no-session');
    return;
  }

  let matchedExistingSelection = false;
  sessions.forEach((session, idx) => {
    const li = document.createElement('li');
    const counts = session.counts || {};
    li.innerHTML = `
      <span class="session-name">${escapeHtml(session.name)}</span>
      <span class="session-meta">${escapeHtml(session.started_at || '')}</span>
      <span class="session-counts">ast ${counts.ast || 0} · tools ${counts.tools || 0} · fallback ${counts.fallback || 0}</span>
    `;
    li.addEventListener('click', () => selectSession(session, li));
    list.appendChild(li);

    if (session.dir === selectedDir) {
      li.classList.add('selected');
      matchedExistingSelection = true;
    } else if (!selectedDir && idx === 0) {
      // First-ever load with nothing selected yet: default to the most recent session.
      selectSession(session, li);
      matchedExistingSelection = true;
    }
  });

  if (!matchedExistingSelection && sessions.length > 0) {
    // Previously selected session disappeared (rare); fall back to the newest one.
    const firstLi = list.firstElementChild;
    selectSession(sessions[0], firstLi);
  }
}

window.efficientSkills.onSessionUpdate(({ category, entries }) => {
  currentData[category] = entries;
  renderAll();
});

setupTabs();
loadSessions();

// Re-scan the session list periodically so newly created sessions (e.g. a fresh
// `session-init` call from the agent) show up without restarting the GUI.
setInterval(loadSessions, 5000);
