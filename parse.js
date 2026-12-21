// Reads a sentence such as "اجتماع مع أحمد بكرة الساعة 5 ونص وفكرني قبلها بيومين".
function parseLine(text, now = new Date()) {
  const out = { n: '', date: null, s: null, rem: null, k: null };
  let t = ' ' + text.replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632).replace(/[،,.!؟]/g, ' ').replace(/\s+/g, ' ') + ' ';
  const a = '[اأإآ]', eat = (re, fn) => { const m = t.match(re); if (!m) return false; if (fn(m) === false) return false; t = t.replace(m[0], ' '); return true; };
  const today = addDays(now, 0);

  const rem = new Set();
  const lead = `(?: و?(?:فكرني|فكريني|نبهني|ذكرني))?`;
  while (eat(new RegExp(`${lead} و?(?:قبلها|قبله|قبل الميعاد) (?:ب ?)?(يومين|يوم|ساعة|ساعه)(?: ?و ?(?:ب ?)?(يومين|يوم|ساعة|ساعه))?(?= )`), m => {
    for (const w of m.slice(1)) if (w) rem.add(w === 'يومين' ? 'd2' : w === 'يوم' ? 'd1' : 'h1');
  }));
  if (rem.size) out.rem = [...rem];

  const set = d => { out.date = iso(d); };
  const days = [`ال${a}?حد|حد`, `ال${a}[تث]نين|${a}[تث]نين`, 'ال[تث]لا[تث]اء|ال[تث]لا[تث]', `ال${a}ربعاء|ال${a}ربع`, 'الخميس', 'الجمعة|الجمعه', 'السبت'];
  const months = [`يناير`, 'فبراير', 'مارس', `${a}بريل`, 'مايو', 'يونيو|يونيه', 'يوليو|يوليه', `${a}غسطس`, 'سبتمبر', `${a}كتوبر`, 'نوفمبر', 'ديسمبر'];
  const real = (y, m, d) => { const x = new Date(y, m, d); return x.getMonth() === m && x.getDate() === d ? x : null; };
  const nextYear = (m, d) => { const x = real(today.getFullYear(), m, d); return x && x < today ? real(today.getFullYear() + 1, m, d) : x; };
  const useMonth = i => eat(new RegExp(` (?:يوم )?(\\d{1,2}) (?:${months[i]})(?= )`), m => { const x = nextYear(i, +m[1]); if (!x) return false; set(x); });
  eat(/ (?:يوم )?(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?(?= )/, m => { const x = m[3] ? real(+m[3], m[2] - 1, +m[1]) : nextYear(m[2] - 1, +m[1]); if (!x) return false; set(x); })
  || months.some((_, i) => useMonth(i))
  || eat(/ بعد (?:بكرة|بكره|بكرا|غد)(?= )/, () => set(addDays(today, 2)))
  || eat(/ (?:بكرة|بكره|بكرا|غدا|غدًا)(?= )/, () => set(addDays(today, 1)))
  || eat(/ (?:النهارده|النهاردة|انهارده|انهاردة|اليوم)(?= )/, () => set(today))
  || eat(/ بعد يومين(?= )/, () => set(addDays(today, 2)))
  || eat(/ بعد (?:أسبوع|اسبوع)(?= )/, () => set(addDays(today, 7)))
  || eat(/ بعد (\d{1,3}) (?:يوم|أيام|ايام)(?= )/, m => set(addDays(today, +m[1])))
  || days.some((p, i) => eat(new RegExp(` (?:يوم )${i < 2 ? '' : '?'}(?:${p})(?: (?:الجاي|الجاية|القادم))?(?= )`), () => set(addDays(today, (i - today.getDay() + 7) % 7 || 7))))
  || days.slice(0, 2).some((p, i) => eat(new RegExp(` (?:${p.split('|')[0]})(?: الجاي)?(?= )`), () => set(addDays(today, (i - today.getDay() + 7) % 7 || 7))))
  || eat(/ يوم (\d{1,2})(?= )/, m => { let x = real(today.getFullYear(), today.getMonth(), +m[1]); if (!x || x < today) x = real(today.getFullYear(), today.getMonth() + 1, +m[1]) || real(today.getFullYear() + 1, 0, +m[1]); if (!x) return false; set(x); });

  const words = { 'واحدة': 1, 'واحده': 1, 'اتنين': 2, 'تلاتة': 3, 'تلاته': 3, 'أربعة': 4, 'اربعة': 4, 'اربعه': 4, 'خمسة': 5, 'خمسه': 5, 'ستة': 6, 'سته': 6, 'سبعة': 7, 'سبعه': 7, 'تمانية': 8, 'تمانيه': 8, 'تسعة': 9, 'تسعه': 9, 'عشرة': 10, 'عشره': 10, 'حداشر': 11, 'اتناشر': 12 };
  t = t.replace(/ (الساعة|الساعه) (\S+)(?= )/, (m, h, w) => words[w] ? ` ${h} ${words[w]}` : m);
  const frac = '(?: ?(و ?نص|و ?ربع|و ?تلت|إلا ربع|الا ربع|إلا تلت|الا تلت))?', part = '(?: (?:ال|بال|ب)?(صبح|صبحا|صباحا|ص|ضهر|ظهر|عصر|مغرب|عشا|مساء|مسا|ليل|م)|(?: بالليل()))?';
  const time = m => {
    let h = +m[1], mi = +(m[2] || 0); const p = m[4] ?? (m[5] !== undefined ? 'ليل' : '');
    if (h > 23 || mi > 59) return false;
    if (h <= 12) {
      const am = /^ص/.test(p);
      if (h === 12) h = am || p === 'ليل' ? 0 : 12;
      else if (!am && (p || h < 8)) h += 12;
    }
    const f = (m[3] || '').replace(/ /g, '');
    out.s = h * 60 + mi + (f === 'ونص' ? 30 : f === 'وربع' ? 15 : f === 'وتلت' ? 20 : /ربع/.test(f) ? -15 : /تلت/.test(f) ? -20 : 0);
    if (out.s < 0) out.s += 1440;
  };
  eat(new RegExp(` (?:الساعة|الساعه|س) (\\d{1,2})(?::(\\d{2}))?${frac}${part}(?= )`), time)
  || eat(new RegExp(` (\\d{1,2}):(\\d{2})()${part}(?= )`), time)
  || eat(new RegExp(` (\\d{1,2})()${frac} (?:ال|بال|ب)?(صبح|صباحا|ص|ضهر|ظهر|عصر|مغرب|مساء|ليل|م)(?= )`), time)
  || (out.date && eat(new RegExp(` (\\d{1,2})()${frac}()(?= $)`), time));

  out.n = t.replace(/ (?:و?فكرني|و?نبهني|و?ذكرني)(?= $)/, ' ').replace(/\s+/g, ' ').trim();
  const w = [['sport', /تمرين|جيم|مشي|جري|كورة|ماتش|سباحة/], ['family', /ماما|بابا|العيلة|عيلة|عيد ميلاد|أخويا|اختي|أختي|جدتي|فرح/], ['work', /اجتماع|شغل|عميل|مشروع|تسليم|مكالمة|ميتنج|تقرير/]].find(x => x[1].test(out.n));
  out.k = w ? w[0] : 'self';
  return out;
}
