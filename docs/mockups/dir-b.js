/* 방향 B — 탐험 도감: 밤에 들고 다니는 종이 탐험 수첩. 설명이 없는 코드는 그림자(???)로 남는다 */
(function () {
  var S = window.Snip, esc = S.esc, $ = S.$, $$ = S.$$;

  var words = { title: 'B 탐험 도감', subtitle: '코드 탐험 수첩', nav: ['베이스캠프', '도감', '현장 기록'] };

  // 카테고리마다 수첩에 그리는 생물 스케치 (지어낸 모양: 잎 · 소라 · 딱정벌레 · 나비)
  var CREATURE = {
    JavaScript: { name: '잎', ink: '#9ccf7f', d: 'M16 2.5C6.5 8 5 20.5 16 29.5 27 20.5 25.5 8 16 2.5Z', line: 'M16 5.5V27M16 12l-5-3.5M16 17l6-4M16 22l-5-3.5' },
    SQL: { name: '소라', ink: '#e3b04e', d: 'M4 24.5C2 14 9 4.5 18 4.5c8.5 0 12.5 8.5 10 15.5-2 5.5-8 8.5-14.5 8Z', line: 'M27 18c-1.5 4-7 5.5-10 2.5s-1-8.5 3.5-8 5 5.5 1.5 6.5' },
    Rust: { name: '딱정벌레', ink: '#ee8a66', d: 'M16 7.5c-3 0-4.5 1.5-4.5 3.5C7.5 12.5 6.5 17 7 21c.6 5 4.4 8.5 9 8.5s8.4-3.5 9-8.5c.5-4-.5-8.5-4.5-10 0-2-1.5-3.5-4.5-3.5Z', line: 'M16 11.5V29M14 7.5 11 3M18 7.5 21 3M7.5 15 3 13M7 21H2.5M8 26l-4 2.5M24.5 15 29 13M25 21h4.5M24 26l4 2.5' },
    CSS: { name: '나비', ink: '#8cc4ea', d: 'M16 15C11 3 2 4.5 3.5 12c1 5 8 6.5 12.5 4.5Zm0 0c5-12 14-10.5 12.5-3-1 5-8 6.5-12.5 4.5Zm0 2c-4 2.5-7.5 9-4 11 2.5 1.2 4-4.5 4-11Zm0 0c4 2.5 7.5 9 4 11-2.5 1.2-4-4.5-4-11Z', line: 'M16 13.5v15M16 13.5 13.5 8M16 13.5 18.5 8' }
  };
  var FOUND = S.SNIPPETS.filter(function (s) { return !!s.desc; }).length;

  function creatureSVG(cat, mode) {
    var c = CREATURE[cat] || CREATURE.JavaScript;
    if (mode === 'sil') {
      return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="' + c.d + '" class="sil-fill"/><text x="16" y="21" text-anchor="middle" class="sil-q">?</text></svg>';
    }
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="' + c.d + '" fill="' + c.ink + '" class="ink-fill"/><path d="' + c.line + '" fill="none" class="ink-line"/></svg>';
  }
  // 목록 줄 조각: 실루엣 칩 / 색이 찬 칩
  function chip(s) {
    return '<span class="b-chip ' + (s.desc ? 'found' : 'unknown') + '">' + creatureSVG(s.cat, s.desc ? 'ink' : 'sil') + '</span>';
  }
  function no(s) { return 'No.' + S.pad(s.id, 3); }

  // 지도 등고선 (같은 배치가 나오게 지어낸 난수)
  function contours() {
    var r = S.rng(42), paths = '';
    var centers = [[330, 300, 15], [1200, 680, 13], [880, 160, 8], [200, 860, 7]];
    centers.forEach(function (c) {
      var ph = r() * 6, ph2 = r() * 6;
      for (var k = 1; k <= c[2]; k++) {
        var rad = k * 34, pts = [];
        for (var i = 0; i < 28; i++) {
          var a = i / 28 * Math.PI * 2;
          var rr = rad * (1 + 0.18 * Math.sin(3 * a + ph + k * 0.15) + 0.09 * Math.sin(5 * a + ph2 - k * 0.1));
          pts.push([c[0] + Math.cos(a) * rr * 1.25, c[1] + Math.sin(a) * rr]);
        }
        var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
        for (var j = 0; j < pts.length; j++) {
          var p0 = pts[(j - 1 + pts.length) % pts.length], p1 = pts[j], p2 = pts[(j + 1) % pts.length], p3 = pts[(j + 2) % pts.length];
          d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
            (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
        }
        paths += '<path d="' + d + 'Z"' + (k % 5 === 0 ? ' class="idx"' : '') + '/>';
      }
    });
    return paths;
  }
  function mapLayer() {
    var p = contours();
    var r = S.rng(9), stars = '';
    for (var i = 0; i < 70; i++) stars += '<i style="--x:' + (r() * 100).toFixed(1) + '%;--y:' + (r() * 100).toFixed(1) + '%;--d:' + (2 + r() * 4).toFixed(1) + 's;--dl:-' + (r() * 4).toFixed(1) + 's;--s:' + (r() < .15 ? 2 : 1) + 'px"></i>';
    return '<div class="b-map" aria-hidden="true">' +
      '<svg class="b-contour" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">' + p + '</svg>' +
      '<svg class="b-contour b-lit" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">' + p + '</svg>' +
      '<div class="b-stars">' + stars + '</div></div>';
  }

  function scramble(node, text, ms) {
    if (S.reduce) { node.textContent = text; return Promise.resolve(); }
    var glyph = '▚▞▙▟#%?*', chars = Array.from(text), t0 = performance.now();
    return new Promise(function (res) {
      (function frame(now) {
        var k = Math.min(1, (now - t0) / ms), shown = Math.floor(k * chars.length);
        node.textContent = chars.map(function (ch, i) { return i < shown || ch === ' ' ? ch : glyph[(i + Math.floor(now / 60)) % glyph.length]; }).join('');
        if (k < 1) requestAnimationFrame(frame); else { node.textContent = text; res(); }
      })(t0);
    });
  }

  function entry(s, opt) {
    opt = opt || {};
    var found = !!s.desc && !opt.blank;
    var c = CREATURE[s.cat] || CREATURE.JavaScript;
    return '<article class="b-entry ' + (found ? 'found' : 'unknown') + '">' +
      '<span class="b-tape" aria-hidden="true"></span>' +
      '<header class="b-entry-head"><span class="b-no">' + no(s) + '</span>' +
      '<h1 class="b-name"><span class="b-name-text">' + (found || !opt.preview ? esc(s.title) : '???') + '</span>' + (found || opt.preview ? '' : '<span class="b-qq">???</span>') + '</h1>' +
      '<span class="b-region">' + esc(s.cat) + ' 지역</span></header>' +
      '<div class="b-entry-body">' +
      '<figure class="b-sketch"><div class="b-sk sil">' + creatureSVG(s.cat, 'sil') + '</div><div class="b-sk ink">' + creatureSVG(s.cat, 'ink') + '</div>' +
      '<span class="b-bloom" aria-hidden="true"></span><span class="b-stampmark" aria-hidden="true">발견!</span>' +
      '<figcaption>' + (found ? c.name + ' 모양으로 기록 · ' + esc(s.added) : '그림자만 봤어. 아직 정체 불명') + '</figcaption></figure>' +
      '<div class="b-notes"><h3>현장 메모</h3>' +
      (found ? '<p class="b-note-text">' + esc(s.desc) + '</p>'
        : '<p class="b-note-text unknown-text">' + (opt.preview ? '' : '??? 아직 정체를 모르는 코드야. 찾아본 설명을 적으면 발견돼!') + '</p>' + (opt.preview ? '' : '<a class="b-go" href="' + S.link('Write.desktop.html', '&id=' + s.id) + '">조사해서 적으러 가기 →</a>')) +
      '</div></div>' +
      '<div class="b-codewrap"><div class="b-codehead"><span>채집한 코드</span>' + (opt.noCopy ? '' : '<button type="button" class="b-copy" data-copy>복사</button>') + '</div>' + S.codeHTML(s.code, s.lang, { cls: 'b-code' }) + '</div>' +
      '</article>';
  }

  function dexCells(activeId, foundSet) {
    return S.SNIPPETS.map(function (s) {
      var f = foundSet[s.id];
      return '<span class="b-cell ' + (f ? 'found' : 'unknown') + (s.id === activeId ? ' target' : '') + '" data-id="' + s.id + '" title="' + no(s) + '">' + creatureSVG(s.cat, f ? 'ink' : 'sil') + '</span>';
    }).join('');
  }

  S.dirs.B = {
    words: words,

    home: function (stage) {
      var slots = '';
      var cats = ['JavaScript', 'SQL', 'Rust', 'CSS', 'CSS', 'JavaScript', 'Rust', 'SQL', 'JavaScript'];
      for (var i = 0; i < 9; i++) slots += '<span class="b-slot" style="--i:' + i + '">' + creatureSVG(cats[i], 'sil') + '<small>No.???</small></span>';
      stage.innerHTML =
        '<div class="b-home">' + mapLayer() +
        '<svg class="b-trail" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M90 930 C 300 820, 260 640, 470 600 S 760 700, 860 520 S 1100 260, 1330 300"/><path class="x" d="M1318 288l24 24M1342 288l-24 24"/></svg>' +
        '<section class="b-book">' +
        '<div class="b-page left"><header class="b-ph"><span>CODE FIELD GUIDE</span><span>0 / ?</span></header><div class="b-slots">' + slots + '</div><p class="b-pnote">아직 아무것도 발견하지 못했어</p></div>' +
        '<div class="b-page right"><span class="b-day">DAY 1 · 밤</span>' +
        '<h1 class="b-h1">도감이 아직<br>텅 비었어</h1>' +
        '<p class="b-lead">처음 보는 코드는 여기 그림자로 남아. 직접 찾아본 설명을 적으면 색이 채워지고 "발견"이 돼.</p>' +
        '<p class="b-guide">첫 스니펫을 적어 보자! 첫 발견이 기다리고 있어.</p>' +
        '<a class="b-stamp" href="' + S.link('Write.desktop.html', '&id=2') + '"><span>탐험 떠나기 →</span></a>' +
        '</div></section></div>';
      S.trackPointer();
    },

    library: function (stage) {
      var cells = '';
      S.SNIPPETS.forEach(function (s) { cells += '<i class="' + (s.desc ? 'on' : '') + '"></i>'; });
      stage.innerHTML =
        '<div class="b-bgmap">' + mapLayer() + '</div>' +
        '<div class="lib b-lib">' +
        '<aside class="lib-side b-side"><div class="b-side-head"><h2>탐험 지역</h2>' +
        '<div class="b-tally" aria-label="발견 ' + FOUND + ' / ' + S.SNIPPETS.length + '"><span class="b-cells" aria-hidden="true">' + cells + '</span><span>발견 ' + FOUND + ' / ' + S.SNIPPETS.length + '</span></div></div>' +
        '<div class="cats" role="group" aria-label="지역 고르기"></div>' +
        '<div class="search"><input type="search" placeholder="도감에서 찾기" aria-label="도감에서 찾기"></div>' +
        '<ul class="lib-list" aria-label="도감 목록"></ul></aside>' +
        '<section class="lib-main b-main" aria-live="polite"></section></div>';
      S.trackPointer();
      S.libraryCommon(stage, {
        firstId: 1,
        catLabel: function (c, n) { return '<span class="flag" aria-hidden="true"></span>' + esc(c === '전체' ? '전 지역' : c) + ' <b>' + n + '</b>'; },
        row: function (s) {
          return '<span class="piece">' + chip(s) + '</span>' +
            '<span class="txt"><span class="t">' + esc(s.title) + '</span><span class="m">' + no(s) + ' · ' + esc(s.cat) + ' · ' + (s.desc ? '발견' : '정체 불명') + '</span></span>' +
            '<span class="b-rowtag">' + (s.desc ? '' : '???') + '</span>';
        },
        noResult: '그런 코드는 아직 못 봤어.',
        copied: '복사했어!',
        detail: function (s) { return entry(s); }
      });
    },

    write: function (stage) {
      var target = S.byId(parseInt(S.params.get('id'), 10) || 2) || S.byId(2);
      var foundSet = {}; S.SNIPPETS.forEach(function (s) { if (s.desc && s.id !== target.id) foundSet[s.id] = 1; });
      var before = Object.keys(foundSet).length;
      stage.innerHTML =
        '<div class="b-bgmap">' + mapLayer() + '</div>' +
        '<div class="write b-write">' +
        S.writeForm({
          formTitle: '현장 기록지', formLead: '방금 만난 코드를 옮겨 적고, 직접 조사한 설명을 남겨. 설명이 생기면 도감에 발견으로 올라가.',
          descLabel: '조사한 설명', descPlaceholder: '예) 이 코드가 뭘 하는지 내 말로 한두 줄',
          saveButton: '<button type="submit" class="b-stamp b-save" data-save><span>발견 기록</span></button>'
        }) +
        '<section class="preview b-prev" aria-label="도감 미리보기"><div class="b-prev-entry"></div>' +
        '<div class="b-dex"><div class="b-dex-head"><span>도감 페이지</span><span class="b-count">발견 <b>' + before + '</b> / ' + S.SNIPPETS.length + '</span></div><div class="b-dexgrid">' + dexCells(target.id, foundSet) + '</div></div>' +
        '</section></div>';
      S.trackPointer();
      var box = $('.b-prev-entry', stage), prev = $('.b-prev', stage);
      function draw(cur) {
        box.innerHTML = entry({ id: target.id, title: cur.title || '이름 모를 코드', cat: cur.cat, lang: cur.lang, code: cur.code, desc: '', added: '' }, { blank: true, preview: true, noCopy: true });
      }
      var bound = S.bindWrite(stage, {
        emptyNudge: '아직 비어 있어! 한 줄이라도 조사한 걸 적어 줘.',
        savedToast: '새로 발견했어! 도감에 한 칸 채웠어.',
        savedNudge: '발견 완료! 그림자였던 코드에 색이 돌아왔어.',
        onInput: function (cur) { if (!prev.classList.contains('on')) draw(cur); },
        onSave: function (text, cur) {
          prev.classList.add('on');
          var e = $('.b-entry', box), name = $('.b-name-text', box), note = $('.b-note-text', box), cap = $('figcaption', box);
          var cell = $('.b-cell.target', stage), count = $('.b-count b', stage);
          e.classList.remove('unknown'); e.classList.add('found', 'revealing');
          $('.b-qq', box) && $('.b-qq', box).remove();
          note.classList.remove('unknown-text');
          cap.textContent = (CREATURE[cur.cat] || CREATURE.JavaScript).name + ' 모양으로 기록 · 2026.12.19';
          return scramble(name, cur.title || '이름 모를 코드', 520).then(function () {
            note.textContent = text;
            return S.wait(160);
          }).then(function () {
            cell.innerHTML = creatureSVG(cur.cat, 'ink');
            cell.classList.remove('unknown'); cell.classList.add('found', 'just');
            count.textContent = String(before + 1);
            count.parentNode.classList.add('bump');
            return S.wait(500);
          });
        }
      });
      draw(bound.current());
    }
  };
})();
