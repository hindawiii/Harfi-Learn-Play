/** منطق أركان الاكتشاف: تعلّم بالبطاقات + لعبة "أين؟" + خلط الألوان. يعتمد على SpeechSystem. */
(function () {
  const D = window.HARFI_CORNERS;
  let corner = 'feelings', lang = 'ar', target = null;
  const $ = s => document.querySelector(s);
  const say = (t, el) => window.SpeechSystem && SpeechSystem.speak(t, 0.85, lang === 'ar' ? 'ar-SA' : 'en-US', el);
  const word = it => lang === 'ar' ? it.ar : it.en;
  const face = it => it.c ? `<span class="cn-dot" style="background:${it.c}">${it.e}</span>` : `<span class="cn-emo">${it.e}</span>`;

  function tabs() {
    $('#cn-tabs').innerHTML = Object.keys(D).map(k => `<button class="tab ${k === corner ? 'active' : ''}" data-k="${k}">${D[k].ico} ${D[k].ar}</button>`).join('');
    $('#cn-tabs').querySelectorAll('button').forEach(b => b.onclick = () => { corner = b.dataset.k; render(); });
  }
  function learn() {
    const items = D[corner].items;
    $('#cn-learn').innerHTML = items.map((it, i) => `
      <button class="cn-card" data-i="${i}">${face(it)}
        <b class="lesson-content" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">${word(it)}</b>
        <small class="lesson-content">${lang === 'ar' ? it.en : it.ar}</small></button>`).join('');
    $('#cn-learn').querySelectorAll('.cn-card').forEach(b => b.onclick = () => {
      const it = items[b.dataset.i], tip = lang === 'ar' ? it.tipAr : it.tipEn;
      say(tip ? word(it) + '. ' + tip : word(it), b.querySelector('b'));
    });
  }
  function quiz() {
    const items = D[corner].items, pick = items.slice().sort(() => Math.random() - .5).slice(0, 4);
    target = pick[Math.floor(Math.random() * 4)];
    const q = (lang === 'ar' ? 'أين ' : 'Where is ') + word(target) + '؟'.replace('؟', lang === 'ar' ? '؟' : '?');
    $('#cn-q').innerHTML = `<span class="lesson-content">${q}</span> <button class="cn-say" aria-label="استمع">🔊</button>`;
    $('#cn-q .cn-say').onclick = () => say(q);
    $('#cn-opts').innerHTML = pick.map(it => `<button class="cn-card" data-w="${it.en}">${face(it)}</button>`).join('');
    $('#cn-opts').querySelectorAll('button').forEach(b => b.onclick = () => {
      if (b.dataset.w === target.en) { b.classList.add('ok'); say(lang === 'ar' ? 'أحسنت!' : 'Well done!'); window.Rewards && Rewards.add && Rewards.add(1); setTimeout(quiz, 1200); }
      else { b.classList.add('no'); say(lang === 'ar' ? 'حاول مرة أخرى' : 'Try again'); }
    });
  }
  function mix() {
    const box = $('#cn-mix'), m = D[corner].mix;
    if (!m) { box.innerHTML = ''; return; }
    const byAr = n => D.colors.items.find(i => i.ar === n);
    box.innerHTML = `<h3>🧪 <span>مختبر خلط الألوان</span></h3>` + m.map((r, i) => `
      <button class="cn-mixrow" data-i="${i}">${face(byAr(r[0]))} + ${face(byAr(r[1]))} = <span class="cn-dot cn-hide" style="background:${byAr(r[2]).c}">?</span></button>`).join('');
    box.querySelectorAll('.cn-mixrow').forEach(b => b.onclick = () => {
      const r = m[b.dataset.i].map(byAr), s = b.querySelector('.cn-hide');
      s.textContent = r[2].e; s.classList.remove('cn-hide');
      say(lang === 'ar' ? `${r[0].ar} و ${r[1].ar} يصنعان ${r[2].ar}` : `${r[0].en} and ${r[1].en} make ${r[2].en}`);
    });
  }
  function render() { window.SpeechSystem && SpeechSystem.cancel && SpeechSystem.cancel(); tabs(); learn(); quiz(); mix(); }
  document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => {
    lang = b.dataset.lang; document.querySelectorAll('[data-lang]').forEach(x => x.classList.toggle('active', x === b)); render();
  });
  render();
})();
