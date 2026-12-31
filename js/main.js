/* ============================================================
   李华 · 作品集 — 交互层
   纯原生实现，零外部依赖；无 JS 时页面仍可完整阅读
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- 1. 导航栏状态 ---------- */
  var nav = $('#nav');
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 2. 移动端菜单 ---------- */
  var burger = $('#navBurger');
  var menu = $('#mobileMenu');
  function closeMenu() {
    if (!burger || !menu) return;
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
    document.body.style.overflow = '';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = burger.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
      document.body.style.overflow = open ? 'hidden' : '';
    });
    $$('.mobile-menu-link, .mobile-menu-cta', menu).forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) closeMenu();
    });
  }

  /* ---------- 3. 滚动进场 ---------- */
  var revealables = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealables.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- 4. 滚动进度 HUD ---------- */
  var hudFill = $('#hudFill');
  var hudPercent = $('#hudPercent');
  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    var value = Math.round(pct * 100);
    if (hudFill) hudFill.style.width = value + '%';
    if (hudPercent) hudPercent.textContent = (value < 10 ? '0' : '') + value + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* ---------- 5. 右侧导轨激活态 ---------- */
  var railDots = $$('.rail-dot');
  var railMap = {};
  railDots.forEach(function (dot) {
    var target = document.getElementById(dot.dataset.target);
    if (target) railMap[target.id] = dot;
  });
  if ('IntersectionObserver' in window && Object.keys(railMap).length) {
    var railObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var dot = railMap[entry.target.id];
        if (dot) dot.classList.toggle('active', entry.isIntersecting);
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    Object.keys(railMap).forEach(function (id) { railObserver.observe(document.getElementById(id)); });
  }

  /* ---------- 6. 案例叙事进度线 ---------- */
  var narrativeFills = $$('.case-narrative-fill');
  function updateNarrative() {
    narrativeFills.forEach(function (fill) {
      var wrap = fill.parentElement;
      var box = wrap.parentElement;
      var rect = box.getBoundingClientRect();
      var vh = window.innerHeight;
      var progress = (vh * 0.72 - rect.top) / (rect.height + vh * 0.2);
      var pct = Math.min(1, Math.max(0, progress));
      fill.style.height = (pct * 100).toFixed(1) + '%';
    });
  }
  window.addEventListener('scroll', updateNarrative, { passive: true });
  window.addEventListener('resize', updateNarrative);
  updateNarrative();

  /* ---------- 7. 数字 / 占位符 ---------- */
  var counters = $$('.count-up');
  function renderCounter(el) {
    var text = el.dataset.text;
    var target = parseInt(el.dataset.target, 10);
    if (text) { el.textContent = text; return; }
    if (!target) return;
    var start = performance.now();
    var dur = 1400;
    function tick(now) {
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        renderCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(renderCounter);
  }

  /* ---------- 8. 光晕跟随 ---------- */
  var glow = $('#cursorGlow');
  if (glow && window.matchMedia('(hover:hover)').matches && !reduceMotion) {
    var glowX = 0, glowY = 0, curX = 0, curY = 0, glowRaf = null;
    document.addEventListener('mousemove', function (e) {
      glowX = e.clientX; glowY = e.clientY;
      glow.classList.add('on');
      if (glowRaf) return;
      glowRaf = requestAnimationFrame(function loop() {
        curX += (glowX - curX) * 0.12;
        curY += (glowY - curY) * 0.12;
        glow.style.transform = 'translate(' + curX + 'px,' + curY + 'px)';
        if (Math.abs(glowX - curX) > 0.5 || Math.abs(glowY - curY) > 0.5) {
          glowRaf = requestAnimationFrame(loop);
        } else { glowRaf = null; }
      });
    });
  }

  /* ---------- 9. 复制邮箱 ---------- */
  var copyBtn = $('#copyEmailBtn');
  var toast = $('#toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var mail = 'xxx@xxx.com';
      var done = function () { showToast('邮箱已复制：' + mail); };
      var fail = function () { showToast('复制失败，请手动记录：' + mail); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mail).then(done).catch(fail);
      } else {
        var ta = document.createElement('textarea');
        ta.value = mail;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (err) { fail(); }
        document.body.removeChild(ta);
      }
    });
  }

  /* ---------- 10. 终端彩蛋 ---------- */
  var term = $('#term');
  var termBody = $('#termBody');
  var termInput = $('#termInput');
  var termClose = $('#termClose');
  var hudMeta = $('#hudMeta');
  var openTerm = false;

  var COMMANDS = {
    help: '<span class="ok">可用命令</span>\n' +
      '  <span class="cmd">whoami</span>     当前身份\n' +
      '  <span class="cmd">stats</span>      关键数据\n' +
      '  <span class="cmd">skills</span>     能力方向\n' +
      '  <span class="cmd">contact</span>    联系方式\n' +
      '  <span class="cmd">cases</span>      案例列表\n' +
      '  <span class="cmd">date</span>       当前时间\n' +
      '  <span class="cmd">clear</span>      清屏\n' +
      '  <span class="cmd">exit</span>       退出终端',
    whoami: '<span class="hi">李华 / LI HUA</span>\n' +
      '增长运营 × AI 产品化\n' +
      '<span class="dim">跨境出海 · 内容矩阵 · 流程产品化</span>',
    stats: '<span class="cmd">$</span> xxx    累计订单转化\n' +
      '<span class="cmd">xx</span> 平台      社媒矩阵覆盖\n' +
      '<span class="cmd">xx–xx%</span>      平均效率提升\n' +
      '<span class="cmd">xx+</span> 页面     工具功能页面\n' +
      '<span class="dim">（以上为脱敏占位数据）</span>',
    skills: '增长与出海 · 内容与社媒\n投放与广告 · 数据与供应链\nAI 产品 · 流程与效率',
    contact: '<span class="dim">邮箱</span>  xxx@xxx.com\n' +
      '<span class="dim">仓库</span>  github.com/xxx\n' +
      '<span class="dim">常驻</span>  xxx / 远程',
    cases: '<span class="cmd">01</span>  Cross-border Growth\n' +
      '<span class="cmd">02</span>  xxx（运营管理桌面客户端）',
    date: null,
    clear: '__CLEAR__',
    exit: '__EXIT__'
  };

  function termWrite(html, cls) {
    if (!termBody) return;
    var line = document.createElement('div');
    if (cls) line.className = cls;
    line.innerHTML = html;
    termBody.appendChild(line);
    termBody.scrollTop = termBody.scrollHeight;
  }

  function openTerminal() {
    if (!term || openTerm) return;
    openTerm = true;
    term.hidden = false;
    termBody.innerHTML = '';
    termWrite('<span class="dim">// 欢迎。这是李华作品集的隐藏终端。</span>');
    termWrite('<span class="dim">输入 </span><span class="cmd">help</span><span class="dim"> 查看可用命令。</span>');
    if (termInput) setTimeout(function () { termInput.focus(); }, 60);
  }

  function closeTerminal() {
    if (!term || !openTerm) return;
    openTerm = false;
    term.hidden = true;
  }

  if (termClose) termClose.addEventListener('click', closeTerminal);
  if (term) {
    term.addEventListener('click', function (e) {
      if (e.target === term) closeTerminal();
    });
  }
  if (hudMeta) {
    hudMeta.addEventListener('click', openTerminal);
    hudMeta.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTerminal(); }
    });
  }

  if (termInput) {
    termInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var value = termInput.value.trim().toLowerCase();
        termInput.value = '';
        if (!value) return;
        termWrite('<span class="ok">➜ ~</span> <span class="cmd">' + value + '</span>');
        if (value === 'clear' || value === 'exit') {
          termBody.innerHTML = '';
          if (value === 'exit') { closeTerminal(); return; }
          return;
        }
        if (value === 'date') {
          termWrite('<span class="dim">' + new Date().toString() + '</span>');
          return;
        }
        if (COMMANDS[value]) {
          termWrite(COMMANDS[value]);
        } else {
          termWrite('<span class="cmd">zsh: command not found: ' + value + '</span>');
        }
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === '`' && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
      e.preventDefault();
      openTerm ? closeTerminal() : openTerminal();
    }
    if (e.key === 'Escape' && openTerm) closeTerminal();
  });

  /* ---------- 11. 平滑滚动偏移（锚点不贴顶） ---------- */
  document.addEventListener('click', function (e) {
    var anchor = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!anchor) return;
    var id = anchor.getAttribute('href');
    if (!id || id === '#') return;
    var target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    var top = target.getBoundingClientRect().top + window.scrollY - 76;
    window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });
})();
