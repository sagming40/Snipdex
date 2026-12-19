/* 방향 C — 여백 메모: 인쇄된 코드 페이지 여백에 연필로 풀이를 적어 넣는 공부 노트 */
(function () {
  var S = window.Snip, esc = S.esc, $ = S.$, $$ = S.$$;

  var words = { title: 'C 여백 메모', subtitle: '코드 공부 노트', nav: ['표지', '노트', '새 페이지'] };
  var TAB = { JavaScript: '#f3d77a', SQL: '#a9cfe0', Rust: '#f0b49a', CSS: '#b9dbb0' };

  // 목록 줄 조각: 페이지 가장자리. 메모가 있으면 연필 자국, 없으면 빈 여백
  function edge(hasMemo, seed) {
    var r = S.rng(seed * 31), marks = '';
    if (hasMemo) {
      for (var i = 0; i < 3; i++) {
        var y = 11 + i * 9 + r() * 2, w = 14 + r() * 10;
        marks += '<path d="M9 ' + y.toFixed(1) + ' q' + (w / 4).toFixed(1) + ' -' + (1.5 + r() * 1.5).toFixed(1) + ' ' + (w / 2).toFixed(1) + ' 0 t' + (w / 2).toFixed(1) + ' 0" class="scrib"/>';
      }
      marks += '<path d="M28 34 l2.5 3 l5 -7" class="tick"/>';
    }
    return '<svg viewBox="0 0 40 44" aria-hidden="true"><rect x="3" y="2" width="35" height="40" rx="1" class="pg"/><path d="M3 2h35v40" class="pg-edge"/>' +
      '<path d="M7 12h28M7 21h28M7 30h28" class="rule"/>' + marks + '</svg>';
  }
  function pencilSVG() {
    return '<svg viewBox="0 0 120 20" aria-hidden="true"><rect x="10" y="3" width="78" height="14" fill="#e9c46a"/><rect x="10" y="3" width="78" height="4.5" fill="#f3d98c"/><rect x="2" y="3" width="10" height="14" fill="#b9b9c0"/><path d="M88 3 L114 10 L88 17 Z" fill="#e8cfa4"/><path d="M106 7.8 L114 10 L106 12.2 Z" fill="#3a3a42"/></svg>';
  }

  function page(s, opt) {
    opt = opt || {};
    var memo = !!s.desc && !opt.blank;
    return '<article class="c-page' + (memo ? ' has-memo' : ' no-memo') + '">' +
      '<header class="c-runhead"><span>' + esc(s.cat) + ' 단원</span><span>p. ' + S.pad(s.id, 2) + '</span></header>' +
      '<div class="c-titlebar"><h1 class="c-title">' + esc(s.title) + '</h1>' + (opt.noCopy ? '' : '<button type="button" class="c-copy" data-copy>복사</button>') + '</div>' +
      '<div class="c-spread">' +
      '<div class="c-text">' + S.codeHTML(s.code, s.lang, { cls: 'c-code', note: memo ? s.note : -1, pick: !!opt.pick }) + '</div>' +
      '<aside class="c-margin">' +
      (memo ? '<p class="c-memo">' + esc(s.desc) + '</p>'
        : '<div class="c-memo-empty">' + (opt.preview ? '<span>여기에 내 풀이가 들어갈 자리</span>' : '<span>아직 메모 안 한 페이지</span><a href="' + S.link('Write.desktop.html', '&id=' + s.id) + '">여백에 적으러 가기 →</a>') + '</div><p class="c-memo" hidden></p>') +
      '</aside>' +
      '<svg class="c-link" aria-hidden="true"><path class="c-link-path"/><path class="c-link-tick"/></svg>' +
      '</div></article>';
  }

  // 메모 위치 · 형광펜 길이 · 연결선 그리기
  function layout(pg) {
    var spread = $('.c-spread', pg), line = $('.ln.note', pg), memo = $('.c-memo:not([hidden])', pg), svg = $('.c-link', pg);
    if (!spread || !line || !memo) { if (svg) svg.style.display = 'none'; return; }
    svg.style.display = '';
    var sr = spread.getBoundingClientRect(), lr = line.getBoundingClientRect();
    var range = document.createRange(); range.selectNodeContents(line);
    var tr = range.getBoundingClientRect();
    var textRight = Math.max(tr.right, lr.left + 70);
    line.style.setProperty('--hlw', Math.max(30, tr.right - lr.left - 46) + 'px');
    var top = Math.max(0, lr.top - sr.top - 8);
    memo.style.top = top + 'px';
    spread.style.minHeight = Math.max($('.c-text', pg).offsetHeight, top + memo.offsetHeight + 16) + 'px';
    var mr = memo.getBoundingClientRect();
    var x1 = textRight - sr.left + 8, y1 = lr.top - sr.top + lr.height / 2;
    var x2 = mr.left - sr.left - 6, y2 = mr.top - sr.top + 14;
    var mid = (x1 + x2) / 2;
    svg.setAttribute('width', sr.width); svg.setAttribute('height', spread.offsetHeight);
    $('.c-link-path', svg).setAttribute('d', 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' C' + mid.toFixed(1) + ' ' + (y1 + 6).toFixed(1) + ' ' + (mid - 8).toFixed(1) + ' ' + (y2 - 2).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1));
    $('.c-link-tick', svg).setAttribute('d', 'M' + (x2 - 7).toFixed(1) + ' ' + (y2 - 5).toFixed(1) + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' L' + (x2 - 8).toFixed(1) + ' ' + (y2 + 4).toFixed(1));
  }
  function relayoutAll() { $$('.c-page').forEach(layout); }
  window.addEventListener('resize', relayoutAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayoutAll);

  // 연필 커서 (움직임을 끄면 없음)
  function pencilCursor() {
    if (S.reduce) return;
    var p = document.createElement('div');
    p.className = 'c-cursor motion-only'; p.setAttribute('aria-hidden', 'true'); p.innerHTML = pencilSVG();
    document.body.appendChild(p);
    S.trackPointer(function () { p.classList.add('on'); });
  }

  S.dirs.C = {
    words: words,

    home: function (stage) {
      var blanks = '';
      for (var i = 0; i < 11; i++) blanks += '<span class="ln" data-n="' + (i + 1) + '">' + (i === 0 ? '<span class="c-caret"></span>' : ' ') + '</span>';
      stage.innerHTML =
        '<div class="c-home"><div class="c-stack" aria-hidden="true"></div>' +
        '<article class="c-sheet">' +
        '<header class="c-runhead"><span>Snipdex · 코드 공부 노트</span><span>p. 1</span></header>' +
        '<div class="c-spread c-home-spread">' +
        '<div class="c-text"><h1 class="c-h1">아직 아무것도<br>안 적었네</h1>' +
        '<p class="c-sub">본문에는 처음 본 코드를, 오른쪽 여백에는 내가 찾아본 풀이를 적는 노트야.</p>' +
        '<pre class="code-block c-code c-blank"><code>' + blanks + '</code></pre></div>' +
        '<aside class="c-margin"><p class="c-hand">첫 스니펫을 적어 보자.<br>여백은 넉넉해!</p>' +
        '<svg class="c-arrow" viewBox="0 0 120 150" aria-hidden="true"><path d="M70 6 C 30 30, 96 64, 54 96 S 34 132, 44 140"/><path d="M33 128 L44 141 L55 127"/></svg>' +
        '<p class="c-hand small">모르는 줄은 형광펜,<br>풀이는 여기 여백에.</p></aside>' +
        '</div>' +
        '<footer class="c-foot"><a class="c-pencil" href="' + S.link('Write.desktop.html', '&id=2') + '"><span class="c-pencil-body"><span>새 페이지 펴기</span></span></a><span class="c-foot-note">아직 메모 안 한 페이지뿐 · 0쪽</span></footer>' +
        '<span class="c-curl" aria-hidden="true"></span>' +
        '</article></div>';
      pencilCursor();
    },

    library: function (stage) {
      var blank = S.SNIPPETS.filter(function (s) { return !s.desc; }).length;
      stage.innerHTML =
        '<div class="lib c-lib">' +
        '<aside class="lib-side c-side"><div class="c-side-head"><h2>단원</h2><span>' + S.SNIPPETS.length + '쪽 · 메모 안 한 쪽 ' + blank + '</span></div>' +
        '<div class="cats" role="group" aria-label="단원 고르기"></div>' +
        '<div class="search"><input type="search" placeholder="노트에서 찾기" aria-label="노트에서 찾기"></div>' +
        '<ul class="lib-list" aria-label="목차"></ul></aside>' +
        '<section class="lib-main c-main" aria-live="polite"></section></div>';
      pencilCursor();
      S.libraryCommon(stage, {
        firstId: 1,
        catLabel: function (c, n) { return '<span class="tab" style="--tab:' + (TAB[c] || '#e7dfcc') + '"></span>' + esc(c === '전체' ? '모든 단원' : c) + ' <b>' + n + '</b>'; },
        row: function (s) {
          return '<span class="piece">' + edge(!!s.desc, s.id) + '</span>' +
            '<span class="txt"><span class="t">' + esc(s.title) + '</span><span class="m">' + esc(s.cat) + ' · ' + (s.desc ? '여백 메모 있음' : '빈 여백') + '</span></span>' +
            '<span class="c-rowpg">p. ' + S.pad(s.id, 2) + '</span>';
        },
        noResult: '그런 페이지는 아직 없어.',
        copied: '복사해 뒀어',
        detail: function (s) { return page(s); },
        afterDetail: function (main) { requestAnimationFrame(function () { layout($('.c-page', main)); }); }
      });
    },

    write: function (stage) {
      var s0 = S.byId(parseInt(S.params.get('id'), 10) || 2) || S.byId(2);
      var target = s0.note || 0;
      stage.innerHTML =
        '<div class="write c-write">' +
        S.writeForm({
          formTitle: '새 페이지', formLead: '코드를 본문에 옮기고, 내가 찾아본 풀이를 여백에 적어. 오른쪽 페이지에서 메모할 줄을 눌러 고를 수 있어.',
          descLabel: '여백 메모 (내가 찾은 풀이)', descPlaceholder: '여기 이렇게 이해하면 돼… 처럼 내 말로 한두 줄',
          saveButton: '<button type="submit" class="c-pencil c-save" data-save><span class="c-pencil-body"><span>여백에 적기</span></span></button>'
        }) +
        '<section class="preview c-prev" aria-label="노트 미리보기"><p class="c-pick-hint" role="status"></p><div class="c-prev-page"></div></section>' +
        '</div>';
      pencilCursor();
      var box = $('.c-prev-page', stage), prev = $('.c-prev', stage), hint = $('.c-pick-hint', stage);
      function setTarget(i) {
        target = i;
        $$('.ln', box).forEach(function (l) { l.classList.toggle('target', +l.getAttribute('data-i') === i); });
        hint.textContent = '메모할 줄: ' + (i + 1) + '번 줄 (다른 줄을 눌러 바꿀 수 있어)';
      }
      function draw(cur) {
        box.innerHTML = page({ id: s0.id, title: cur.title || '제목 없는 페이지', cat: cur.cat, lang: cur.lang, code: cur.code, desc: '', note: 0 }, { blank: true, preview: true, noCopy: true, pick: true });
        var n = $$('.ln', box).length;
        setTarget(Math.min(target, n - 1));
      }
      box.addEventListener('click', function (e) {
        if (prev.classList.contains('on')) return;
        var l = e.target.closest('.ln.pick'); if (l) setTarget(+l.getAttribute('data-i'));
      });
      box.addEventListener('keydown', function (e) {
        if (prev.classList.contains('on') || (e.key !== 'Enter' && e.key !== ' ')) return;
        var l = e.target.closest('.ln.pick'); if (l) { e.preventDefault(); setTarget(+l.getAttribute('data-i')); }
      });
      var bound = S.bindWrite(stage, {
        emptyNudge: '여백이 아직 비어 있어. 한 줄이라도 적어 줘.',
        savedToast: '여기 이렇게 이해하면 돼. 여백에 적어 뒀어.',
        savedNudge: '여백에 메모를 남겼어. 형광펜 그은 줄이랑 선으로 이어 뒀어.',
        onInput: function (cur) { if (!prev.classList.contains('on')) draw(cur); },
        onSave: function (text) {
          prev.classList.add('on');
          var pg = $('.c-page', box), line = $('.ln[data-i="' + target + '"]', box), memo = $('.c-memo', box), empty = $('.c-memo-empty', box);
          $$('.ln', box).forEach(function (l) { l.classList.remove('pick', 'target'); l.removeAttribute('tabindex'); l.removeAttribute('role'); });
          hint.textContent = (target + 1) + '번 줄에 형광펜을 긋고 여백에 적었어.';
          memo.textContent = text; memo.hidden = false;
          if (empty) empty.remove();
          pg.classList.remove('no-memo'); pg.classList.add('has-memo', 'writing');
          line.classList.add('note');
          layout(pg);
          return S.wait(1100).then(function () { pg.classList.remove('writing'); pg.classList.add('written'); });
        }
      });
      draw(bound.current());
    }
  };
})();
