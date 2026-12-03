/** Lesson data stays independent of interface language. Speech and cancellation use SpeechSystem. */
(function () {
  const D = window.HARFI_CORNERS;
  const root = document.querySelector('[data-lesson-lang]');
  const fixed = root ? root.dataset.lessonLang : null;
  let corner = 'feelings', lang = fixed || (window.HARFI_UI_LANG === 'en' ? 'en' : 'ar'), mode = 'learn', target = null, answered = false;
  const $ = s => document.querySelector(s);
  const stop = () => { if (typeof SpeechSystem !== 'undefined') SpeechSystem.stop(); };
  const say = (t, el) => { if (typeof SpeechSystem !== 'undefined') SpeechSystem.speak(t, .85, lang === 'ar' ? 'ar-SA' : 'en-US', el); };
  const word = it => lang === 'ar' ? it.ar : it.en;
  const face = it => it.c ? `<span aria-hidden="true" class="cn-dot cn-${it.en.toLowerCase()}">${it.e}</span>` : `<span aria-hidden="true" class="cn-emo">${it.e}</span>`;
  const shuffle = list => {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  };
  function tabs() {
    $('#cn-tabs').hidden = !!fixed;
    document.querySelectorAll('.cn-lang').forEach(el => { el.hidden = !!fixed; });
    $('#cn-tabs').innerHTML = Object.keys(D).map(k => `<button class="tab ${k === corner ? 'active' : ''}" role="tab" aria-selected="${k === corner}" data-k="${k}">${D[k].ico} <span>${lang === 'en' ? D[k].en : D[k].ar}</span></button>`).join('');
    $('#cn-tabs').querySelectorAll('button').forEach(b => b.onclick = () => { corner = b.dataset.k; if (corner !== 'colors' && mode === 'mix') mode = 'learn'; render(); });
    document.querySelectorAll('[data-mode]').forEach(b => {
      b.hidden = b.dataset.mode === 'mix' && corner !== 'colors';
      b.classList.toggle('active', b.dataset.mode === mode);
      b.setAttribute('aria-selected', String(b.dataset.mode === mode));
    });
    ['learn', 'quiz', 'mix'].forEach(k => { $(`#cn-${k}-panel`).hidden = k !== mode; });
    document.querySelectorAll('[data-lang]').forEach(b => {
      b.classList.toggle('active', b.dataset.lang === lang); b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
  }
  function learn() {
    const items = D[corner].items;
    $('#cn-learn').innerHTML = items.map((it, i) => `<button class="cn-card card" data-i="${i}" data-no-i18n lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">${face(it)}<b>${word(it)}</b><small dir="${lang === 'ar' ? 'ltr' : 'rtl'}">${lang === 'ar' ? it.en : it.ar}</small></button>`).join('');
    $('#cn-learn').querySelectorAll('.cn-card').forEach(b => b.onclick = () => {
      const it = items[b.dataset.i], tip = lang === 'ar' ? it.tipAr : it.tipEn;
      say(tip ? word(it) + '. ' + tip : word(it), b);
    });
  }
  function quiz() {
    answered = false; $('#cn-feedback').textContent = ''; $('#cn-next').disabled = true;
    const pick = shuffle(D[corner].items).slice(0, 4);
    target = pick[Math.floor(Math.random() * pick.length)];
    const q = (lang === 'ar' ? 'أين ' : 'Where is ') + word(target) + (lang === 'ar' ? '؟' : '?');
    $('#cn-q').innerHTML = `<span data-no-i18n lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">${q}</span><button class="cn-command" aria-label="استمع" title="استمع">🔊</button>`;
    $('#cn-q button').onclick = () => say(q, $('#cn-q button'));
    $('#cn-opts').innerHTML = pick.map(it => `<button class="cn-card card" data-w="${it.en}" aria-label="${word(it)}" data-no-i18n>${face(it)}</button>`).join('');
    $('#cn-opts').querySelectorAll('button').forEach(b => b.onclick = () => {
      if (answered) return;
      const correct = b.dataset.w === target.en;
      b.classList.toggle('ok', correct); b.classList.toggle('no', !correct);
      const text = correct ? (lang === 'ar' ? 'أحسنت!' : 'Well done!') : (lang === 'ar' ? 'حاول مرة أخرى' : 'Try again');
      $('#cn-feedback').textContent = (correct ? '✓ ' : '↻ ') + text;
      say(text, b);
      if (correct) { answered = true; $('#cn-next').disabled = false; }
    });
  }
  function mix() {
    const m = D[corner].mix;
    if (!m) { $('#cn-mix').innerHTML = ''; return; }
    const byAr = n => D.colors.items.find(i => i.ar === n);
    $('#cn-mix').innerHTML = m.map((r, i) => {
      const parts = r.map(byAr);
      return `<div><button class="cn-mixrow card" data-i="${i}" data-no-i18n aria-label="${word(parts[0])} + ${word(parts[1])}" dir="ltr">${face(parts[0])} + ${face(parts[1])} = <span class="cn-dot cn-hide">?</span></button><div class="cn-mixresult" data-no-i18n role="status"></div></div>`;
    }).join('');
    $('#cn-mix').querySelectorAll('.cn-mixrow').forEach(b => b.onclick = () => {
      const r = m[b.dataset.i].map(byAr), s = b.querySelector('.cn-dot:last-child');
      s.textContent = r[2].e; s.className = `cn-dot cn-${r[2].en.toLowerCase()}`;
      const text = lang === 'ar' ? `${r[0].ar} و ${r[1].ar} يصنعان ${r[2].ar}` : `${r[0].en} and ${r[1].en} make ${r[2].en}`;
      b.nextElementSibling.textContent = text; say(text, b);
    });
  }
  function render() { stop(); tabs(); learn(); quiz(); mix(); }
  document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { lang = b.dataset.lang; render(); });
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { mode = b.dataset.mode; render(); });
  $('#cn-next').onclick = () => { stop(); quiz(); };
  window.HarfiCorners = { show(k) { if (!D[k]) return; corner = k; if (k !== 'colors' && mode === 'mix') mode = 'learn'; render(); } };
  render();
})();
