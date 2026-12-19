/* Snipdex 목업 공용 스크립트
   - 더블클릭(file://)으로 열려야 해서 ES 모듈 · fetch 없이 씀
   - 주소 ?dir=A|B|C 로 방향을 고르고, 없으면 A
   - &motion=reduce 를 붙이면 OS 설정과 같이 움직임을 끈다 (확인용)
   - 예시 데이터는 모두 지어낸 것 */
(function () {
  'use strict';

  var params = new URLSearchParams(location.search);
  var dir = (params.get('dir') || 'A').toUpperCase();
  if (['A', 'B', 'C'].indexOf(dir) < 0) dir = 'A';
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduce = params.get('motion') === 'reduce' || !!(mq && mq.matches);
  var root = document.documentElement;
  root.setAttribute('data-dir', dir);
  if (reduce) root.classList.add('reduce');

  // 방향별 스타일 · 장면 스크립트 (file:// 에서도 되는 동기 방식)
  document.write('<link rel="stylesheet" href="dir-' + dir.toLowerCase() + '.css">');
  document.write('<script src="dir-' + dir.toLowerCase() + '.js"><\/script>');

  /* ---------------- 예시 데이터 (지어낸 것) ---------------- */
  var CATS = ['JavaScript', 'SQL', 'Rust', 'CSS'];
  var LANG_OF = { JavaScript: 'javascript', SQL: 'sql', Rust: 'rust', CSS: 'css' };

  var SNIPPETS = [
    { id: 1, title: 'Array.prototype.reduce', cat: 'JavaScript', lang: 'javascript', added: '2026.12.02', note: 2,
      code: 'const prices = [1200, 3400, 560];\n\nconst total = prices.reduce((sum, p) => {\n  return sum + p;\n}, 0);\n\nconsole.log(total); // 5160',
      desc: '배열을 처음부터 끝까지 돌면서 값 하나로 접는다. 두 번째 인자 0이 sum의 시작값이다.' },
    { id: 2, title: 'Promise.allSettled', cat: 'JavaScript', lang: 'javascript', added: '2026.12.05', note: 0,
      code: 'const results = await Promise.allSettled([\n  fetch("/api/a"),\n  fetch("/api/b"),\n]);\n\nfor (const r of results) {\n  if (r.status === "fulfilled") use(r.value);\n  else log(r.reason);\n}',
      desc: '', sample: '하나가 실패해도 멈추지 않고 전부 끝날 때까지 기다린다. 결과마다 status로 성공 · 실패를 나눈다.' },
    { id: 3, title: 'SELECT … GROUP BY … HAVING', cat: 'SQL', lang: 'sql', added: '2026.12.07', note: 4,
      code: "SELECT category, COUNT(*) AS cnt\nFROM snippets\nWHERE lang = 'rust'\nGROUP BY category\nHAVING COUNT(*) >= 3\nORDER BY cnt DESC;",
      desc: 'WHERE는 묶기 전에 행을 거르고, HAVING은 GROUP BY로 묶은 다음 묶음을 거른다.' },
    { id: 4, title: 'LEFT JOIN … IS NULL', cat: 'SQL', lang: 'sql', added: '2026.12.09', note: 2,
      code: 'SELECT s.title\nFROM snippets AS s\nLEFT JOIN notes AS n\n  ON n.snippet_id = s.id\nWHERE n.id IS NULL;',
      desc: '', sample: '짝이 없는 행만 찾는 방법. LEFT JOIN으로 붙인 뒤 오른쪽이 비어 있는(NULL) 줄만 남긴다.' },
    { id: 5, title: 'Option::unwrap_or_else', cat: 'Rust', lang: 'rust', added: '2026.12.11', note: 3,
      code: 'let name = config\n    .get("name")\n    .cloned()\n    .unwrap_or_else(|| default_name());\n\n// Some이면 안의 값, None이면 클로저 결과',
      desc: 'None일 때만 클로저를 실행해서 기본값을 만든다. 기본값 만들기가 비쌀 때 unwrap_or보다 낫다.' },
    { id: 6, title: 'str.split_whitespace()', cat: 'Rust', lang: 'rust', added: '2026.12.13', note: 2,
      code: 'let line = "  fn   main ( )  ";\nlet words: Vec<&str> = line\n    .split_whitespace()\n    .collect();\n\nassert_eq!(words, ["fn", "main", "(", ")"]);',
      desc: '', sample: '공백이 몇 칸이든 한 번의 구분으로 보고 단어만 잘라 준다. 앞뒤 공백도 알아서 버린다.' },
    { id: 7, title: 'display: grid', cat: 'CSS', lang: 'css', added: '2026.12.15', note: 2,
      code: '.board {\n  display: grid;\n  grid-template-columns: 240px 1fr;\n  gap: 16px;\n}\n\n.board > aside { grid-row: 1 / 3; }',
      desc: '칸을 먼저 나누고 아이템을 그 칸에 놓는다. 1fr은 남은 공간을 전부 가져간다.' },
    { id: 8, title: 'clamp()', cat: 'CSS', lang: 'css', added: '2026.12.17', note: 1,
      code: 'h1 {\n  font-size: clamp(1.5rem, 2vw + 1rem, 3rem);\n}',
      desc: '최소 · 선호 · 최대를 한 번에 적는다. 창 너비를 따라 글자가 커지지만 3rem은 넘지 않는다.' }
  ];

  /* ---------------- 작은 도우미 ---------------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function byId(id) { for (var i = 0; i < SNIPPETS.length; i++) if (SNIPPETS[i].id === id) return SNIPPETS[i]; return null; }
  function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
  function link(page, extra) { return page + '?dir=' + dir + (extra || '') + (reduce && params.get('motion') === 'reduce' ? '&motion=reduce' : ''); }
  // 지어낸 의사 난수 (매번 같은 배치)
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  /* ---------------- 코드 손 색칠 ---------------- */
  var KW = {
    javascript: 'const let var function return await async for of in if else new class extends import export from true false null undefined this typeof',
    rust: 'let mut fn pub use mod impl struct enum match if else for in while loop return self Self as ref move true false Some None Ok Err',
    sql: 'select from where group by having order desc asc as left right inner outer join on is null not and or limit insert into values update set delete distinct',
    css: ''
  };
  var KWSET = {};
  Object.keys(KW).forEach(function (k) { KWSET[k] = {}; KW[k].split(' ').forEach(function (w) { if (w) KWSET[k][w] = 1; }); });

  function tokenLine(line, lang) {
    var re;
    if (lang === 'css') re = /(\/\*.*?\*\/)|("[^"]*"|'[^']*')|(#[\da-fA-F]{3,8}\b|-?\d*\.?\d+(?:fr|px|rem|em|vw|vh|%|ms|s)?)|([.#]?-?[A-Za-z_][\w-]*)|(\s+)|([\s\S])/g;
    else if (lang === 'sql') re = /(--.*$)|('(?:[^']|'')*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w]*)|(\s+)|([\s\S])/g;
    else re = /(\/\/.*$)|("(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\])*')|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*!?)|(\s+)|([\s\S])/g;
    var out = '', m, prev = '';
    while ((m = re.exec(line))) {
      var t = m[0], cls = '';
      if (m[1]) cls = 'com';
      else if (m[2]) cls = 'str';
      else if (m[3]) cls = 'num';
      else if (m[4]) {
        var rest = line.slice(re.lastIndex);
        if (lang === 'css') {
          if (/^[.#]/.test(t) || (prev === '' && /^\s*\{/.test(rest)) || /^\s*[{>,]/.test(rest)) cls = 'sel';
          else if (/^\s*:/.test(rest)) cls = 'prop';
          else if (/^\s*\(/.test(rest)) cls = 'fn';
          else cls = 'kw';
        } else {
          var key = lang === 'sql' ? t.toLowerCase() : t;
          if (KWSET[lang][key]) cls = 'kw';
          else if (/!$/.test(t) || /^\s*\(/.test(rest)) cls = 'fn';
          else if (prev === '.' || prev === '::') cls = 'prop';
          else if (/^[A-Z]/.test(t)) cls = 'type';
        }
      } else if (m[5]) cls = '';
      else cls = 'pun';
      out += cls ? '<span class="tk-' + cls + '">' + esc(t) + '</span>' : esc(t);
      if (!m[5]) prev = (prev === ':' && t === ':') ? '::' : t;
    }
    return out;
  }
  function codeLines(code, lang) { return String(code).split('\n').map(function (l) { return tokenLine(l, lang); }); }
  function codeHTML(code, lang, opt) {
    opt = opt || {};
    var lines = codeLines(code, lang);
    return '<pre class="code-block' + (opt.cls ? ' ' + opt.cls : '') + '"><code>' + lines.map(function (h, i) {
      var c = 'ln' + (i === opt.note ? ' note' : '') + (opt.pick ? ' pick' : '');
      return '<span class="' + c + '" data-n="' + (i + 1) + '" data-i="' + i + '"' + (opt.pick ? ' tabindex="0" role="button" aria-label="' + (i + 1) + '번 줄 고르기"' : '') + '>' + (h || ' ') + '</span>';
    }).join('') + '</code></pre>';
  }

  /* ---------------- 공용 행동 ---------------- */
  function trackPointer(cb) {
    root.style.setProperty('--mx', (innerWidth / 2) + 'px');
    root.style.setProperty('--my', (innerHeight * 0.4) + 'px');
    if (reduce) return;
    var raf = 0, x = 0, y = 0;
    addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        root.style.setProperty('--mx', x + 'px');
        root.style.setProperty('--my', y + 'px');
        root.style.setProperty('--px', (x / innerWidth - 0.5).toFixed(3));
        root.style.setProperty('--py', (y / innerHeight - 0.5).toFixed(3));
        if (cb) cb(x, y);
      });
    }, { passive: true });
  }

  var toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
  }

  function copyText(text, btn, doneLabel) {
    var label = btn.textContent;
    function done() {
      btn.textContent = doneLabel; btn.classList.add('done');
      setTimeout(function () { btn.textContent = label; btn.classList.remove('done'); }, 1400);
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) { /* 목업이라 무시 */ }
      document.body.removeChild(ta); done();
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }

  // 글자를 하나씩 써 넣기 (움직임을 끄면 바로 채움)
  function typeInto(node, text, total) {
    if (reduce) { node.textContent = text; return Promise.resolve(); }
    total = total || 600;
    var chars = Array.from(text), i = 0, step = Math.max(8, Math.min(28, total / Math.max(1, chars.length)));
    node.textContent = '';
    return new Promise(function (res) {
      var t = setInterval(function () {
        i += Math.max(1, Math.round(chars.length / (total / step)));
        node.textContent = chars.slice(0, i).join('');
        if (i >= chars.length) { clearInterval(t); node.textContent = text; res(); }
      }, step);
    });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); }

  /* ---------------- 창 틀 ---------------- */
  function shell(screen, words) {
    var nav = [['home', 'Home.desktop.html', words.nav[0]], ['library', 'Library.desktop.html', words.nav[1]], ['write', 'Write.desktop.html', words.nav[2]]];
    var page = location.pathname.split('/').pop() || 'Home.desktop.html';
    var keep = '';
    var id = params.get('id');
    if (id && screen !== 'home') keep = '&id=' + encodeURIComponent(id);
    return '<div class="fx" aria-hidden="true"></div>' +
      '<div class="win">' +
      '<header class="bar"><a class="brand" href="' + link('Home.desktop.html') + '"><b>Snipdex</b><small>' + esc(words.subtitle) + '</small></a>' +
      '<nav aria-label="화면">' + nav.map(function (n) {
        return '<a href="' + link(n[1]) + '"' + (n[0] === screen ? ' aria-current="page"' : '') + '>' + esc(n[2]) + '</a>';
      }).join('') + '</nav>' +
      '<div class="dirswitch" aria-label="시안 바꾸기"><span>시안</span>' + ['A', 'B', 'C'].map(function (d) {
        return '<a href="' + page + '?dir=' + d + keep + (params.get('motion') === 'reduce' ? '&motion=reduce' : '') + '"' + (d === dir ? ' aria-current="true"' : '') + ' title="' + d + '">' + d + '</a>';
      }).join('') + '</div></header>' +
      '<main class="stage" id="stage"></main></div>';
  }

  var Snip = {
    dir: dir, reduce: reduce, params: params,
    CATS: CATS, LANG_OF: LANG_OF, SNIPPETS: SNIPPETS,
    esc: esc, $: $, $$: $$, byId: byId, pad: pad, link: link, rng: rng,
    codeHTML: codeHTML, codeLines: codeLines,
    trackPointer: trackPointer, toast: toast, copyText: copyText, typeInto: typeInto, wait: wait,
    dirs: {},
    mount: function (screen) {
      var D = Snip.dirs[dir];
      if (!D) { document.body.innerHTML = '<p style="padding:40px">dir-' + dir.toLowerCase() + '.js 를 읽지 못했어.</p>'; return; }
      document.body.classList.add('screen-' + screen);
      document.body.innerHTML = shell(screen, D.words);
      document.title = 'Snipdex · ' + D.words.title + ' · ' + { home: '첫 화면', library: '목록', write: '적기' }[screen];
      D[screen](document.getElementById('stage'));
    },

    /* 목록 화면 공용 동작: 카테고리 · 검색 · 고르기 */
    libraryCommon: function (stage, opt) {
      var state = { cat: '전체', q: '', id: parseInt(params.get('id'), 10) || opt.firstId || 1 };
      if (!byId(state.id)) state.id = 1;
      var list = $('.lib-list', stage), cats = $('.cats', stage), input = $('.search input', stage), main = $('.lib-main', stage);
      cats.innerHTML = ['전체'].concat(CATS).map(function (c) {
        var n = c === '전체' ? SNIPPETS.length : SNIPPETS.filter(function (s) { return s.cat === c; }).length;
        return '<button type="button" class="cat" data-cat="' + esc(c) + '" aria-pressed="' + (c === state.cat) + '">' + opt.catLabel(c, n) + '</button>';
      }).join('');
      function visible() {
        var q = state.q.trim().toLowerCase();
        return SNIPPETS.filter(function (s) {
          if (state.cat !== '전체' && s.cat !== state.cat) return false;
          if (!q) return true;
          return (s.title + ' ' + s.desc + ' ' + s.code + ' ' + s.cat).toLowerCase().indexOf(q) >= 0;
        });
      }
      function drawList() {
        var items = visible();
        list.innerHTML = items.length ? items.map(function (s) {
          return '<li class="row ' + (s.desc ? 'has-desc' : 'no-desc') + (s.id === state.id ? ' sel' : '') + '" data-id="' + s.id + '" tabindex="0" role="button" aria-pressed="' + (s.id === state.id) + '">' + opt.row(s) + '</li>';
        }).join('') : '<li class="empty-row">' + esc(opt.noResult) + '</li>';
      }
      function drawMain() {
        var s = byId(state.id);
        main.innerHTML = opt.detail(s);
        var copy = $('[data-copy]', main);
        if (copy) copy.addEventListener('click', function () { copyText(s.code, copy, opt.copied); });
        if (opt.afterDetail) opt.afterDetail(main, s);
        main.scrollTop = 0;
      }
      cats.addEventListener('click', function (e) {
        var b = e.target.closest('.cat'); if (!b) return;
        state.cat = b.getAttribute('data-cat');
        $$('.cat', cats).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        drawList();
      });
      input.addEventListener('input', function () { state.q = input.value; drawList(); });
      function pick(e) {
        var r = e.target.closest('.row'); if (!r) return;
        if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
        if (e.type === 'keydown') e.preventDefault();
        state.id = parseInt(r.getAttribute('data-id'), 10);
        $$('.row', list).forEach(function (x) { var on = x === r; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', String(on)); });
        drawMain();
      }
      list.addEventListener('click', pick);
      list.addEventListener('keydown', pick);
      drawList(); drawMain();
      return state;
    },

    /* 적기 화면 공용 폼 */
    writeForm: function (w) {
      var s = byId(parseInt(params.get('id'), 10) || 2) || byId(2);
      var langs = ['JavaScript', 'TypeScript', 'SQL', 'Rust', 'CSS', 'Python', 'C#'];
      return '<form class="form" novalidate autocomplete="off">' +
        '<h2>' + esc(w.formTitle) + '</h2>' +
        (w.formLead ? '<p class="lead">' + esc(w.formLead) + '</p>' : '') +
        '<div class="field"><label for="f-title">제목</label><input id="f-title" name="title" value="' + esc(s.title) + '"></div>' +
        '<div class="two"><div class="field"><label for="f-lang">언어</label><select id="f-lang" name="lang">' + langs.map(function (l) {
          return '<option' + (LANG_OF[l] === s.lang ? ' selected' : '') + '>' + l + '</option>';
        }).join('') + '</select></div>' +
        '<div class="field"><label for="f-cat">카테고리</label><select id="f-cat" name="cat">' + CATS.map(function (c) {
          return '<option' + (c === s.cat ? ' selected' : '') + '>' + c + '</option>';
        }).join('') + '</select></div></div>' +
        '<div class="field"><label for="f-code">코드</label><textarea id="f-code" class="code" name="code" spellcheck="false" rows="8">' + esc(s.code) + '</textarea></div>' +
        '<div class="field"><label for="f-desc">' + esc(w.descLabel) + '</label><textarea id="f-desc" class="desc" name="desc" rows="3" placeholder="' + esc(w.descPlaceholder) + '">' + esc(s.desc) + '</textarea></div>' +
        '<div class="actions">' + w.saveButton + '<button type="button" class="ghost" data-fill>예시 설명 넣기</button><button type="button" class="ghost" data-reset>처음으로</button></div>' +
        '<p class="nudge" role="status" aria-live="polite"></p>' +
        '</form>';
    },
    // 폼 이벤트 묶기. onSave(desc) 는 Promise 를 돌려줌
    bindWrite: function (stage, w) {
      var s = byId(parseInt(params.get('id'), 10) || 2) || byId(2);
      var form = $('form', stage), desc = $('#f-desc', stage), nudge = $('.nudge', stage), btn = $('[data-save]', stage);
      var busy = false;
      function current() {
        var lang = LANG_OF[$('#f-lang', stage).value] || $('#f-lang', stage).value.toLowerCase();
        return { title: $('#f-title', stage).value, lang: lang, cat: $('#f-cat', stage).value, code: $('#f-code', stage).value };
      }
      ['#f-title', '#f-code', '#f-lang', '#f-cat'].forEach(function (sel) {
        $(sel, stage).addEventListener('input', function () { if (w.onInput) w.onInput(current()); });
      });
      $('[data-fill]', stage).addEventListener('click', function () { desc.value = s.desc || s.sample || '처음 본 코드에 내가 찾은 설명을 적는다.'; desc.focus(); });
      $('[data-reset]', stage).addEventListener('click', function () { location.reload(); });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (busy) return;
        var text = desc.value.trim();
        if (!text) {
          nudge.textContent = w.emptyNudge;
          desc.classList.remove('shake'); void desc.offsetWidth; desc.classList.add('shake');
          desc.focus();
          return;
        }
        nudge.textContent = '';
        busy = true;
        btn.classList.remove('pressed'); void btn.offsetWidth; btn.classList.add('pressed');
        Promise.resolve(w.onSave(text, current())).then(function () {
          busy = false;
          toast(w.savedToast);
          nudge.textContent = w.savedNudge;
        });
      });
      if (w.onInput) w.onInput(current());
      return { snippet: s, current: current };
    }
  };

  window.Snip = Snip;
})();
