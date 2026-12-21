{
const $ = i => document.getElementById(i), HH = 64;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const P = { right: 'M9 5l7 7-7 7', left: 'M15 5l-7 7 7 7', grid: 'M4 6h16v14H4zM4 10.5h16M8.5 3v4M15.5 3v4', list: 'M12 7v5l3.5 2M12 3a9 9 0 100 18 9 9 0 000-18', check: 'M5 12.5l4.5 4.5L19 7.5', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18',
  bell: 'M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 21h4', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4.5v5M8 14.5v5',
  work: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', family: 'M12 20C5 15 3.5 11.5 3.5 8.8A4.3 4.3 0 0112 7a4.3 4.3 0 018.5 1.8C20.5 11.5 19 15 12 20z', sport: 'M3 12h4l2.5-6 4.5 12 2.5-6H21', self: 'M5 4h10l4 4v12H5zM9 12h6M9 16h4' };
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const KINDS = { work: 'شغل', self: 'شخصي', family: 'عيلة', sport: 'رياضة' };
const REMS = { d2: 'قبلها بيومين', d1: 'قبلها بيوم', h1: 'قبلها بساعة', d0: 'في وقتها' };
const WD = ['سبت', 'حد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة'];
const f = (d, o) => new Intl.DateTimeFormat(LOC, o).format(d);
const hij = (d, o) => { try { return new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura-nu-latn', o).format(d).replace(/\s*هـ/, ''); } catch { return ''; } };
const nowM = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60; };
const cnt = n => n === 0 ? 'مفيش مهام' : n === 1 ? 'مهمة واحدة' : n === 2 ? 'مهمتين' : n < 11 ? n + ' مهام' : n + ' مهمة';
const hrs = h => h === 0 ? 'فاضي' : h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : Number.isInteger(h) && h < 11 ? h + ' ساعات' : h + ' ساعة';
const today = () => addDays(new Date(), 0);
const satOf = d => addDays(d, -((d.getDay() + 1) % 7));
const wide = () => matchMedia('(min-width:860px)').matches, calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const byDate = (a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.s ?? -1) - (b.s ?? -1);

let byDay = new Map(), all = [];
async function reload() {
  all = (await dbAll()).sort(byDate);
  byDay = new Map();
  for (const e of all) { if (!byDay.has(e.date)) byDay.set(e.date, []); byDay.get(e.date).push(e); }
}
const evs = d => byDay.get(iso(d)) || [];
const load = d => Math.round(evs(d).reduce((a, e) => a + (e.s == null ? 0 : e.len), 0) / 30) / 2;
const heat = d => load(d) * 22 + evs(d).filter(e => e.s == null).length * 14;
const upcoming = () => { const t = iso(today()), m = nowM(); return all.filter(e => !e.done && (e.date > t || e.date === t && (e.s == null || e.s > m))); };

let sel = today(), cur = new Date(sel.getFullYear(), sel.getMonth(), 1), open = false, anim = null, lastDay = iso(sel);

function month(dir) {
  $('mt').innerHTML = `${f(cur, { month: 'long' })} <span>${cur.getFullYear()}</span>`;
  const last = new Date(cur.getFullYear(), cur.getMonth() + 1, 0), o = { month: 'long' }, a = hij(cur, o), b = hij(last, o), y = hij(last, { year: 'numeric' }).replace(/[^\d]/g, '');
  $('mh').textContent = a ? `${a === b ? a : a + ' - ' + b} ${y} هـ` : '';
  const s = satOf(cur), n = Math.ceil((Math.round((last - s) / 864e5) + 1) / 7) * 7, t = iso(today());
  $('grid').innerHTML = Array.from({ length: n }, (_, i) => {
    const d = addDays(s, i), k = iso(d), e = evs(d);
    if (d.getMonth() !== cur.getMonth()) return `<span class="c out" aria-hidden="true">${d.getDate()}</span>`;
    return `<button class="c${k === t ? ' today' : ''}${k < t ? ' past' : ''}${k === iso(sel) ? ' sel' : ''}" data-d="${d.getDate()}" style="--h:${Math.min(100, heat(d))}" aria-label="${f(d, { weekday: 'long', day: 'numeric', month: 'long' })}، ${cnt(e.length)}">${d.getDate()}${e[0] ? `<span style="color:color-mix(in oklab,var(--${e[0].k}) 65%,#fff)">${ico(e[0].k)}</span>` : ''}<small>${e.slice(0, 4).map(v => `<b style="--k:color-mix(in oklab,var(--${v.k}) 60%,#fff)"></b>`).join('')}</small></button>`;
  }).join('');
  if (dir) { const g = $('grid'); g.classList.remove('swap'); g.offsetWidth; g.style.setProperty('--from', dir > 0 ? '-40px' : '40px'); g.classList.add('swap'); }
  const w = Array.from({ length: 7 }, (_, i) => addDays(satOf(sel), i)), v = w.map(load), mx = Math.max(4, ...v);
  $('wt').textContent = hrs(v.reduce((p, q) => p + q, 0));
  $('bars').innerHTML = w.map((d, i) => `<button data-k="${iso(d)}" class="${iso(d) === iso(sel) ? 'on' : ''}" aria-label="${f(d, { weekday: 'long' })}، ${hrs(v[i])}"><div><i style="height:${v[i] / mx * 100}%"></i></div>${WD[i]}</button>`).join('');
  const up = upcoming().slice(0, 4);
  $('soon').innerHTML = up.length ? up.map(e => `<li><button data-k="${e.date}"><span class="ic" style="--k:var(--${e.k})">${ico(e.k)}</span><div><p>${esc(e.n)}</p><span class="sub">${dayName(e.date, new Date())}</span></div><span>${e.s == null ? '' : clock(e.s)}</span></button></li>`).join('')
    : '<li class="empty">مفيش حاجة جاية. دوس + واكتب أول مهمة.</li>';
}

function hero() {
  const isT = iso(sel) === iso(today()), h = $('hero'), m = nowM(), list = evs(sel);
  let e, big = '', sub = '', hot = false;
  if (isT) {
    e = list.find(v => !v.done && v.s != null && v.s <= m && v.s + v.len > m);
    if (e) { big = clock(e.s + e.len); sub = 'شغال دلوقتي، بيخلص'; }
    else if (e = upcoming().find(v => v.s != null)) {
      const left = dayDiff(e.date, new Date()) * 1440 + e.s - m;
      hot = left < 60;
      if (hot) { const s = Math.max(0, Math.round(left * 60)); big = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
      else big = left < 1440 ? `${Math.floor(left / 60)} س ${Math.floor(left % 60)} د` : clock(e.s);
      sub = `الجاي، ${dayName(e.date, new Date())}${left < 1440 ? ' ' + clock(e.s) : ''}`;
    }
  } else if (e = list.find(v => v.s != null)) { big = clock(e.s); sub = 'أول ميعاد في اليوم'; }
  const free = list.length ? ['مهام من غير ساعة', cnt(list.length)] : ['يوم فاضي', 'دوس + عشان تضيف مهمة'];
  const id = JSON.stringify([e && e.id, e && e.n, e && e.k, sub, hot, free]);
  if (h.dataset.id !== id) {
    h.dataset.id = id;
    h.className = 'glass' + (hot ? ' hot' : '');
    h.innerHTML = e ? `<span class="ic" style="--k:var(--${hot ? 'hot' : e.k})">${ico(e.k)}</span><div><p class="sub">${sub}</p><h2>${esc(e.n)}</h2></div><p id="count"></p>`
      : `<span class="ic" style="--k:var(--teal)">${ico('check')}</span><div><h2>${free[0]}</h2><p class="sub">${free[1]}</p></div>`;
  }
  if (e) $('count').textContent = big;
}

let h0 = 5;
const card = (v, css, slim) => `<div class="ev${v.done ? ' done' : ''}${slim ? ' slim' : ''}" data-id="${esc(v.id)}" style="--k:var(--${v.k});${css}"><button class="open"><p>${esc(v.n)}</p>${v.s == null ? '' : `<small>${clock(v.s)} - ${clock(v.s + v.len)}</small>`}</button><button class="tick" aria-pressed="${v.done}" aria-label="خلصت ${esc(v.n)}"><span>${ico('check')}</span></button></div>`;
function lanes(list) { // side by side columns for events that overlap
  const out = [];
  let group = [], end = -1;
  const flush = () => { const n = Math.max(0, ...group.map(g => g.l)) + 1; group.forEach(g => out.push({ ...g, n })); group = []; };
  for (const v of list) {
    const e = Math.min(1440, v.s + Math.max(v.len, 42));
    if (v.s >= end) { flush(); end = -1; }
    let l = 0;
    while (group.some(g => g.l === l && g.e > v.s)) l++;
    group.push({ v, l, e });
    end = Math.max(end, e);
  }
  flush();
  return out;
}
function day(scroll) {
  const isT = iso(sel) === iso(today()), list = evs(sel), e = list.filter(v => v.s != null), p = prayers(sel);
  $('dt').textContent = isT ? 'النهارده' : f(sel, { weekday: 'long' });
  $('dh').textContent = `${isT ? f(sel, { weekday: 'long' }) + ' ' : ''}${f(sel, { day: 'numeric', month: 'long' })}، ${hij(sel, { day: 'numeric', month: 'long' })}`;
  $('td').style.visibility = isT ? 'hidden' : '';
  $('tasks').innerHTML = list.filter(v => v.s == null).map(v => card(v, '')).join('');
  h0 = Math.floor(Math.min(p[0][1], ...e.map(v => v.s)) / 60);
  const y = m => (m - h0 * 60) / 60 * HH;
  $('tl').style.height = y(1440) + 12 + 'px';
  $('tl').innerHTML = Array.from({ length: 25 - h0 }, (_, i) => { const h = (h0 + i) % 24; return `<div class="hr" style="top:${i * HH}px"><span>${h % 12 || 12} ${h < 12 ? 'ص' : 'م'}</span></div>`; }).join('')
    + p.map(([n, m]) => `<div class="pr" style="top:${y(m)}px">${n}<br>${clock(m)}</div>`).join('')
    + `<div id="ln">${lanes(e).map(g => card(g.v, `top:${y(g.v.s) + 1}px;height:${y(g.e) - y(g.v.s) - 2}px;inset-inline-start:${g.l / g.n * 100}%;width:calc(${100 / g.n}% - ${g.n > 1 ? 3 : 0}px)`, g.n > 1)).join('')}</div>`
    + (isT ? '<div id="now"></div>' : '');
  const d = list.filter(v => v.done).length;
  $('pt').textContent = list.length ? `خلصت ${d} من ${list.length}` : 'مفيش مهام';
  $('pb').style.width = (list.length ? d / list.length * 100 : 0) + '%';
  hero(); line();
  if (scroll) { const first = isT ? nowM() - 60 : e[0] ? e[0].s - 60 : 480; $('sc').scrollTop = $('tasks').children.length ? 0 : Math.max(0, y(first)); }
}
function line() { const n = $('now'); if (n) n.style.top = (nowM() - h0 * 60) / 60 * HH + 'px'; }

// Tasks whose reminder window is open now, and unfinished ones from past days.
function active() {
  const now = new Date(), near = [], late = [];
  for (const e of all) {
    if (e.done) continue;
    const n = dayDiff(e.date, now);
    if (n < 0) late.unshift(e);
    else if (n === 0 || n === 1 && (e.rem.includes('d1') || e.rem.includes('d2')) || n === 2 && e.rem.includes('d2')) near.push(e);
  }
  return { near, late };
}
function bell() {
  const { near, late } = active(), n = near.length + late.length;
  $('bell').innerHTML = ico('bell') + (n ? `<span class="badge">${n > 99 ? '99+' : n}</span>` : '');
  $('bell').setAttribute('aria-label', `التنبيهات، ${n}`);
  if (navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
  const it = (e, c) => `<button class="item ${c}" data-k="${e.date}"><span class="ic" style="--k:var(--${c ? 'hot' : e.k})">${ico(e.k)}</span><div><p>${esc(e.n)}</p><span class="sub">${dayName(e.date, new Date())}${e.s == null ? '' : ' ' + clock(e.s)}</span></div></button>`;
  $('al').innerHTML = (near.length ? '<p class="grp">قرّبت</p>' + near.map(e => it(e, 'near')).join('') : '') + (late.length ? '<p class="grp">فاتتك</p>' + late.map(e => it(e, '')).join('') : '') || '<p class="empty">مفيش تنبيهات دلوقتي.</p>';
}
async function refresh(scroll) { await reload(); month(); day(scroll); bell(); }

function tabs() {
  $('tm').removeAttribute('aria-current'); $('ty').removeAttribute('aria-current');
  $(open ? 'ty' : 'tm').setAttribute('aria-current', 'page');
  $('month').inert = open && !wide(); $('day').inert = !open && !wide();
}
function cellClip() {
  const c = $('grid').querySelector(`[data-d="${sel.getDate()}"]`), b = $('views').getBoundingClientRect();
  if (!c || iso(sel).slice(0, 7) !== iso(cur).slice(0, 7)) return 'inset(45% 45% 45% 45% round 14px)';
  const r = c.getBoundingClientRect(), q = v => Math.max(0, v) + 'px';
  return `inset(${q(r.top - b.top)} ${q(b.right - r.right)} ${q(b.bottom - r.bottom)} ${q(r.left - b.left)} round 14px)`;
}
function morph(on) {
  if (on === open) return;
  open = on;
  if (anim) anim.cancel();
  tabs();
  if (wide()) { $('app').classList.toggle('open', on); return; }
  $('app').classList.add('open');
  const end = () => { anim = null; if (!open) $('app').classList.remove('open'); };
  if (calm()) return end();
  const k = [{ clipPath: cellClip() }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], o = { duration: on ? 420 : 300, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' };
  if (!on) k.reverse();
  const me = anim = $('day').animate(k, o), big = { transform: 'scale(1.08)', opacity: .3 }, flat = { transform: 'none', opacity: 1 };
  $('month').animate(on ? [flat, big] : [big, flat], o.duration);
  me.onfinish = () => { if (anim === me) { end(); me.cancel(); } };
}
// The phone's back button closes the day.
const openDay = () => { if (!open) { if (!wide()) history.pushState({ day: 1 }, ''); morph(true); } };
const closeDay = () => { if (history.state && history.state.day) history.back(); else morph(false); };
addEventListener('popstate', () => { if (open && !(history.state && history.state.day)) morph(false); });
function pick(d, show) { sel = d; cur = new Date(d.getFullYear(), d.getMonth(), 1); month(); day(true); if (show) openDay(); }
const go = n => { cur = new Date(cur.getFullYear(), cur.getMonth() + n, 1); month(n); };

let tt;
const toast = s => { $('toast').textContent = s; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 3200); };

// Editor
let editing = null, touched = new Set(), parsed = null;
const checked = n => [...document.querySelectorAll(`input[name=${n}]:checked`)].map(x => x.value);
const check = (n, v) => document.querySelectorAll(`input[name=${n}]`).forEach(x => x.checked = v.includes(x.value));
const mins = v => v ? +v.slice(0, 2) * 60 + +v.slice(3, 5) : null;
const hhmm = m => m == null ? '' : `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const draft = () => ({ n: (parsed && parsed.n) || $('title').value.trim(), date: $('date').value, s: mins($('time').value), len: +$('len').value, rem: checked('rem'), k: checked('kind')[0] || 'self', note: $('note').value.trim() });
// Two days and one day before; if both have passed, the nearest one that still can ring.
const usual = d => { if (!d.date) return ['d2', 'd1']; const ok = r => fireAt(d, r) > new Date(), a = ['d2', 'd1'].filter(ok); return a.length ? a : ['h1', 'd0'].filter(r => ok(r) && (r !== 'h1' || d.s != null)).slice(0, 1); };
function preview() {
  if (!editing) {
    parsed = parseLine($('title').value);
    if (!touched.has('date')) $('date').value = parsed.date || iso(sel < today() ? today() : sel);
    if (!touched.has('time')) $('time').value = hhmm(parsed.s);
    if (!touched.has('rem')) check('rem', parsed.rem || usual({ date: $('date').value, s: mins($('time').value) }));
    if (!touched.has('kind')) check('kind', [parsed.k]);
  }
  const d = draft();
  $('lenbox').hidden = d.s == null;
  $('hint').textContent = !editing && $('title').value.trim() && d.date ? `هتتسجل: ${d.n}، ${dayName(d.date, new Date())}${d.s == null ? '' : ' ' + clock(d.s)}` : '';
  if (!d.date) { $('rh').textContent = ''; return; }
  const next = d.rem.map(r => fireAt(d, r)).filter(t => t > new Date()).sort((a, b) => a - b)[0];
  $('rh').textContent = !d.rem.length ? 'من غير تنبيه' : next ? `أول تنبيه: ${dayName(iso(next), new Date())} ${clock(next.getHours() * 60 + next.getMinutes())}` : 'وقت التنبيه ده عدّى، اختار تنبيه أقرب';
}
function edit(ev) {
  editing = ev || null; touched = new Set(); parsed = null;
  $('et').textContent = ev ? 'تعديل' : 'إضافة';
  $('title').value = ev ? ev.n : '';
  $('note').value = ev ? ev.note || '' : '';
  $('len').value = ev ? ev.len : 60;
  if (ev) { $('date').value = ev.date; $('time').value = hhmm(ev.s); check('rem', ev.rem); check('kind', [ev.k]); }
  $('del').hidden = $('ics').hidden = !ev;
  preview();
  $('edit').showModal();
  $('edit').scrollTop = 0;
  if (!ev) $('title').focus();
}
$('rem').innerHTML = Object.entries(REMS).map(([v, t]) => `<label><input type="checkbox" name="rem" value="${v}"><span>${t}</span></label>`).join('');
$('kind').innerHTML = Object.entries(KINDS).map(([v, t]) => `<label style="--k:var(--${v})"><input type="radio" name="kind" value="${v}"><span>${ico(v)}${t}</span></label>`).join('');
$('form').addEventListener('input', e => { touched.add(e.target.name || e.target.id); preview(); });
$('form').onsubmit = async e => {
  e.preventDefault();
  const d = draft();
  if (!d.n || !d.date) return;
  const now = new Date(), ev = { ...(editing || { id: now.getTime().toString(36) + Math.random().toString(36).slice(2, 8), done: false }), ...d };
  ev.fired = ev.rem.filter(r => fireAt(ev, r) <= now);
  try { await dbPut(ev); } catch { toast('الحفظ ما تمّش، جرّب تاني'); return; }
  $('edit').close();
  await reload(); pick(fromIso(ev.date)); bell(); toast('اتحفظت على جهازك');
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
};
let sure = 0;
$('del').onclick = async () => {
  if (Date.now() - sure > 3000) { sure = Date.now(); $('del').textContent = 'دوس تاني للتأكيد'; setTimeout(() => $('del').textContent = 'حذف', 3000); return; }
  sure = 0;
  await dbDel(editing.id); $('edit').close(); await refresh(); toast('اتحذفت');
};

// Phone calendar file: the phone's own alarms ring with no internet and with this app closed.
function icsFor(list) {
  const z = n => String(n).padStart(2, '0'), ymd = d => `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}`, stamp = d => `${ymd(d)}T${z(d.getHours())}${z(d.getMinutes())}00`;
  const txt = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
  const fold = l => { if (new TextEncoder().encode(l).length <= 74) return l; const c = [...l], o = []; while (c.length) o.push(c.splice(0, 18).join('')); return o.join('\r\n '); };
  const utc = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Taqweemi//AR', 'CALSCALE:GREGORIAN'];
  for (const e of list) {
    const b = fromIso(e.date), at = m => new Date(b.getFullYear(), b.getMonth(), b.getDate(), 0, m), start = at(e.s ?? 0);
    L.push('BEGIN:VEVENT', `UID:${e.id}@taqweemi`, `DTSTAMP:${utc}`, `SUMMARY:${txt(e.n)}`);
    if (e.note) L.push(`DESCRIPTION:${txt(e.note)}`);
    if (e.s == null) L.push(`DTSTART;VALUE=DATE:${ymd(b)}`, `DTEND;VALUE=DATE:${ymd(addDays(b, 1))}`);
    else L.push(`DTSTART:${stamp(start)}`, `DTEND:${stamp(at(e.s + e.len))}`);
    for (const r of e.rem) { if (fireAt(e, r) <= new Date()) continue; const m = Math.round((start - fireAt(e, r)) / 6e4); L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${txt(e.n)}`, `TRIGGER:${m < 0 ? '' : '-'}PT${Math.abs(m)}M`, 'END:VALARM'); }
    L.push('END:VEVENT');
  }
  return [...L, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
async function give(text, name, type) {
  const file = new File([text], name, { type });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}
$('ics').onclick = () => give(icsFor([editing]), 'task.ics', 'text/calendar');
$('icsall').onclick = () => { const l = upcoming(); if (l.length) give(icsFor(l), 'taqweemi.ics', 'text/calendar'); else toast('مفيش مهام جاية'); };
$('exp').onclick = () => give(JSON.stringify({ app: 'taqweemi', v: 1, events: all }), `taqweemi-${iso(new Date())}.json`, 'application/json');
$('imp').onclick = () => $('file').click();
$('file').onchange = async () => {
  const file = $('file').files[0];
  if (!file) return;
  try {
    const j = JSON.parse(await file.text());
    if (j.app !== 'taqweemi' || !Array.isArray(j.events)) throw 0;
    const good = j.events.filter(e => e && typeof e.id === 'string' && typeof e.n === 'string' && /^\d{4}-\d\d-\d\d$/.test(e.date)).map(e => ({
      id: e.id, n: e.n.slice(0, 160), date: e.date, s: Number.isInteger(e.s) && e.s >= 0 && e.s < 1440 ? e.s : null, len: Number.isInteger(e.len) && e.len > 0 ? Math.min(e.len, 1440) : 60, k: Object.hasOwn(KINDS, e.k) ? e.k : 'self',
      rem: [].concat(e.rem || []).filter(r => Object.hasOwn(REMS, r)), fired: [].concat(e.fired || []).filter(r => Object.hasOwn(REMS, r)), done: !!e.done, note: String(e.note || '').slice(0, 2000) }));
    await dbPut(...good); await refresh(); $('settings').close(); toast(`رجع ${cnt(good.length)}`);
  } catch { toast('الملف ده مش نسخة من التطبيق'); }
  $('file').value = '';
};

// Install, offline state and notifications
let ask = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; status(); });
addEventListener('appinstalled', () => { ask = null; status(); });
async function status() {
  const saved = 'serviceWorker' in navigator && 'caches' in self && navigator.serviceWorker.controller && await caches.match('app.js');
  $('offs').textContent = saved ? 'جاهز، التطبيق كله محفوظ على الجهاز' : 'لسه بيتحفظ، سيبه مفتوح ثواني والنت شغال';
  $('offs').classList.toggle('ok', !!saved);
  $('inst').hidden = !ask;
  const p = self.Notification ? Notification.permission : 'none';
  $('nots').textContent = p === 'granted' ? 'شغالة. لو التطبيق مقفول ممكن تتأخر أو ما توصلش، فاعتمد على تقويم الموبايل للمهم.' : p === 'denied' ? 'مقفولة من إعدادات الموبايل' : p === 'none' ? 'ثبّت التطبيق على الشاشة الرئيسية الأول' : 'مقفولة';
  $('perm').hidden = p !== 'default';
}
// Keeps trying until the whole app is saved on the device, however often the connection drops.
let saving = false;
async function saveOffline() {
  if (saving) return;
  saving = true;
  for (let n = 1; n <= 30; n++) {
    try {
      const reg = await navigator.serviceWorker.register('sw.js'), w = reg.installing || reg.waiting;
      if (w && !reg.active) await new Promise(ok => { const c = () => { if (/activated|redundant/.test(w.state)) ok(); }; w.addEventListener('statechange', c); c(); });
      if (reg.active) break;
    } catch (e) { console.warn('offline save, attempt', n, e.message); }
    await new Promise(ok => setTimeout(ok, Math.min(n * 2000, 20000)));
  }
  saving = false;
  status();
}
async function background() {
  try { const r = await navigator.serviceWorker.ready; if (r.periodicSync) await r.periodicSync.register('reminders', { minInterval: 6 * 36e5 }); } catch {}
}
async function remind() {
  if (!('serviceWorker' in navigator)) return;
  try { const reg = await navigator.serviceWorker.getRegistration(); if (reg && reg.active) await announce(reg); } catch (e) { console.error(e); }
}
$('inst').onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; status(); };
$('perm').onclick = async () => { await Notification.requestPermission(); await status(); background(); remind(); };

// Wiring
$('wd').innerHTML = WD.map(x => `<span>${x}</span>`).join('');
for (const [i, n] of [['mp', 'right'], ['dp', 'right'], ['mn', 'left'], ['dn', 'left'], ['back', 'grid'], ['gear', 'gear'], ['plus', 'plus']]) $(i).innerHTML = ico(n);
$('plus').firstChild.style.margin = 'auto';
$('tm').innerHTML = ico('grid') + 'الشهر'; $('ty').innerHTML = ico('list') + 'اليوم';
document.querySelectorAll('[data-close]').forEach(b => { b.innerHTML = ico('x'); b.onclick = () => b.closest('dialog').close(); });
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d && d !== $('edit')) d.close(); }));
$('mp').onclick = () => go(-1); $('mn').onclick = () => go(1);
$('dp').onclick = () => pick(addDays(sel, -1)); $('dn').onclick = () => pick(addDays(sel, 1)); $('td').onclick = () => pick(today());
$('back').onclick = $('tm').onclick = closeDay;
$('ty').onclick = () => { if (!open) pick(sel, true); };
$('plus').onclick = () => edit();
$('bell').onclick = () => { bell(); $('alerts').showModal(); };
$('gear').onclick = () => { status(); $('settings').showModal(); };
let moved = false, x0 = 0, y0 = 0;
$('cal').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; moved = false; }, { passive: true });
$('cal').addEventListener('touchend', e => { const t = e.changedTouches[0], dx = t.clientX - x0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - y0) * 1.5) { moved = true; go(dx > 0 ? 1 : -1); setTimeout(() => moved = false, 350); } }, { passive: true });
$('grid').onclick = e => { const c = e.target.closest('[data-d]'); if (c && !moved) pick(new Date(cur.getFullYear(), cur.getMonth(), +c.dataset.d), true); };
$('bars').onclick = $('soon').onclick = $('al').onclick = e => { const c = e.target.closest('[data-k]'); if (c) { $('alerts').close(); pick(fromIso(c.dataset.k), true); } };
$('sc').onclick = async e => {
  const b = e.target.closest('.ev'), v = b && all.find(x => x.id === b.dataset.id);
  if (!v) return;
  if (e.target.closest('.tick')) { await dbPut({ ...v, done: !v.done }); await refresh(); } else edit(v);
};
matchMedia('(min-width:860px)').addEventListener('change', () => { $('app').classList.toggle('open', open); tabs(); });
const fromHash = () => { const h = location.hash.slice(1); if (/^\d{4}-\d\d-\d\d$/.test(h)) { history.replaceState(null, '', location.pathname); pick(fromIso(h), true); } };
addEventListener('hashchange', fromHash);

let beat = 0;
function tick() {
  hero(); line();
  if (lastDay !== iso(today())) { const was = iso(sel) === lastDay; lastDay = iso(today()); if (was) pick(today()); else month(); bell(); }
  if (++beat % 20 === 0) remind();
}
document.addEventListener('visibilitychange', async () => { if (!document.hidden) { if (!$('edit').open) await refresh(); tick(); remind(); } });
(async () => {
  try { await refresh(true); } catch (e) { console.error(e); toast('المتصفح مانع الحفظ على الجهاز'); month(); day(true); bell(); }
  tabs(); fromHash(); setInterval(tick, 1000);
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.date) pick(fromIso(e.data.date), true); });
  navigator.serviceWorker.addEventListener('controllerchange', status);
  addEventListener('online', saveOffline);
  background();
  await saveOffline();
  remind();
})();
}
