// Shared by the page and the service worker: storage, dates and reminders.
const DB = 'taqweem', STORE = 'events';
const openDB = () => new Promise((ok, no) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
async function tx(mode, fn) {
  const db = await openDB();
  try {
    return await new Promise((ok, no) => {
      const t = db.transaction(STORE, mode), q = fn(t.objectStore(STORE));
      t.oncomplete = () => ok(q && q.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  } finally { db.close(); }
}
const dbAll = () => tx('readonly', s => s.getAll());
const dbPut = (...list) => tx('readwrite', s => { list.forEach(e => s.put(e)); });
const dbDel = id => tx('readwrite', s => { s.delete(id); });

const LOC = 'ar-EG-u-nu-latn';
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayDiff = (date, now) => Math.round((fromIso(date) - addDays(now, 0)) / 864e5);
const clock = m => { m = Math.round(m); const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'ص' : 'م'}`; };
const dayName = (date, now) => {
  const n = dayDiff(date, now);
  return n === 0 ? 'النهارده' : n === 1 ? 'بكرة' : n === 2 ? 'بعد بكرة' : n === -1 ? 'امبارح'
    : new Intl.DateTimeFormat(LOC, { weekday: 'long', day: 'numeric', month: 'long' }).format(fromIso(date));
};

// Event: {id, n, date, s: minutes or null (task with no time), len, k, rem: [], fired: [], done, note}
const ALERT_AT = 9 * 60; // day reminders arrive at 9 in the morning
function fireAt(ev, r) {
  const d = fromIso(ev.date), at = (n, m) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - n, 0, m);
  if (r === 'd2') return at(2, ALERT_AT);
  if (r === 'd1') return at(1, ALERT_AT);
  if (r === 'h1') return ev.s == null ? at(0, ALERT_AT) : at(0, ev.s - 60);
  return at(0, ev.s ?? ALERT_AT);
}
const overAt = ev => { const d = fromIso(ev.date); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, ev.s == null ? 1440 : ev.s + (ev.len || 60)); };

// Marks every reminder whose time has come and returns the events to announce (each once).
async function takeDue(now = new Date()) {
  const say = [], save = [];
  for (const ev of await dbAll()) {
    if (ev.done) continue;
    const due = ev.rem.filter(r => !ev.fired.includes(r) && fireAt(ev, r) <= now);
    if (!due.length) continue;
    ev.fired = [...ev.fired, ...due];
    save.push(ev);
    if (overAt(ev) > now) say.push(ev);
  }
  if (save.length) await dbPut(...save);
  return say;
}
async function announce(reg, now = new Date()) {
  if (!self.Notification || Notification.permission !== 'granted') return [];
  const say = await takeDue(now);
  for (const ev of say) await reg.showNotification(ev.n, {
    body: dayName(ev.date, now) + (ev.s == null ? '' : ' ' + clock(ev.s)),
    tag: ev.id, renotify: true, icon: 'icon-192.png', badge: 'icon-192.png', lang: 'ar', dir: 'rtl', data: { date: ev.date }
  });
  return say;
}
