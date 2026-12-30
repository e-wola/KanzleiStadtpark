(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, burger = $('.burger'), nav = $('#nav'), kf = $('#kf'), G = window.gsap, ST = window.ScrollTrigger, motion = G && ST && !reduce;
  if (motion) G.registerPlugin(ST);
  function menu(o) { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Menü schließen' : 'Menü öffnen'); }
  burger.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="#"]'); if (!a) { if (!e.target.closest('.hd')) menu(false); return; } menu(false);
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.pathname !== location.pathname) return;
    var t = document.getElementById(a.hash.slice(1)); if (!t) return; e.preventDefault(); history.pushState(null, '', a.hash);
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    if (tool && a.dataset.fall) { tool.elements.rolle.value = a.dataset.for; calc({ target: { name: 'rolle' } }); tool.elements.fall.value = a.dataset.fall; calc(); }
    if (kf && a.dataset.role) kf.elements.rolle.value = a.dataset.role; if (kf && a.dataset.topic) kf.elements.thema.value = a.dataset.topic; if (a.dataset.carry !== undefined) carry();
  });

  // ---- Fristenrechner (rules in fristen.js)
  var tool = $('.tool'), F = window.Fristen, last = null;
  var long = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), short = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }), wd = new Intl.DateTimeFormat('de-DE', { weekday: 'long', timeZone: 'UTC' });
  var TOPIC = { kuendigung: 'Kündigung und Eigenbedarf', erhoehung: 'Mieterhöhung', abrechnung: 'Betriebskosten und Kaution', modernisierung: 'Mieterhöhung', mkuendigung: 'Kündigung und Räumung', vkuendigung: 'Kündigung und Räumung', verhoehung: 'Mieterhöhung', schuldig: 'Noch unklar', rueckgabe: 'Noch unklar', beschluss: 'Beschlüsse anfechten', einladung: 'Gemeinschaft und Verwaltung' };
  function read(v) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v || ''); if (!m || +m[1] < 2010 || +m[1] > 2040) return null; return F.u(+m[1], m[2] - 1, +m[3]); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function today() { var n = new Date(); return F.u(n.getFullYear(), n.getMonth(), n.getDate()); }
  function calc(ev) {
    var el = tool.elements, role = el.rolle.value, list = CASES[role], swap = ev && ev.target.name === 'rolle';
    if (swap) el.fall.innerHTML = list.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('');
    var c = list.filter(function (x) { return x[0] === el.fall.value; })[0], id = c[0]; $('#d-l').textContent = c[2];
    $('#x-dauer').hidden = !/^v?kuendigung$/.test(id); $('#x-ende').hidden = id !== 'abrechnung';
    var d = read(el.datum.value), end = read(el.ende.value), note = $('#o-n'), miss = !d || (id === 'abrechnung' && (!end || end >= d));
    tool.classList.toggle('empty', miss);
    if (miss) { last = null; $('#o-l').textContent = c[1]; $('#o-d').textContent = d ? 'Datum prüfen' : 'Datum wählen'; $('#o-r').textContent = ''; $('#o-t').textContent = d ? 'Der Abrechnungszeitraum muss vor dem Tag enden, an dem die Abrechnung ankam.' : 'Tragen Sie oben ein vollständiges Datum ein.'; $('#bar').innerHTML = ''; note.hidden = true; $('#ics').hidden = true; return; }
    var r = F.cases[id](d, { dauer: el.dauer.value, ende: end }), left = Math.round((r.main - today()) / 864e5), txt = long.format(r.main);
    var changed = $('#o-d').textContent !== txt; $('#o-l').textContent = r.label; $('#o-d').textContent = txt; $('#ics').hidden = left < 0;
    var rest = $('#o-r'); rest.textContent = wd.format(r.main) + ', ' + (left > 1 ? 'noch ' + left + ' Tage' : left === 1 ? 'morgen' : left === 0 ? 'heute' : 'schon vorbei'); rest.classList.toggle('soon', left < 15);
    $('#bar').innerHTML = r.ev.map(function (x) { return '<li' + (+x[0] === +r.main ? ' class="m"' : '') + '><i></i><b>' + short.format(x[0]) + '</b>' + x[1] + '</li>'; }).join('');
    $('#o-t').textContent = r.text + ' (' + r.law + ')';
    var n = left < 0 ? (/ietende/.test(r.label) ? '' : 'Dieser Tag liegt schon zurück. Rufen Sie uns trotzdem an, manchmal gibt es noch einen Weg.') : r.edge ? 'Hier kommt es auf den Samstag an. Es kann sein, dass das Mietverhältnis einen Monat früher endet. Das prüfen wir.' : left < 15 ? 'Die Zeit ist knapp. Rufen Sie uns bitte an, statt zu schreiben.' : F.off(r.main) && !/ietende/.test(r.label) ? 'Der Tag fällt auf ein Wochenende oder einen Feiertag. Planen Sie mit dem letzten Werktag davor.' : '';
    note.textContent = n; note.hidden = !n; $('#live').textContent = r.label + ' ' + txt;
    last = { id: id, role: role, title: r.label, date: r.main, msg: c[1] + '\n' + c[2].replace('?', '') + ': ' + long.format(d) + '\n' + r.label + ': ' + txt };
    if (motion && changed) { G.fromTo('#o-d', { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .55, ease: 'power3.out', overwrite: true }); G.fromTo('.bar i', { '--p': 0 }, { '--p': 1, duration: .5, stagger: .22, ease: 'power2.inOut', overwrite: true }); } // "date-roll", "time-fill"
  }
  function carry() { if (!kf || !last) return; var e = kf.elements, t = e.nachricht; e.rolle.value = last.role; e.thema.value = TOPIC[last.id]; if (!t.value.trim() || t.dataset.auto === t.value) { t.value = last.msg; t.dataset.auto = last.msg; } }
  if (tool && F) {
    var CASES = JSON.parse($('#cases').textContent), now = today(); tool.elements.datum.value = iso(now); tool.elements.ende.value = (now.getUTCFullYear() - 1) + '-12-31';
    tool.addEventListener('input', calc); tool.addEventListener('submit', function (e) { e.preventDefault(); }); calc();
    $('#ics').addEventListener('click', function () { if (!last) return; var s = iso(last.date).replace(/-/g, ''), e = iso(F.add(last.date, 1)).replace(/-/g, ''), stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
      var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kanzlei am Stadtpark//Fristen//DE', 'BEGIN:VEVENT', 'UID:' + s + '-' + last.id + '@kanzlei-am-stadtpark', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + s, 'DTEND;VALUE=DATE:' + e, 'SUMMARY:' + last.title, 'BEGIN:VALARM', 'TRIGGER:-P7D', 'ACTION:DISPLAY', 'DESCRIPTION:' + last.title, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'frist-' + iso(last.date) + '.ics'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); });
  }

  // ---- hero: pick a window, its light goes on and the days left are counted from today
  var hero = $('.hero'), wins = $$('.scene button'), cur = -1, wait = 0, step = 0, goTo = null;
  var SAY = { kuendigung: ['Widerspruch wegen Härte bis ', ', wenn die Kündigung heute kam und Sie weniger als fünf Jahre dort wohnen.'], erhoehung: ['Prüfen und antworten bis ', ', wenn das Schreiben heute kam.'], abrechnung: ['Einwendungen bis ', ', wenn die Abrechnung heute kam.'], rueckgabe: ['Für Vermieter: Ansprüche wegen Schäden verjähren am ', ', wenn Sie die Wohnung heute zurückbekommen haben.'], beschluss: ['Klage bei Gericht bis ', ', wenn die Versammlung heute abgestimmt hat.'] };
  function pick(n, quiet) {
    if (n === cur) return; cur = n; var b = wins[n], id = b.dataset.w, a = $('#w-a'), big = 'Heute melden', txt = 'Sagen Sie dem Vermieter sofort Bescheid. Wer wartet, kann die Minderung verlieren und für Folgeschäden haften.', day = today();
    wins.forEach(function (x, i) { x.classList.toggle('on', i === n); x.setAttribute('aria-pressed', i === n); });
    if (SAY[id]) { var r = F.cases[id](day, { dauer: 0 }); big = 'Noch ' + Math.round((r.main - day) / 864e5) + ' Tage'; txt = SAY[id][0] + long.format(r.main) + SAY[id][1]; }
    $('#w-d').textContent = big; $('#w-t').textContent = txt; if (!quiet) $('#w-l').textContent = b.textContent + ': ' + big + '. ' + txt;
    a.firstChild.data = SAY[id] ? 'Frist genau berechnen' : 'Mangel besprechen'; a.setAttribute('href', SAY[id] ? '#fristen' : '#kontakt');
    ['fall', 'for', 'role', 'topic'].forEach(function (k) { delete a.dataset[k]; });
    if (SAY[id]) { a.dataset.fall = id; a.dataset.for = b.dataset.r; } else { a.dataset.role = b.dataset.r; a.dataset.topic = b.dataset.t; }
    if (motion) G.fromTo('#w-d', { yPercent: 80, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, ease: 'power3.out', overwrite: true }); // "days-roll"
  }
  if (hero && F) {
    pick(0, true); if (motion) G.killTweensOf('#w-d'), G.set('#w-d', { clearProps: 'all' });
    // hover shows a window for a moment, leaving returns to the window the scroll has reached; a click goes there
    wins.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(i); if (goTo) goTo(i); });
      b.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || b.classList.contains('peek') || wait) return; wait = setTimeout(function () { wait = 0; hero.classList.add('still'); b.classList.add('peek'); pick(i); }, 90); });
      b.addEventListener('pointerleave', function () { clearTimeout(wait); wait = 0; if (!b.classList.contains('peek')) return; b.classList.remove('peek'); if (goTo) pick(step, true); });
    });
  }
  if (hero) { var hd = $('.hd'), top = function () { hd.classList.toggle('clear', scrollY < 12); }; addEventListener('scroll', top, { passive: true }); top(); }

  // ---- "side-open": three sides, held on desktop and opened one after another by scroll; all open on phones
  var sides = $('.sides'), items = $$('.acc>li'), at = 0, held = function () { return getComputedStyle($('.hold')).position === 'sticky'; }, flat = matchMedia('(max-width:1000px)');
  // panels share one height; headings move by transform, so the page never re-flows while scrolling
  function fit() { if (!sides) return; sides.classList.toggle('fx', held()); if (held()) sides.style.setProperty('--ph', Math.max.apply(null, $$('.pan-i', sides).map(function (x) { return x.scrollHeight; })) + 'px'); }
  fit(); addEventListener('resize', fit); addEventListener('load', fit); if (document.fonts) document.fonts.ready.then(fit);
  function side(n) { if (n === at) return; at = n; items.forEach(function (x, i) { x.classList.toggle('on', i === n); $('button', x).setAttribute('aria-expanded', flat.matches || i === n); }); }
  if (sides) {
    var room = function () { return sides.offsetHeight - innerHeight + 76; }, onS = function () { if (!held()) return; var r = sides.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) side(Math.max(0, Math.min(2, Math.floor((76 - r.top) / room() * 3)))); };
    addEventListener('scroll', onS, { passive: true }); onS();
    var fl = function () { items.forEach(function (x, i) { $('button', x).setAttribute('aria-expanded', flat.matches || i === at); $('button', x).tabIndex = flat.matches ? -1 : 0; }); }; fl(); flat.addEventListener('change', fl);
    items.forEach(function (x, i) { $('button', x).addEventListener('click', function () { if (held()) scrollTo({ top: sides.getBoundingClientRect().top + scrollY - 76 + room() * (i + .5) / 3, behavior: 'smooth' }); else side(i); }); });
  }

  // ---- enquiry form
  if (kf) kf.addEventListener('submit', function (e) {
    e.preventDefault(); var el = kf.elements, miss = [], first = null, err = $('.err', kf);
    function need(ok, n, x) { x.setAttribute('aria-invalid', !ok); if (ok) x.removeAttribute('aria-describedby'); else { x.setAttribute('aria-describedby', 'kf-err'); miss.push(n); first = first || x; } }
    need(el.name.value.trim(), 'Name', el.name); need(el.telefon.value.replace(/\D/g, '').length > 5, 'Telefonnummer', el.telefon); need(el.consent.checked, 'Einwilligung', el.consent);
    err.hidden = !miss.length; err.textContent = miss.length ? 'Bitte ergänzen Sie: ' + miss.join(', ') + '.' : ''; if (first) first.focus(); else if (!el.website.value) location.href = kf.getAttribute('action');
  });

  // ---- /kontakt/: "Eilt es?" shows the phone panel or the form; topic and side can come from the address
  var eilt = $$('[name=eilt]');
  if (eilt.length) { var show = function () { var y = $('[name=eilt]:checked').value === 'ja'; $('#now').hidden = !y; kf.hidden = y; if (motion && this) G.from(y ? '#now' : kf, { y: 24, opacity: 0, duration: .45, ease: 'power3.out' }); }; eilt.forEach(function (x) { x.addEventListener('change', show); }); show(); // "answer-swap"
    var q = new URLSearchParams(location.search), th = q.get('thema'), ro = q.get('rolle'); $$('option', kf.elements.thema).some(function (o) { if (o.value === th) { o.selected = true; return true; } }); $$('[name=rolle]', kf).forEach(function (r) { if (r.value === ro) r.checked = true; }); }
  // ---- /leistungen/: ring a bell, the service answers
  $$('.panel a').forEach(function (a) { a.addEventListener('click', function () { $$('.srv>li.here').forEach(function (x) { x.classList.remove('here'); }); var t = document.getElementById(a.hash.slice(1)); if (t) t.classList.add('here'); if (motion) G.fromTo($('.ic', a), { rotate: 0 }, { keyframes: { rotate: [0, 22, -18, 12, -7, 0] }, duration: .6, ease: 'none', transformOrigin: '50% 10%' }); }); }); // "bell-ring"

  if (!motion) { $$('.wl li,.steps li,.ways li').forEach(function (x) { x.classList.add('on'); }); return; }
  if (!hero && $('h1 .ln')) G.from('h1 .ln>span', { yPercent: 105, duration: .9, stagger: .09, ease: 'power4.out' });
  if ($('.sub .view')) G.fromTo('.view img', { yPercent: 0 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.sub', start: 'top top', end: 'bottom top', scrub: true } }); // "window-view"
  if ($('.park')) G.fromTo('.park', { '--in': 1 }, { '--in': 0, ease: 'none', scrollTrigger: { trigger: '.park', start: 'top 88%', end: 'top 12%', scrub: .5 } }); // "park-open"
  $$('.ways li').forEach(function (x) { ST.create({ trigger: x, start: 'top 72%', onToggle: function (s) { if (s.isActive || s.progress === 0) x.classList.toggle('on', s.isActive || s.progress > 0); }, end: 'max' }); }); // "word-wake"
  if (hero) {
    var sc = $('.scene'), f = wins[0].parentNode; G.set(sc, { transformOrigin: (f.offsetLeft + f.offsetWidth / 2) + 'px ' + (f.offsetTop + f.offsetHeight / 2) + 'px' });
    G.timeline().from(sc, { scale: innerWidth > 1000 ? 1.5 : 1.25, duration: 1.7, ease: 'power3.inOut' }) // "window-pullback"
      .from('h1 .ln>span', { yPercent: 105, duration: .9, stagger: .09, ease: 'power4.out' }, .75) // "claim-rise"
      .from('.who,.why,.hero .cta,.scene button span', { opacity: 0, duration: .5 }, 1.15).from('#w-d', { yPercent: 105, duration: .8, ease: 'power4.out' }, 1.05);
    // "window-by-window": the house stays in place, each window fades in with the scroll, the text follows
    var track = $('.track'), FADE = .75, STAY = .45, at0 = function (n) { return n ? .3 + (n - 1) * (FADE + STAY) + FADE : 0; };
    hero.classList.add('run'); track.classList.add('run');
    var setPin = function () { hero.style.top = Math.min(0, innerWidth > 1000 ? innerHeight - hero.offsetHeight : Math.max(innerHeight - hero.offsetHeight, 78 - $('.house').offsetTop)) + 'px'; }; setPin(); ST.addEventListener('refreshInit', setPin);
    var tl = G.timeline({ defaults: { ease: 'sine.inOut', duration: FADE }, onUpdate: function () { var t = tl.time(), n = 0; for (var k = 1; k < 6; k++) if (t >= at0(k) - FADE * .55) n = k; if (n !== step) { step = n; pick(n, true); } },
      scrollTrigger: { trigger: track, start: function () { return 'top ' + (parseFloat(hero.style.top) || 0); }, end: function () { return '+=' + (track.offsetHeight - hero.offsetHeight); }, scrub: .7, invalidateOnRefresh: true } });
    wins.forEach(function (b, i) { if (i) tl.fromTo($('img', b), { opacity: 0 }, { opacity: 1 }, at0(i) - FADE); }); tl.to({}, { duration: STAY }, at0(5));
    goTo = function (i) { var x = tl.scrollTrigger; scrollTo({ top: x.start + (x.end - x.start) * Math.min(1, (at0(i) + (i ? .1 : 0)) / tl.duration()), behavior: 'smooth' }); };
    addEventListener('scroll', function () { hero.classList.remove('still'); if (!$('.scene .peek')) return; wins.forEach(function (b) { b.classList.remove('peek'); }); pick(step, true); }, { passive: true });
  }
  $$('.lf li').forEach(function (r) { G.fromTo(r, { '--l': 0 }, { '--l': 1, duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: r, start: 'top 84%' } }); G.from($('h3', r), { y: 22, opacity: 0, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: r, start: 'top 84%' } }); }); // "row-wake"
  function line(sel, n, from, to) { var l = $(sel); if (!l) return; var li = $$('li', l); G.fromTo(l, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: l, start: from, end: to, scrub: .4, onUpdate: function (s) { li.forEach(function (x, i) { x.classList.toggle('on', s.progress >= i / n - .001); }); } } }); }
  line('.wl', 3, 'top 78%', 'top 28%'); line('.steps', 3.4, 'top 72%', 'bottom 60%'); // "resolution-line", "route-draw"
  $$('details').forEach(function (x) { x.addEventListener('toggle', function () { ST.refresh(); }); });
})();
