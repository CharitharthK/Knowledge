/* Knowledge Hub — Story Mode engine.
   Renders interactive problem-first walkthroughs from data/stories/<id>.json.
   Add a story for any hub: drop data/stories/<id>.json and add "<id>" to data/stories/index.json. */
(function () {
  var sc = document.currentScript;
  var params = new URLSearchParams(location.search);
  var TOPIC = params.get('topic') || (sc && sc.dataset.default) || 'system-design';
  var NS = 'http://www.w3.org/2000/svg';
  var $ = function (s) { return document.querySelector(s); };
  var REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var initMapLink = $('#mapLink');
  if (initMapLink) initMapLink.href = 'hub.html?topic=' + encodeURIComponent(TOPIC);

  Promise.all([
    fetch('data/stories/' + TOPIC + '.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }),
    fetch('data/' + TOPIC + '.json', { cache: 'no-cache' }).then(function (r) {
      return r.ok ? r.json() : null;
    }).catch(function () { return null; })
  ])
    .then(function (res) { boot(res[0], res[1]); })
    .catch(function (err) {
      var st = $('#studio');
      if (st) {
        st.innerHTML = '<div class="loaderr">Couldn\u2019t load <code>data/stories/' + esc(TOPIC) + '.json</code><br>'
          + esc(String(err)) + '<br><br><a href="hub.html?topic=' + encodeURIComponent(TOPIC) + '">Return to Knowledge Map</a></div>';
      }
    });

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function mdInline(t) {
    var s = esc(t);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return s;
  }

  /* Crisp 24x24 architectural icons */
  var ICONS = {
    phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><line x1="10" y1="18.5" x2="14" y2="18.5"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5"/><circle cx="16.5" cy="9" r="2.2"/><path d="M15.8 14.7c2 .3 3.7 1.5 4.2 3.8"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><line x1="3.5" y1="9" x2="20.5" y2="9"/><line x1="3.5" y1="15" x2="20.5" y2="15"/>',
    server: '<rect x="3" y="4" width="18" height="6.5" rx="1.8"/><rect x="3" y="13.5" width="18" height="6.5" rx="1.8"/><circle cx="7" cy="7.2" r="1"/><circle cx="7" cy="16.8" r="1"/><line x1="11" y1="7.2" x2="17" y2="7.2"/><line x1="11" y1="16.8" x2="17" y2="16.8"/>',
    db: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13"/><path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
    lb: '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 12h10M7 12c3.5 0 4.5-6 10-6M7 12c3.5 0 4.5 6 10 6"/>',
    cache: '<polygon points="13 2.5 5 13.5 11.5 13.5 10.5 21.5 19 10.5 12.5 10.5 13 2.5"/>',
    bucket: '<path d="M4.5 7.5h15l-1.4 11.5a2 2 0 0 1-2 1.8H7.9a2 2 0 0 1-2-1.8L4.5 7.5z"/><path d="M3.5 7.5c0-2 3.8-3.5 8.5-3.5s8.5 1.5 8.5 3.5"/>',
    queue: '<rect x="3" y="6" width="18" height="12" rx="2"/><line x1="8" y1="6" x2="8" y2="18"/><line x1="13" y1="6" x2="13" y2="18"/><line x1="18" y1="6" x2="18" y2="18"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    key: '<circle cx="8" cy="12" r="3.8"/><path d="M11.8 12H21M17.5 12v3M20.5 12v2.2"/>',
    bot: '<rect x="4" y="7" width="16" height="12" rx="3"/><line x1="12" y1="3" x2="12" y2="7"/><circle cx="9.2" cy="12.5" r="1.2"/><circle cx="14.8" cy="12.5" r="1.2"/><line x1="9" y1="16" x2="15" y2="16"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6L12 3z"/><path d="M9.2 12.2l2 2 3.8-4"/>',
    bolt: '<path d="M13 3L5.5 13H12l-1 8 7.5-10H12l1-8z"/>',
    pulse: '<path d="M3 12h4l2.2-6 3.6 12 2.4-6H21"/>'
  };

  function boot(S, HUB) {
    var META = S.meta || {};
    var CHAPTERS = S.chapters || [];
    var GLOSSARY = S.boxGlossary || {};
    var STORY_KEY = 'kh.story.' + TOPIC;
    var HUB_KEY = 'kh.progress.' + TOPIC;

    /* Hydrate branding */
    $('#brandKbd').textContent = 'knowledge hub \u00b7 story mode';
    $('#brandTitle').innerHTML = esc(META.hubTitle || TOPIC) + ' <span>/ ' + esc(META.storyTitle || 'story walkthrough') + '</span>';
    document.title = (META.hubTitle || TOPIC) + ' Story \u00b7 Knowledge Hub';
    $('#mapLink').href = 'hub.html?topic=' + encodeURIComponent(TOPIC);
    $('#storyProgTotal').textContent = String(CHAPTERS.length);

    /* State */
    var state = loadStoryState();
    var chParam = parseInt(params.get('ch'), 10);
    var chIdx = (!isNaN(chParam) && chParam >= 1 && chParam <= CHAPTERS.length)
      ? chParam - 1
      : Math.min(Math.max(state.ch || 0, 0), Math.max(CHAPTERS.length - 1, 0));
    var beatIdx = 0;
    var selectedNodeId = null;
    var rafId = null;
    var animatedPackets = [];

    function loadStoryState() {
      try {
        var raw = localStorage.getItem(STORY_KEY);
        if (raw) {
          var o = JSON.parse(raw);
          return {
            ch: typeof o.ch === 'number' ? o.ch : 0,
            doneCh: new Set(Array.isArray(o.doneCh) ? o.doneCh : []),
            quizAns: o.quizAns && typeof o.quizAns === 'object' ? o.quizAns : {}
          };
        }
      } catch (e) {}
      return { ch: 0, doneCh: new Set(), quizAns: {} };
    }

    function saveStoryState() {
      try {
        localStorage.setItem(STORY_KEY, JSON.stringify({
          ch: chIdx,
          doneCh: Array.from(state.doneCh),
          quizAns: state.quizAns
        }));
      } catch (e) {}
    }

    /* Hub progress sync (compatible with assets/hub.js kh.progress.<topic>) */
    function loadHubProg() {
      var res = { done: new Set(), doneT: new Set(), focus: undefined };
      try {
        var raw = localStorage.getItem(HUB_KEY);
        if (!raw) return res;
        var o = JSON.parse(raw);
        if (Array.isArray(o)) {
          o.forEach(function (k) { res.done.add(k); });
        } else {
          (o.done || []).forEach(function (k) { res.done.add(k); });
          (o.doneT || []).forEach(function (k) { res.doneT.add(k); });
          if (typeof o.focus === 'boolean') res.focus = o.focus;
        }
      } catch (e) {}
      return res;
    }

    function saveHubProg(p) {
      try {
        var payload = { done: Array.from(p.done), doneT: Array.from(p.doneT) };
        if (typeof p.focus === 'boolean') payload.focus = p.focus;
        localStorage.setItem(HUB_KEY, JSON.stringify(payload));
      } catch (e) {}
    }

    function isKeySynced(k, prog) {
      if (HUB && HUB.topics && HUB.topics[k]) {
        var t = HUB.topics[k];
        return prog.doneT.has(k) || (t.subs && t.subs.length > 0 && t.subs.every(function (s) { return prog.done.has(s); }));
      }
      return prog.done.has(k);
    }

    function syncChapterToMap(ch, silent) {
      if (!HUB || !ch.mapKeys || !ch.mapKeys.length) return;
      var prog = loadHubProg();
      var added = 0;
      ch.mapKeys.forEach(function (k) {
        if (HUB.topics && HUB.topics[k]) {
          if (!prog.doneT.has(k)) {
            prog.doneT.add(k);
            added++;
          }
          (HUB.topics[k].subs || []).forEach(function (s) { prog.done.add(s); });
        } else if (HUB.leaves && HUB.leaves[k]) {
          if (!prog.done.has(k)) {
            prog.done.add(k);
            added++;
          }
        }
      });
      saveHubProg(prog);
      renderMapLinks(ch);
      if (!silent) {
        toast(added > 0
          ? '\u2713 Marked ' + ch.mapKeys.length + ' topics complete on your Knowledge Map'
          : '\u2713 Already synced with your Knowledge Map');
      }
    }

    function labelForMapKey(k) {
      if (HUB) {
        if (HUB.topics && HUB.topics[k]) return HUB.topics[k].label;
        if (HUB.leaves && HUB.leaves[k]) return HUB.leaves[k].label;
      }
      return k.replace(/^[tl]-/, '').replace(/-/g, ' ');
    }

    /* Toast */
    var toastTimer = null;
    function toast(msg) {
      var el = $('#toast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
    }

    /* Progress bar */
    function updateProgressUI() {
      var count = state.doneCh.size;
      $('#storyProgN').textContent = String(count);
      $('#storyProgFill').style.width = (CHAPTERS.length ? (100 * count / CHAPTERS.length) : 0) + '%';
    }

    /* Chapter rail */
    function renderChapterRail() {
      var rail = $('#chapterRail');
      rail.innerHTML = '';
      CHAPTERS.forEach(function (ch, idx) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ch-pill' + (idx === chIdx ? ' active' : '') + (state.doneCh.has(ch.id) ? ' done' : '');
        b.title = 'Ch. ' + ch.num + ': ' + ch.title;
        b.textContent = state.doneCh.has(ch.id) && idx !== chIdx ? '\u2713 ' + ch.num : ch.num;
        b.addEventListener('click', function () {
          goToChapter(idx, 0);
        });
        rail.appendChild(b);
      });
      var activePill = rail.querySelector('.ch-pill.active');
      if (activePill && activePill.scrollIntoView) {
        activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }

    /* Render current chapter & beat */
    function render() {
      var ch = CHAPTERS[chIdx];
      if (!ch) return;
      var beat = ch.beats[beatIdx] || ch.beats[0];
      closeInspector();
      saveStoryState();
      updateProgressUI();
      renderChapterRail();

      /* Chapter header */
      $('#chNum').textContent = 'CHAPTER ' + ch.num + ' OF ' + String(CHAPTERS.length).padStart(2, '0');
      $('#chScale').textContent = ch.scale || '';
      $('#chScale').hidden = !ch.scale;
      $('#chTitle').textContent = ch.title;
      $('#chHeadline').textContent = ch.headline || '';

      /* Beat tabs */
      var beatBar = $('#beatBar');
      beatBar.innerHTML = '';
      ch.beats.forEach(function (bt, bi) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.role = 'tab';
        btn.className = 'beat-btn' + (bi === beatIdx ? ' active' : '');
        btn.dataset.kind = bt.kind || 'setup';
        btn.setAttribute('aria-selected', bi === beatIdx ? 'true' : 'false');
        btn.innerHTML = '<span class="b-dot"></span>' + esc(bt.label);
        btn.addEventListener('click', function () {
          beatIdx = bi;
          renderBeatOnly();
        });
        beatBar.appendChild(btn);
      });

      /* Analogy */
      var anBox = $('#analogyBox');
      if (ch.analogy && ch.analogy.text) {
        anBox.hidden = false;
        $('#analogyLabel').textContent = ch.analogy.label || 'Mental Model';
        $('#analogyText').innerHTML = mdInline(ch.analogy.text);
      } else {
        anBox.hidden = true;
      }

      /* Intuition Check */
      renderCheck(ch);

      /* Map links */
      renderMapLinks(ch);

      /* Render active beat content + SVG */
      renderBeatOnly();
      $('#readerScroll').scrollTop = 0;

      /* Sync URL without reload */
      try {
        var u = new URL(location.href);
        u.searchParams.set('topic', TOPIC);
        u.searchParams.set('ch', String(chIdx + 1));
        history.replaceState(null, '', u.toString());
      } catch (e) {}
    }

    function renderBeatOnly() {
      var ch = CHAPTERS[chIdx];
      var beat = ch.beats[beatIdx] || ch.beats[0];

      /* Update beat tab selection */
      var tabs = $('#beatBar').querySelectorAll('.beat-btn');
      tabs.forEach(function (t, i) {
        t.classList.toggle('active', i === beatIdx);
        t.setAttribute('aria-selected', i === beatIdx ? 'true' : 'false');
      });

      /* Telemetry metrics */
      var tel = $('#telemetry');
      tel.innerHTML = (beat.metrics || []).map(function (m) {
        return '<div class="metric ' + esc(m.tone || 'neutral') + '"><span class="m-lbl">' + esc(m.label)
          + '</span><span class="m-val">' + esc(m.value) + '</span></div>';
      }).join('');

      /* Narrative paragraphs */
      $('#narrative').innerHTML = (beat.narrative || []).map(function (p) {
        return '<p>' + mdInline(p) + '</p>';
      }).join('');

      /* Caption bar */
      var capDot = $('#capDot');
      capDot.className = 'cap-dot ' + (beat.kind || 'setup');
      $('#capTxt').textContent = beat.caption || '';

      /* SVG diagram */
      renderDiagram(beat.diagram);

      /* Prev / Next buttons */
      var prevBtn = $('#prevBtn');
      var nextBtn = $('#nextBtn');
      prevBtn.disabled = (chIdx === 0 && beatIdx === 0);

      nextBtn.className = 'navbtn primary';
      var isLastBeat = beatIdx >= ch.beats.length - 1;
      var isLastChapter = chIdx >= CHAPTERS.length - 1;

      if (!isLastBeat) {
        var nextBeat = ch.beats[beatIdx + 1];
        if (nextBeat.kind === 'break') {
          nextBtn.textContent = 'See What Breaks \u2192';
          nextBtn.classList.add('break-cta');
        } else if (nextBeat.kind === 'fix') {
          nextBtn.textContent = 'Apply the Fix \u2192';
          nextBtn.classList.add('fix-cta');
        } else {
          nextBtn.textContent = nextBeat.label + ' \u2192';
        }
      } else if (!isLastChapter) {
        nextBtn.textContent = '\u2713 Next Chapter \u2192';
      } else {
        nextBtn.textContent = '\u2630 Open Cheat Sheet';
      }
    }

    function renderCheck(ch) {
      var card = $('#checkCard');
      if (!ch.check || !ch.check.options) {
        card.hidden = true;
        return;
      }
      card.hidden = false;
      $('#chkPrompt').textContent = ch.check.prompt;
      var optsEl = $('#chkOpts');
      var fbEl = $('#chkFeedback');
      var statusEl = $('#chkStatus');
      optsEl.innerHTML = '';

      var prevChoice = state.quizAns[ch.id];
      statusEl.textContent = (typeof prevChoice === 'number' && ch.check.options[prevChoice] && ch.check.options[prevChoice].correct)
        ? '\u2713 Nailed it' : '';

      if (typeof prevChoice === 'number' && ch.check.options[prevChoice]) {
        var chosen = ch.check.options[prevChoice];
        fbEl.hidden = false;
        fbEl.className = 'chk-feedback ' + (chosen.correct ? 'good' : 'bad');
        fbEl.textContent = chosen.explain;
      } else {
        fbEl.hidden = true;
      }

      ch.check.options.forEach(function (opt, oi) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chk-opt';
        if (prevChoice === oi) btn.classList.add(opt.correct ? 'correct' : 'wrong');
        btn.textContent = opt.text;
        btn.addEventListener('click', function () {
          state.quizAns[ch.id] = oi;
          saveStoryState();
          renderCheck(ch);
        });
        optsEl.appendChild(btn);
      });
    }

    function renderMapLinks(ch) {
      var wrap = $('#mapLinksWrap');
      if (!ch.mapKeys || !ch.mapKeys.length) {
        wrap.hidden = true;
        return;
      }
      wrap.hidden = false;
      var prog = loadHubProg();
      var allSynced = ch.mapKeys.every(function (k) { return isKeySynced(k, prog); });
      var syncBtn = $('#syncMapBtn');
      syncBtn.className = 'sync-btn' + (allSynced ? ' synced' : '');
      syncBtn.textContent = allSynced ? '\u2713 Synced to Map' : '\u2713 Mark done on Map';
      syncBtn.onclick = function () { syncChapterToMap(ch, false); };

      var chips = $('#mapLinkChips');
      chips.innerHTML = ch.mapKeys.map(function (k) {
        var synced = isKeySynced(k, prog);
        return '<a class="ml-chip' + (synced ? ' done' : '') + '" href="hub.html?topic='
          + encodeURIComponent(TOPIC) + '&focus=' + encodeURIComponent(k) + '">'
          + (synced ? '\u2713 ' : '') + esc(labelForMapKey(k)) + '</a>';
      }).join('');
    }

    /* ===== Declarative Interactive SVG Diagram Engine ===== */
    var NODE_W = 136;
    var NODE_H = 60;

    function stopPacketLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      animatedPackets = [];
    }

    function svgEl(tag, attrs) {
      var el = document.createElementNS(NS, tag);
      if (attrs) {
        Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
      }
      return el;
    }

    function rectAnchor(cx, cy, tx, ty, hw, hh) {
      var dx = tx - cx;
      var dy = ty - cy;
      if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) return { x: cx, y: cy };
      var sx = Math.abs(dx) > 0.001 ? hw / Math.abs(dx) : Infinity;
      var sy = Math.abs(dy) > 0.001 ? hh / Math.abs(dy) : Infinity;
      var t = Math.min(sx, sy);
      return { x: cx + dx * t, y: cy + dy * t };
    }

    function renderDiagram(diag) {
      stopPacketLoop();
      var svg = $('#archSvg');
      svg.innerHTML = '';
      if (!diag) return;
      svg.setAttribute('viewBox', diag.viewBox || '0 0 760 360');

      /* Defs: arrowheads & subtle glow */
      var defs = svgEl('defs');
      var markerColors = {
        normal: '#46B8DA',
        fast: '#54C99A',
        burst: '#F0796B',
        blocked: '#F0796B',
        async: '#F0B23C',
        none: '#33405A'
      };
      Object.keys(markerColors).forEach(function (k) {
        var m = svgEl('marker', {
          id: 'arr-' + k,
          viewBox: '0 0 10 10',
          refX: '8.2',
          refY: '5',
          markerWidth: '6.5',
          markerHeight: '6.5',
          orient: 'auto-start-reverse'
        });
        m.appendChild(svgEl('path', { d: 'M 1 1.5 L 9 5 L 1 8.5 z', fill: markerColors[k] }));
        defs.appendChild(m);
      });
      svg.appendChild(defs);

      var nodeMap = {};
      (diag.nodes || []).forEach(function (n) {
        var lblW = (n.label || '').length * 7.4;
        var subW = (n.sub || '').length * 6.1;
        n._w = Math.max(146, Math.min(182, Math.ceil(Math.max(lblW, subW) + 48)));
        nodeMap[n.id] = n;
      });

      var edgeLayer = svgEl('g', { class: 'layer-edges' });
      var packetLayer = svgEl('g', { class: 'layer-packets' });
      var nodeLayer = svgEl('g', { class: 'layer-nodes' });
      var topLayer = svgEl('g', { class: 'layer-top' });
      svg.appendChild(edgeLayer);
      svg.appendChild(packetLayer);
      svg.appendChild(nodeLayer);
      svg.appendChild(topLayer);

      /* Draw edges */
      (diag.edges || []).forEach(function (e) {
        var a = nodeMap[e.from];
        var b = nodeMap[e.to];
        if (!a || !b) return;
        var flow = e.flow || 'normal';
        var curve = e.curve || 0;

        /* Control point for quadratic bezier */
        var mx = (a.x + b.x) / 2;
        var my = (a.y + b.y) / 2;
        var dx = b.x - a.x;
        var dy = b.y - a.y;
        var len = Math.hypot(dx, dy) || 1;
        var nx = -dy / len;
        var ny = dx / len;
        var cpx = mx + nx * curve;
        var cpy = my + ny * curve;

        var startPt = rectAnchor(a.x, a.y, curve ? cpx : b.x, curve ? cpy : b.y, (a._w || NODE_W) / 2 + 4, NODE_H / 2 + 4);
        var endPt = rectAnchor(b.x, b.y, curve ? cpx : a.x, curve ? cpy : a.y, (b._w || NODE_W) / 2 + 6, NODE_H / 2 + 6);

        var d = curve
          ? 'M ' + startPt.x.toFixed(1) + ' ' + startPt.y.toFixed(1) + ' Q ' + cpx.toFixed(1) + ' ' + cpy.toFixed(1) + ' ' + endPt.x.toFixed(1) + ' ' + endPt.y.toFixed(1)
          : 'M ' + startPt.x.toFixed(1) + ' ' + startPt.y.toFixed(1) + ' L ' + endPt.x.toFixed(1) + ' ' + endPt.y.toFixed(1);

        var cls = 'arch-edge flow-' + flow + (e.dashed ? ' dashed' : '');
        var pathAttrs = { d: d, class: cls };
        if (flow !== 'blocked') pathAttrs['marker-end'] = 'url(#arr-' + flow + ')';
        var pathEl = svgEl('path', pathAttrs);
        edgeLayer.appendChild(pathEl);

        /* Edge label pill at midpoint */
        var pathLen = pathEl.getTotalLength();
        var midPt = pathEl.getPointAtLength(pathLen * 0.5);
        if (e.label) {
          var lblW = Math.max(44, e.label.length * 6.5 + 14);
          var lblH = 19;
          var yLift = flow === 'blocked' ? 23 : (Math.abs(dy) < 25 ? 15 : 0);
          var ly = midPt.y - yLift;
          var gLbl = svgEl('g');
          gLbl.appendChild(svgEl('rect', {
            x: midPt.x - lblW / 2,
            y: ly - lblH / 2,
            width: lblW,
            height: lblH,
            rx: 5,
            class: 'edge-lbl-bg'
          }));
          var txtTone = (flow === 'burst' || flow === 'blocked') ? ' bad' : (flow === 'fast' ? ' good' : (flow === 'async' ? ' warn' : ''));
          var tEl = svgEl('text', { x: midPt.x, y: ly, class: 'edge-lbl-txt' + txtTone });
          tEl.textContent = e.label;
          gLbl.appendChild(tEl);
          topLayer.appendChild(gLbl);
        }

        /* Blocked barrier X badge */
        if (flow === 'blocked') {
          var blkPt = pathEl.getPointAtLength(pathLen * 0.62);
          var bg = svgEl('g');
          bg.appendChild(svgEl('circle', { cx: blkPt.x, cy: blkPt.y, r: 9.5, fill: '#2a1216', stroke: '#F0796B', 'stroke-width': 1.6 }));
          bg.appendChild(svgEl('path', {
            d: 'M ' + (blkPt.x - 3.5) + ' ' + (blkPt.y - 3.5) + ' L ' + (blkPt.x + 3.5) + ' ' + (blkPt.y + 3.5)
              + ' M ' + (blkPt.x + 3.5) + ' ' + (blkPt.y - 3.5) + ' L ' + (blkPt.x - 3.5) + ' ' + (blkPt.y + 3.5),
            stroke: '#F0796B',
            'stroke-width': 1.8,
            'stroke-linecap': 'round'
          }));
          topLayer.appendChild(bg);
        }

        /* Register animated packets */
        if (flow !== 'none' && pathLen > 12) {
          var cfg = {
            normal:  { count: 2, speed: 0.34, color: '#46B8DA', r: 3.6, shape: 'circle', maxT: 1 },
            fast:    { count: 3, speed: 0.56, color: '#54C99A', r: 3.6, shape: 'circle', maxT: 1 },
            burst:   { count: 5, speed: 0.62, color: '#F0796B', r: 3.8, shape: 'circle', maxT: 1 },
            async:   { count: 2, speed: 0.28, color: '#F0B23C', r: 4.0, shape: 'rect',   maxT: 1 },
            blocked: { count: 2, speed: 0.42, color: '#F0796B', r: 3.6, shape: 'circle', maxT: 0.57 }
          }[flow] || { count: 2, speed: 0.34, color: '#46B8DA', r: 3.5, shape: 'circle', maxT: 1 };

          for (var pi = 0; pi < cfg.count; pi++) {
            var pEl;
            if (cfg.shape === 'rect') {
              pEl = svgEl('rect', { width: 8, height: 6, rx: 1.8, fill: cfg.color });
            } else {
              pEl = svgEl('circle', { r: cfg.r, fill: cfg.color });
            }
            packetLayer.appendChild(pEl);
            animatedPackets.push({
              el: pEl,
              path: pathEl,
              len: pathLen,
              offset: pi / cfg.count,
              speed: cfg.speed,
              shape: cfg.shape,
              maxT: cfg.maxT,
              blocked: flow === 'blocked'
            });
          }
        }
      });

      /* Draw nodes */
      (diag.nodes || []).forEach(function (n) {
        var st = n.state || 'normal';
        var nw = n._w || NODE_W;
        var g = svgEl('g', {
          class: 'arch-node state-' + st + (st === 'dim' ? ' dim' : ''),
          transform: 'translate(' + n.x + ',' + n.y + ')',
          tabindex: '0',
          role: 'button',
          'aria-label': n.label + (n.sub ? ' — ' + n.sub : '')
        });
        g.dataset.nodeId = n.id;

        var inner = svgEl('g', {
          class: 'node-inner' + (st === 'new' ? ' enter-new' : '')
        });
        g.appendChild(inner);

        var hw = nw / 2;
        var hh = NODE_H / 2;

        /* Subtle stack depth for horizontally scaled nodes */
        if (n.stack) {
          inner.appendChild(svgEl('rect', { x: -hw + 7, y: -hh + 7, width: nw, height: NODE_H, rx: 11, class: 'node-stack' }));
          inner.appendChild(svgEl('rect', { x: -hw + 3.5, y: -hh + 3.5, width: nw, height: NODE_H, rx: 11, class: 'node-stack' }));
        }

        if (st === 'broken') {
          inner.appendChild(svgEl('rect', { x: -hw - 4, y: -hh - 4, width: nw + 8, height: NODE_H + 8, rx: 14, class: 'broken-ring' }));
        }

        inner.appendChild(svgEl('rect', { x: -hw, y: -hh, width: nw, height: NODE_H, rx: 11, class: 'node-box' }));

        /* Icon */
        var icoG = svgEl('g', {
          class: 'node-ico',
          transform: 'translate(' + (-hw + 11) + ',' + (-11) + ') scale(0.92)'
        });
        icoG.innerHTML = ICONS[n.icon] || ICONS.server;
        inner.appendChild(icoG);

        /* Title + Subtitle */
        var t1 = svgEl('text', { x: -hw + 39, y: -4, class: 'node-title' });
        t1.textContent = n.label;
        inner.appendChild(t1);

        if (n.sub) {
          var t2 = svgEl('text', { x: -hw + 39, y: 13, class: 'node-sub' });
          t2.textContent = n.sub;
          inner.appendChild(t2);
        }

        /* Optional top-right status badge */
        if (n.badge) {
          var bw = Math.max(36, n.badge.length * 6 + 12);
          var bgG = svgEl('g', { class: 'node-badge ' + st, transform: 'translate(' + (hw - bw / 2 - 4) + ',' + (-hh - 1) + ')' });
          bgG.appendChild(svgEl('rect', { x: -bw / 2, y: -8.5, width: bw, height: 17, rx: 5, class: 'node-badge-bg' }));
          var bt = svgEl('text', { x: 0, y: 0.5, class: 'node-badge-txt' });
          bt.textContent = n.badge;
          bgG.appendChild(bt);
          inner.appendChild(bgG);
        }

        var openFn = function (ev) {
          ev.stopPropagation();
          openInspector(n, g);
        };
        g.addEventListener('click', openFn);
        g.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            openFn(ev);
          }
        });

        nodeLayer.appendChild(g);
      });

      /* Optional floating diagram callout */
      if (diag.callout && diag.callout.text) {
        var co = diag.callout;
        var cw = Math.max(160, co.text.length * 6.9 + 24);
        var ch = 28;
        var cg = svgEl('g');
        cg.appendChild(svgEl('rect', {
          x: co.x - cw / 2,
          y: co.y - ch / 2,
          width: cw,
          height: ch,
          rx: 8,
          class: 'callout-bg ' + (co.tone || 'gold')
        }));
        var ct = svgEl('text', { x: co.x, y: co.y, class: 'callout-txt' });
        ct.textContent = co.text;
        cg.appendChild(ct);
        topLayer.appendChild(cg);
      }

      startPacketLoop();
    }

    function startPacketLoop() {
      if (!animatedPackets.length) return;
      if (REDUCED_MOTION) {
        animatedPackets.forEach(function (p) {
          var pt = p.path.getPointAtLength(p.len * (0.28 + p.offset * 0.44 * p.maxT));
          placePacket(p, pt, 0.9);
        });
        return;
      }
      var startTs = performance.now();
      function frame(now) {
        var dt = (now - startTs) / 1000;
        for (var i = 0; i < animatedPackets.length; i++) {
          var p = animatedPackets[i];
          var raw = (dt * p.speed + p.offset) % 1;
          var t = raw * p.maxT;
          var pt = p.path.getPointAtLength(p.len * t);
          var op = 1;
          if (raw < 0.08) op = raw / 0.08;
          else if (raw > 0.85) op = (1 - raw) / 0.15;
          placePacket(p, pt, Math.max(0, Math.min(1, op)));
        }
        rafId = requestAnimationFrame(frame);
      }
      rafId = requestAnimationFrame(frame);
    }

    function placePacket(p, pt, opacity) {
      if (p.shape === 'rect') {
        p.el.setAttribute('x', (pt.x - 4).toFixed(1));
        p.el.setAttribute('y', (pt.y - 3).toFixed(1));
      } else {
        p.el.setAttribute('cx', pt.x.toFixed(1));
        p.el.setAttribute('cy', pt.y.toFixed(1));
      }
      p.el.setAttribute('opacity', opacity.toFixed(2));
    }

    /* ===== Node Inspector ===== */
    function openInspector(node, gEl) {
      var prev = $('#archSvg').querySelector('.arch-node.selected');
      if (prev) prev.classList.remove('selected');
      if (gEl) gEl.classList.add('selected');
      selectedNodeId = node.id;

      var entry = GLOSSARY[node.glossaryId] || GLOSSARY[node.id] || null;
      var insp = $('#inspector');
      var addedIdx = entry && typeof entry.addedIn === 'number' ? entry.addedIn : chIdx;
      var addedCh = CHAPTERS[addedIdx];
      $('#inspTag').textContent = addedCh ? ('Added in Ch. ' + addedCh.num) : 'Component';
      $('#inspTitle').textContent = (entry && entry.title) || node.label;
      $('#inspWhy').textContent = (entry && entry.why) || node.sub || 'Part of the evolving architecture.';

      var jumpBtn = $('#inspJumpCh');
      if (addedCh && addedIdx !== chIdx) {
        jumpBtn.hidden = false;
        jumpBtn.textContent = 'Go to Ch. ' + addedCh.num;
        jumpBtn.onclick = function () { goToChapter(addedIdx, 0); };
      } else {
        jumpBtn.hidden = true;
      }

      var mLink = $('#inspMapLink');
      var mk = entry && entry.mapKey;
      mLink.href = 'hub.html?topic=' + encodeURIComponent(TOPIC) + (mk ? '&focus=' + encodeURIComponent(mk) : '');

      insp.classList.add('open');
      insp.setAttribute('aria-hidden', 'false');
    }

    function closeInspector() {
      selectedNodeId = null;
      var prev = $('#archSvg') && $('#archSvg').querySelector('.arch-node.selected');
      if (prev) prev.classList.remove('selected');
      var insp = $('#inspector');
      if (insp) {
        insp.classList.remove('open');
        insp.setAttribute('aria-hidden', 'true');
      }
    }

    $('#inspClose').onclick = closeInspector;
    $('#svgWrap').addEventListener('click', function (ev) {
      if (!ev.target.closest('.arch-node') && !ev.target.closest('.inspector')) closeInspector();
    });

    /* ===== Navigation ===== */
    function goToChapter(idx, bIdx) {
      chIdx = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
      beatIdx = Math.max(0, Math.min((CHAPTERS[chIdx].beats || []).length - 1, bIdx || 0));
      render();
    }

    function stepNext() {
      var ch = CHAPTERS[chIdx];
      if (beatIdx < ch.beats.length - 1) {
        beatIdx++;
        renderBeatOnly();
      } else {
        state.doneCh.add(ch.id);
        saveStoryState();
        updateProgressUI();
        if (chIdx < CHAPTERS.length - 1) {
          goToChapter(chIdx + 1, 0);
        } else {
          renderChapterRail();
          openCheatSheet();
        }
      }
    }

    function stepPrev() {
      if (beatIdx > 0) {
        beatIdx--;
        renderBeatOnly();
      } else if (chIdx > 0) {
        var prevCh = CHAPTERS[chIdx - 1];
        goToChapter(chIdx - 1, Math.max(0, prevCh.beats.length - 1));
      }
    }

    $('#nextBtn').onclick = stepNext;
    $('#prevBtn').onclick = stepPrev;
    $('#replayBtn').onclick = function () {
      var ch = CHAPTERS[chIdx];
      var beat = ch && ch.beats[beatIdx];
      if (beat) renderDiagram(beat.diagram);
    };

    /* ===== Cheat Sheet Modal ===== */
    function buildCheatSheet() {
      var body = $('#cheatBody');
      var html = '';

      if (S.cheatSheet && S.cheatSheet.length) {
        html += '<div class="cs-sec-title">Problem \u2192 Fix \u2192 Trade-off</div>';
        html += '<table class="cs-table"><thead><tr><th>What Broke</th><th>The Box That Fixed It</th><th>Trade-off</th></tr></thead><tbody>';
        S.cheatSheet.forEach(function (row) {
          html += '<tr>'
            + '<td class="cs-prob">' + esc(row.problem) + '</td>'
            + '<td><button class="cs-box-btn" type="button" data-jump="' + row.chapterIndex + '">' + esc(row.box) + '</button></td>'
            + '<td class="cs-trade">' + esc(row.tradeoff) + '</td>'
            + '</tr>';
        });
        html += '</tbody></table>';
      }

      if (S.whiteboardQuestions && S.whiteboardQuestions.length) {
        html += '<div class="cs-sec-title">5 Questions for a Blank Whiteboard (' + esc(META.appName || META.hubTitle) + ')</div>';
        html += '<div class="wb-list">';
        S.whiteboardQuestions.forEach(function (item) {
          html += '<div class="wb-card"><h3 class="wb-q">' + esc(item.q) + '</h3><p class="wb-a">' + esc(item.answer) + '</p></div>';
        });
        html += '</div>';
      }

      body.innerHTML = html;
      body.querySelectorAll('.cs-box-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.dataset.jump, 10);
          closeCheatSheet();
          if (!isNaN(idx)) goToChapter(idx, 2);
        });
      });
    }

    function openCheatSheet() {
      $('#modalScrim').hidden = false;
      $('#cheatModal').hidden = false;
      $('#cheatClose').focus();
    }
    function closeCheatSheet() {
      $('#modalScrim').hidden = true;
      $('#cheatModal').hidden = true;
    }

    buildCheatSheet();
    $('#cheatBtn').onclick = openCheatSheet;
    $('#cheatClose').onclick = closeCheatSheet;
    $('#modalScrim').onclick = closeCheatSheet;

    /* Keyboard shortcuts */
    addEventListener('keydown', function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      var tag = ev.target && ev.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (ev.key === 'Escape') {
        if (!$('#cheatModal').hidden) closeCheatSheet();
        else if (selectedNodeId) closeInspector();
        return;
      }
      if (!$('#cheatModal').hidden) return;

      if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        stepNext();
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        stepPrev();
      } else if (ev.key === ' ' && tag !== 'BUTTON' && tag !== 'A') {
        ev.preventDefault();
        stepNext();
      } else if (ev.key === 'c' || ev.key === 'C') {
        openCheatSheet();
      } else if (/^[1-9]$/.test(ev.key)) {
        var bNum = parseInt(ev.key, 10) - 1;
        var ch = CHAPTERS[chIdx];
        if (ch && ch.beats && bNum < ch.beats.length) {
          beatIdx = bNum;
          renderBeatOnly();
        }
      }
    });

    render();
  }
})();
