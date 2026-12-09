(function () {
  'use strict';

  // Where messages are delivered
  var INBOX = 'roychoudhuryjaya7@gmail.com';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Books: filters, quick look, mood picker ───────────
  var all = window.BOOKS || [];
  var shelf = document.getElementById('shelf');
  var chips = document.getElementById('chips');
  var look = document.getElementById('look');
  var lastFocus = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function openLook(b) {
    lastFocus = document.activeElement;
    document.getElementById('lookTitle').textContent = b.title;
    document.getElementById('lookTop').style.background = 'var(--' + (b.tone || 'butter') + ')';
    document.getElementById('lookMeta').textContent = [b.kind, b.year, b.detail].filter(Boolean).join(' · ');
    document.getElementById('lookBlurb').textContent = b.blurb || 'A description of this book is coming soon. The Amazon page has the full details.';
    var buy = document.getElementById('lookBuy');
    buy.href = b.link;
    buy.setAttribute('aria-label', 'Get ' + b.title + ' on Amazon (opens in a new tab)');
    if (look.showModal) look.showModal(); else look.setAttribute('open', '');
  }
  document.getElementById('lookClose').addEventListener('click', function () { look.close(); });
  look.addEventListener('click', function (e) { if (e.target === look) look.close(); });
  look.addEventListener('close', function () { if (lastFocus) lastFocus.focus(); });

  function card(b) {
    var li = el('li', 'book');
    var cover = el('button', 'book__cover book__cover--' + (b.tone || 'butter'));
    cover.type = 'button';
    cover.tabIndex = -1;
    cover.setAttribute('aria-hidden', 'true');
    if (b.cover) {
      var img = el('img');
      img.src = b.cover; img.alt = ''; img.loading = 'lazy';
      cover.appendChild(img);
    } else {
      cover.appendChild(el('span', 'book__title', b.title));
    }
    cover.appendChild(el('span', 'book__kind', b.kind || 'Book'));
    cover.addEventListener('click', function () { openLook(b); });

    var body = el('div', 'book__body');
    if (b.cover) body.appendChild(el('h3', 'book__title', b.title));
    body.appendChild(el('p', 'book__meta', [b.year, b.detail].filter(Boolean).join(' · ')));
    body.appendChild(el('p', 'book__blurb', b.blurb || ''));

    var actions = el('div', 'book__actions');
    var q = el('button', 'btn', 'Quick look');
    q.type = 'button';
    q.setAttribute('aria-label', 'Quick look at ' + b.title);
    q.addEventListener('click', function () { openLook(b); });
    var a = el('a', 'btn btn--ink', 'Get it on Amazon');
    a.href = b.link; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', 'Get ' + b.title + ' on Amazon (opens in a new tab)');
    actions.appendChild(q); actions.appendChild(a);
    body.appendChild(actions);

    li.appendChild(cover); li.appendChild(body);
    return li;
  }

  function render(group) {
    shelf.textContent = '';
    var list = all.filter(function (b) { return group === 'All' || b.group === group; });
    if (!list.length) shelf.appendChild(el('li', 'shelf__empty', 'No books in this group yet.'));
    list.forEach(function (b) { shelf.appendChild(card(b)); });
  }

  var groups = ['All'];
  all.forEach(function (b) { if (b.group && groups.indexOf(b.group) < 0) groups.push(b.group); });
  groups.forEach(function (g, i) {
    var c = el('button', 'chip', g);
    c.type = 'button';
    c.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    c.addEventListener('click', function () {
      chips.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      c.setAttribute('aria-pressed', 'true');
      render(g);
    });
    chips.appendChild(c);
  });
  render('All');

  var moods = document.getElementById('moods');
  (window.MOODS || []).forEach(function (md) {
    var book = all.filter(function (b) { return b.title === md.book; })[0];
    if (!book) return;
    var c = el('button', 'chip', md.label);
    c.type = 'button';
    c.addEventListener('click', function () { openLook(book); });
    moods.appendChild(c);
  });

  // ── Day / dusk mode ────────────────────────────────────
  var root = document.documentElement;
  var modeBtn = document.getElementById('mode');
  function syncMode() {
    var dusk = root.dataset.theme === 'dusk';
    modeBtn.textContent = dusk ? 'Day mode' : 'Dusk mode';
    modeBtn.setAttribute('aria-pressed', dusk ? 'true' : 'false');
  }
  modeBtn.addEventListener('click', function () {
    var next = root.dataset.theme === 'dusk' ? 'day' : 'dusk';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncMode();
  });
  syncMode();

  // ── Scroll progress and current-section highlight ──────
  var bar = document.getElementById('progress');
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    var links = {};
    document.querySelectorAll('.nav nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || !links[en.target.id]) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
        links[en.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  // ── Hero drifts gently with the pointer ────────────────
  var hero = document.querySelector('.hero');
  if (hero && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5) * 2);
      hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5) * 2);
    });
  }

  // ── Live Instagram posts (if any are listed in books.js)
  var posts = window.INSTAGRAM_POSTS || [];
  var wall = document.getElementById('instaPosts');
  if (posts.length && wall) {
    posts.forEach(function (url) {
      if (!/^https:\/\/www\.instagram\.com\/(p|reel)\//.test(url)) return;
      var bq = el('blockquote', 'instagram-media');
      bq.setAttribute('data-instgrm-permalink', url);
      bq.setAttribute('data-instgrm-version', '14');
      wall.appendChild(bq);
    });
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.instagram.com/embed.js';
    document.body.appendChild(s);
  }

  // ── Dreamy floating lights (hero) ──────────────────────
  var motes = document.getElementById('motes');
  if (motes) {
    var count = window.innerWidth < 700 ? 14 : 26;
    for (var i = 0; i < count; i++) {
      var m = document.createElement('span');
      var size = 3 + Math.random() * 7;
      m.className = 'mote';
      m.style.width = m.style.height = size + 'px';
      m.style.left = Math.random() * 100 + '%';
      m.style.setProperty('--sway', (Math.random() * 70 - 35) + 'px');
      m.style.animationDuration = 14 + Math.random() * 16 + 's';
      m.style.animationDelay = (-Math.random() * 30) + 's';
      if (reduceMotion) { m.style.bottom = Math.random() * 90 + '%'; }
      motes.appendChild(m);
    }
  }

  // ── Optional Higgsfield video: fades in once it loads ──
  var vid = document.getElementById('dreamVideo');
  if (vid) {
    vid.addEventListener('canplay', function () { vid.classList.add('on'); });
    vid.addEventListener('error', function () { vid.remove(); }, true);
  }

  // ── Footer year ────────────────────────────────────────
  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  // ── Contact form → email ───────────────────────────────
  var form = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');
  var btn = document.getElementById('sendBtn');

  function say(text, kind) {
    status.textContent = text;
    status.className = 'form__status' + (kind ? ' ' + kind : '');
  }

  function mailtoFallback(data) {
    var body = 'Topic: ' + data.topic + '\nName: ' + data.name + '\nEmail: ' + data.email + '\n\n' + data.message;
    return 'mailto:' + INBOX + '?subject=' + encodeURIComponent('Message from the website') + '&body=' + encodeURIComponent(body);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    if (fd.get('_honey')) return; // a bot filled the hidden field

    var data = {
      name: String(fd.get('name') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      message: String(fd.get('message') || '').trim(),
      topic: String(fd.get('topic') || '').trim()
    };

    var bad = [];
    form.querySelectorAll('input, textarea').forEach(function (el) { el.removeAttribute('aria-invalid'); });
    if (!data.name) bad.push('name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) bad.push('email');
    if (data.message.length < 5) bad.push('message');
    if (bad.length) {
      bad.forEach(function (n) { form.elements[n].setAttribute('aria-invalid', 'true'); });
      form.elements[bad[0]].focus();
      say('Please fill in your ' + bad.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.', 'err');
      return;
    }

    btn.disabled = true;
    say('Sending...', '');

    fetch('https://formsubmit.co/ajax/' + INBOX, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        message: data.message,
        topic: data.topic,
        _subject: 'New message (' + data.topic + ') from ' + data.name,
        _template: 'table',
        _captcha: 'false'
      })
    })
      .then(function (res) { return res.json().then(function (j) { return { ok: res.ok, json: j }; }); })
      .then(function (r) {
        var failed = !r.ok || r.json.success === false || r.json.success === 'false';
        if (failed) throw new Error('send failed');
        form.reset();
        say('Thank you. Your message is on its way to Jaya.', 'ok');
      })
      .catch(function () {
        status.className = 'form__status err';
        status.textContent = 'The message could not be sent. ';
        var a = document.createElement('a');
        a.href = mailtoFallback(data);
        a.textContent = 'Send it from your email app instead.';
        status.appendChild(a);
      })
      .then(function () { btn.disabled = false; });
  });
})();
