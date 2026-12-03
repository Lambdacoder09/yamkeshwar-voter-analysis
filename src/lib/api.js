const LS_NOTES_KEY = 'yamkeshwar_field_notes_v1';
const LS_SCENARIOS_KEY = 'yamkeshwar_scenarios_v1';

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export async function fetchElectionData() {
  try {
    const res = await fetch('/api/election-data');
    if (res.ok) {
      return { data: await res.json(), source: 'bun-api' };
    }
  } catch {
    // Fallback to static precached JSON when running as static/offline PWA
  }
  const fallback = await fetch('/data/yamkeshwar_combined.json');
  return { data: await fallback.json(), source: 'static-pwa' };
}

export async function fetchFieldNotes() {
  try {
    const res = await fetch('/api/field-notes');
    if (res.ok) {
      const { notes } = await res.json();
      writeLocal(LS_NOTES_KEY, notes);
      return notes;
    }
  } catch {
    // Offline fallback
  }
  return readLocal(LS_NOTES_KEY, []);
}

export async function saveFieldNote(payload) {
  try {
    const res = await fetch('/api/field-notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const { note } = await res.json();
      return note;
    }
  } catch {
    // Offline fallback
  }
  const localNotes = readLocal(LS_NOTES_KEY, []);
  const updated = { ...payload, updated_at: new Date().toISOString() };
  const idx = localNotes.findIndex((n) => n.sno_2022 === payload.sno_2022);
  if (idx >= 0) localNotes[idx] = updated;
  else localNotes.unshift(updated);
  writeLocal(LS_NOTES_KEY, localNotes);
  return updated;
}

export async function deleteFieldNote(sno) {
  try {
    const res = await fetch(`/api/field-notes/${sno}`, { method: 'DELETE' });
    if (res.ok) return true;
  } catch {
    // Offline fallback
  }
  const localNotes = readLocal(LS_NOTES_KEY, []).filter((n) => n.sno_2022 !== sno);
  writeLocal(LS_NOTES_KEY, localNotes);
  return true;
}

export async function fetchScenarios() {
  try {
    const res = await fetch('/api/scenarios');
    if (res.ok) {
      const { scenarios } = await res.json();
      writeLocal(LS_SCENARIOS_KEY, scenarios);
      return scenarios;
    }
  } catch {
    // Offline fallback
  }
  return readLocal(LS_SCENARIOS_KEY, []);
}

export async function saveScenario(payload) {
  try {
    const res = await fetch('/api/scenarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const { scenario } = await res.json();
      return scenario;
    }
  } catch {
    // Offline fallback
  }
  const local = readLocal(LS_SCENARIOS_KEY, []);
  const item = {
    id: Date.now(),
    ...payload,
    params_json:
      typeof payload.params_json === 'string'
        ? payload.params_json
        : JSON.stringify(payload.params_json),
    created_at: new Date().toISOString(),
  };
  local.unshift(item);
  writeLocal(LS_SCENARIOS_KEY, local.slice(0, 25));
  return item;
}

export async function deleteScenario(id) {
  try {
    const res = await fetch(`/api/scenarios/${id}`, { method: 'DELETE' });
    if (res.ok) return true;
  } catch {
    // Offline fallback
  }
  const local = readLocal(LS_SCENARIOS_KEY, []).filter((s) => s.id !== id);
  writeLocal(LS_SCENARIOS_KEY, local);
  return true;
}
