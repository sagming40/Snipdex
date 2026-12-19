/* 방향 A — 표본실: 처음 본 코드를 채집해 유리 표본으로 눌러 두는 어두운 박물관 진열장 */
(function () {
  var S = window.Snip, esc = S.esc, $ = S.$, $$ = S.$$;

  var words = {
    title: 'A 표본실', subtitle: '코드 표본실',
    nav: ['현관', '진열장', '채집대']
  };

  // 작은 표본 병 (목록 줄 조각). 설명이 비면 라벨도 빈 채로
  function jar(labeled) {
    return '<svg viewBox="0 0 32 40" aria-hidden="true">' +
      '<rect x="10.5" y="1.5" width="11" height="5.5" rx="1.2" fill="#7a5634" stroke="#4a3220" stroke-width=".8"/>' +
      '<rect x="12" y="7" width="8" height="3" fill="rgba(210,230,225,.10)" stroke="rgba(225,238,232,.35)" stroke-width=".8"/>' +
      '<rect x="4.5" y="10" width="23" height="28" rx="5.5" fill="rgba(200,225,220,.07)" stroke="rgba(225,238,232,.42)" stroke-width="1"/>' +
      '<path d="M8.5 14.5v17" stroke="rgba(255,255,255,.28)" stroke-width="1.2" stroke-linecap="round"/>' +
      '<path class="specimen" d="M13 14.5 l-3 3 l3 3 M19 14.5 l3 3 l-3 3" fill="none" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      (labeled
        ? '<rect class="lbl" x="8" y="24" width="16" height="10" rx=".8"/><path d="M10.5 27.5h11M10.5 30.5h7" stroke="#3a2a1c" stroke-width=".9" stroke-linecap="round"/>'
        : '<rect class="lbl-empty" x="8" y="24" width="16" height="10" rx=".8" fill="none" stroke-width=".9" stroke-dasharray="2 1.6"/>') +
      '</svg>';
  }
  function lampSVG() {
    return '<svg viewBox="0 0 120 70" aria-hidden="true">' +
      '<defs><linearGradient id="brass" x1="0" x2="1"><stop offset="0" stop-color="#6b4a1f"/><stop offset=".45" stop-color="#d6a14d"/><stop offset=".6" stop-color="#f3cf86"/><stop offset="1" stop-color="#7a5524"/></linearGradient></defs>' +
      '<path d="M18 62 C 24 26, 96 26, 102 62 Z" fill="url(#brass)" stroke="#3b2711" stroke-width="1.5"/>' +
      '<rect x="52" y="20" width="16" height="12" rx="3" fill="url(#brass)" stroke="#3b2711"/>' +
      '<path class="bulb" d="M40 62 Q60 72 80 62 Z"/>' +
      '</svg>';
  }
  function labelBlock(s, opt) {
    opt = opt || {};
    if (s.desc && !opt.blank) {
      return '<div class="a-label"><small>학예사 라벨 · No. ' + S.pad(s.id, 4) + '</small><p class="a-label-text">' + esc(s.desc) + '</p><small class="a-label-foot">채집 ' + esc(s.added) + ' · ' + esc(s.cat) + ' 전시실</small></div>';
    }
    return '<div class="a-label blank"><small>학예사 라벨 · No. ' + S.pad(s.id, 4) + '</small><p class="a-label-text">' + (opt.preview ? '' : '아직 라벨이 없는 표본이에요.') + '</p>' +
      (opt.preview ? '<small class="a-label-foot">라벨을 기다리는 중</small>' : '<a class="a-label-go" href="' + S.link('Write.desktop.html', '&id=' + s.id) + '">라벨 달러 가기 →</a>') + '</div>';
  }
  function caseBlock(s, opt) {
    opt = opt || {};
    var lit = s.desc && !opt.blank;
    return '<article class="a-case' + (lit ? ' lit' : '') + (opt.cls ? ' ' + opt.cls : '') + '">' +
      '<div class="a-beam" aria-hidden="true"></div>' +
      '<header class="a-case-head"><div><span class="a-no">No. ' + S.pad(s.id, 4) + ' · ' + esc(s.cat) + ' 전시실</span><h1 class="a-title">' + esc(s.title) + '</h1></div>' +
      (opt.noCopy ? '' : '<button type="button" class="a-copy" data-copy>복사</button>') + '</header>' +
      '<div class="a-glass"><span class="a-pin" aria-hidden="true"></span>' + S.codeHTML(s.code, s.lang, { cls: 'a-code' }) + '</div>' +
      '<div class="a-label-wrap"><span class="a-string" aria-hidden="true"></span>' + labelBlock(s, opt) + '</div>' +
      '</article>';
  }

  function dust(n) {
    var r = S.rng(7), h = '';
    for (var i = 0; i < n; i++) {
      h += '<i style="--x:' + (r() * 100).toFixed(1) + '%;--y:' + (r() * 100).toFixed(1) + '%;--d:' + (9 + r() * 12).toFixed(1) + 's;--dl:-' + (r() * 12).toFixed(1) + 's;--s:' + (1 + r() * 2).toFixed(1) + 'px"></i>';
    }
    return '<div class="a-dust motion-only" aria-hidden="true">' + h + '</div>';
  }

  // 램프가 커서 쪽으로 고개를 돌린다
  function aimLamp(lamp) {
    S.trackPointer(function (x, y) {
      var r = lamp.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height;
      var deg = Math.atan2(x - cx, Math.max(60, y - cy)) * 180 / Math.PI;
      deg = Math.max(-32, Math.min(32, deg));
      lamp.style.setProperty('--rot', (-deg).toFixed(1) + 'deg');
    });
  }

  S.dirs.A = {
    words: words,

    home: function (stage) {
      var stands = '';
      for (var i = 0; i < 6; i++) stands += '<span class="a-stand"><i></i><b></b></span>';
      stage.innerHTML =
        '<div class="a-home">' +
        '<div class="a-cabinet" aria-hidden="true"><div class="a-shelf top">' + stands + '</div><div class="a-shelf bottom">' + stands + '</div><span class="a-door l"></span><span class="a-door r"></span></div>' +
        '<div class="a-lamp" aria-hidden="true"><span class="a-cord"></span><div class="a-lamp-head">' + lampSVG() + '<div class="a-cone"></div></div></div>' +
        '<section class="a-hero">' +
        '<div class="a-tray" aria-hidden="true"><span class="a-pin"></span><span class="a-tray-mark">{ }</span><div class="a-tag"><small>No. 0001</small><em>라벨 없음</em></div></div>' +
        '<p class="a-eyebrow">코드 표본실 · 관람 준비 중</p>' +
        '<h1 class="a-h1">진열장이 아직 비어 있어요</h1>' +
        '<p class="a-lead">처음 본 코드를 채집해 유리 아래 눌러 두는 곳이에요.<br>첫 스니펫을 적어서 첫 표본을 등록해 보세요.</p>' +
        '<a class="a-plaque" href="' + S.link('Write.desktop.html', '&id=2') + '"><span>＋ 새 표본 채집하기</span></a>' +
        '<p class="a-count">표본 0점 · 라벨 0장</p>' +
        '</section>' + dust(34) +
        '</div>';
      aimLamp($('.a-lamp', stage));
    },

    library: function (stage) {
      var blank = S.SNIPPETS.filter(function (s) { return !s.desc; }).length;
      stage.innerHTML =
        '<div class="lib a-lib">' +
        '<aside class="lib-side a-side"><div class="a-side-head"><h2>전시실</h2><span>표본 ' + S.SNIPPETS.length + '점 · 라벨 없는 표본 ' + blank + '점</span></div>' +
        '<div class="cats" role="group" aria-label="전시실 고르기"></div>' +
        '<div class="search"><input type="search" placeholder="표본 이름 · 라벨로 찾기" aria-label="표본 찾기"></div>' +
        '<ul class="lib-list" aria-label="표본 목록"></ul></aside>' +
        '<section class="lib-main a-main" aria-live="polite"></section></div>';
      S.trackPointer();
      S.libraryCommon(stage, {
        firstId: 1,
        catLabel: function (c, n) { return esc(c === '전체' ? '모든 전시실' : c) + ' <b>' + n + '</b>'; },
        row: function (s) {
          return '<span class="piece">' + jar(!!s.desc) + '</span>' +
            '<span class="txt"><span class="t">' + esc(s.title) + '</span><span class="m">' + esc(s.cat) + ' · ' + (s.desc ? '라벨 있음' : '라벨 없음') + '</span></span>' +
            '<span class="a-rowno">' + S.pad(s.id, 4) + '</span>';
        },
        noResult: '그 이름의 표본은 아직 없어요.',
        copied: '복사했어요',
        detail: function (s) { return caseBlock(s); }
      });
    },

    write: function (stage) {
      stage.innerHTML =
        '<div class="write a-write">' +
        S.writeForm({
          formTitle: '표본 등록 카드', formLead: '처음 본 코드를 붙이고, 직접 찾아본 설명을 라벨로 달아 주세요.',
          descLabel: '라벨 (내가 찾은 설명)', descPlaceholder: '예) 이 코드가 무엇을 하는지 내 말로 한두 줄',
          saveButton: '<button type="submit" class="a-tagbtn" data-save><span class="a-tagbtn-body"><span class="a-tagbtn-hole" aria-hidden="true"></span><span class="a-tagbtn-text">라벨 달기</span></span></button>'
        }) +
        '<section class="preview a-prev" aria-label="진열 미리보기">' +
        '<div class="a-plamp" aria-hidden="true"><span class="a-cord"></span><div class="a-lamp-head">' + lampSVG() + '<div class="a-cone"></div></div></div>' +
        '<div class="a-prev-case"></div>' +
        '</section></div>';
      S.trackPointer();
      var box = $('.a-prev-case', stage), prev = $('.a-prev', stage);
      var bound = S.bindWrite(stage, {
        emptyNudge: '라벨이 비어 있어요. 한 줄이라도 적어 주세요.',
        savedToast: '새 표본을 등록했어요. 조명을 켰어요.',
        savedNudge: '라벨을 달았어요. 진열장 조명이 이 표본을 비추고 있어요.',
        onInput: function (cur) {
          if (prev.classList.contains('on')) return;
          var s = { id: bound ? bound.snippet.id : 2, title: cur.title || '이름 없는 표본', cat: cur.cat, lang: cur.lang, code: cur.code, desc: '', added: '2026.12.19' };
          box.innerHTML = caseBlock(s, { blank: true, preview: true, noCopy: true, cls: 'in-prev' });
        },
        onSave: function (text) {
          var lbl = $('.a-label', box), t = $('.a-label-text', box), foot = $('.a-label-foot', box);
          prev.classList.add('on');
          lbl.classList.remove('blank');
          lbl.classList.add('writing');
          return S.typeInto(t, text, 560).then(function () {
            lbl.classList.remove('writing');
            foot.textContent = '채집 2026.12.19 · 학예사 확인';
            $('.a-case', box).classList.add('lit');
            return S.wait(450);
          });
        }
      });
      // 처음 그리기 (bound 가 잡힌 뒤 번호 맞추기)
      var c = bound.current();
      box.innerHTML = caseBlock({ id: bound.snippet.id, title: c.title, cat: c.cat, lang: c.lang, code: c.code, desc: '', added: '' }, { blank: true, preview: true, noCopy: true, cls: 'in-prev' });
    }
  };
})();
