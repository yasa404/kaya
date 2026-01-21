(function(){
  // Offline-friendly: menu data embedded by loading local JSON via script fetch fallback
  // Prefer direct embedded fetch; if browser blocks file://, show message.
  const app = document.getElementById('app');
  const chips = document.getElementById('chips');
  const search = document.getElementById('search');
  const btnKu = document.getElementById('btnKu');
  const btnEn = document.getElementById('btnEn');

  let lang = 'ku';
  let q = '';

  function setLang(next){
    lang = next;
    document.documentElement.lang = lang;
    document.documentElement.dir = (lang === 'ku') ? 'rtl' : 'ltr';
    btnKu.setAttribute('aria-pressed', String(lang === 'ku'));
    btnEn.setAttribute('aria-pressed', String(lang === 'en'));
    search.placeholder = (lang === 'ku') ? 'گەڕان...' : 'Search...';
    render();
  }

  function fmtPrice(n, currencyKu, currencyEn){
    if (typeof n !== 'number') return '';
    const s = n.toLocaleString('en-US');
    return (lang === 'ku') ? `${s} ${currencyKu}` : `${s} ${currencyEn}`;
  }

  function sectionTitle(sec){ return sec.name[lang] || sec.name.ku; }
  function itemTitle(it){ return it.name[lang] || it.name.ku; }
  function itemSub(it){ return (lang === 'en') ? (it.name.ku || '') : (it.name.en || ''); }

  function itemMatches(it){
    const t = ((it.name.ku||'') + ' ' + (it.name.en||'')).toLowerCase();
    return t.includes(q);
  }

  let DATA = null;

  function buildChips(){
    chips.innerHTML = '';
    DATA.sections.forEach(sec => {
      const b = document.createElement('button');
      b.className = 'chip';
      b.textContent = sectionTitle(sec);
      b.onclick = () => document.getElementById(sec.id)?.scrollIntoView({behavior:'smooth', block:'start'});
      chips.appendChild(b);
    });
  }

  function render(){
    if(!DATA) return;
    buildChips();
    app.innerHTML = '';

    DATA.sections.forEach(sec => {
      const section = document.createElement('section');
      section.className = 'section';
      section.id = sec.id;

      const head = document.createElement('div');
      head.className = 'sectionHead';

      const img = document.createElement('img');
      img.className = 'secImg';
      img.src = sec.image;
      img.alt = sectionTitle(sec);

      const title = document.createElement('div');
      title.className = 'secTitle';

      const h2 = document.createElement('h2');
      h2.textContent = sectionTitle(sec);

      title.appendChild(h2);

      const noteText = (sec.subnote && (sec.subnote[lang] || sec.subnote.ku)) || '';
      if(noteText){
        const note = document.createElement('div');
        note.className = 'note';
        note.textContent = noteText;
        title.appendChild(note);
      }

      head.appendChild(img);
      head.appendChild(title);

      const items = document.createElement('div');
      items.className = 'items';

      sec.items
        .filter(it => !q || itemMatches(it))
        .forEach(it => {
          const row = document.createElement('div');
          row.className = 'item';

          const left = document.createElement('div');
          left.className = 'left';

          const im = document.createElement('img');
          im.className = 'itemImg';
          im.src = it.image || sec.image;
          im.alt = itemTitle(it);

          const nameWrap = document.createElement('div');
          nameWrap.className = 'nameWrap';

          const nm = document.createElement('div');
          nm.className = 'name';
          nm.textContent = itemTitle(it);

          const sub = document.createElement('div');
          sub.className = 'sub';
          const st = itemSub(it);
          sub.textContent = st;

          nameWrap.appendChild(nm);
          if(st) nameWrap.appendChild(sub);

          left.appendChild(im);
          left.appendChild(nameWrap);

          const right = document.createElement('div');
          right.className = 'price';

          if (it.prices){
            const m = document.createElement('div');
            m.textContent = fmtPrice(it.prices.medium, DATA.meta.currency_ku, DATA.meta.currency_en);
            const ms = document.createElement('div');
            ms.className = 'small';
            ms.textContent = (lang === 'ku') ? 'مامناوەند' : 'Medium';
            m.appendChild(ms);

            const l = document.createElement('div');
            l.style.marginTop = '8px';
            l.textContent = fmtPrice(it.prices.large, DATA.meta.currency_ku, DATA.meta.currency_en);
            const ls = document.createElement('div');
            ls.className = 'small';
            ls.textContent = (lang === 'ku') ? 'گەورە' : 'Large';
            l.appendChild(ls);

            right.appendChild(m);
            right.appendChild(l);
          } else {
            right.textContent = fmtPrice(it.price, DATA.meta.currency_ku, DATA.meta.currency_en);
          }

          row.appendChild(left);
          row.appendChild(right);
          items.appendChild(row);
        });

      section.appendChild(head);
      section.appendChild(items);
      app.appendChild(section);
    });
  }

  btnKu.onclick = () => setLang('ku');
  btnEn.onclick = () => setLang('en');
  search.addEventListener('input', (e) => { q = (e.target.value || '').trim().toLowerCase(); render(); });

  // Load data.json (works on server). If blocked on file://, show tip.
  fetch('./data.json')
    .then(r => r.json())
    .then(j => { DATA = j; setLang('ku'); })
    .catch(() => {
      app.innerHTML = `
        <div style="max-width:720px;margin:40px auto;background:white;border:1px solid #dbeaf3;border-radius:18px;padding:16px;box-shadow:0 14px 35px rgba(2,20,40,.10)">
          <div style="font-weight:900;font-size:18px;margin-bottom:8px">Menu didn’t load</div>
          <div style="color:#516173;font-weight:700;line-height:1.6">
            If you opened this by double‑click (file://), some browsers block loading <b>data.json</b>.
            <br/>Run it with a local server (VS Code Live Server) or upload to hosting (Netlify).
          </div>
        </div>`;
    });
})();