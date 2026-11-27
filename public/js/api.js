export async function api(path, body) {
  if (location.protocol === 'file:') {
    throw new Error('Run npm start, then open http://localhost:3000');
  }
  let r, text;
  try {
    r = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {})
    });
    text = await r.text();
  } catch {
    throw new Error('Cannot reach the server. Run npm start and open http://localhost:3000');
  }
  let j = {};
  try { j = text ? JSON.parse(text) : {}; } catch {}
  if (!r.ok) throw new Error(j.error || `Server error ${r.status}`);
  if (!text) throw new Error('Empty reply from server');
  return j;
}

export async function fetchState(session, refreshStream = false) {
  const body = { code: session.code, token: session.token };
  if (refreshStream || !session.stream) body.refreshStream = true;
  return api('/api/state', body);
}
