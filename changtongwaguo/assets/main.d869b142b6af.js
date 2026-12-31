
(function () {
  'use strict';

  /* 1. 移动端导航折叠 */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  navToggle.addEventListener('click', function () {
    var open = siteNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  siteNav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A' && window.innerWidth < 1024) {
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });

  /* 2. 搜索 + 标签筛选 */
  var searchInput = document.getElementById('searchInput');
  var cardGrid = document.getElementById('cardGrid');
  var cards = Array.prototype.slice.call(cardGrid.querySelectorAll('.card'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var visibleCount = document.getElementById('visibleCount');
  var emptyTip = document.getElementById('emptyTip');
  var activeFilter = 'all';

  function applyFilter() {
    var q = searchInput.value.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (card) {
      var catOk = activeFilter === 'all' || card.getAttribute('data-cat') === activeFilter;
      var text = (card.getAttribute('data-text') || '') + ' ' + card.textContent;
      var textOk = q === '' || text.toLowerCase().indexOf(q) !== -1;
      var show = catOk && textOk;
      card.style.display = show ? '' : 'none';
      if (show) shown++;
    });
    visibleCount.textContent = String(shown);
    emptyTip.classList.toggle('show', shown === 0);
  }

  searchInput.addEventListener('input', applyFilter);

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      activeFilter = chip.getAttribute('data-filter');
      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
      applyFilter();
    });
  });

  /* 3. 点赞数字变化 */
  document.querySelectorAll('.like-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var pressed = btn.getAttribute('aria-pressed') === 'true';
      var numEl = btn.querySelector('.num');
      var base = parseInt(btn.getAttribute('data-count'), 10) || 0;
      var current = parseInt(numEl.textContent, 10) || base;
      var next = pressed ? Math.max(0, current - 1) : current + 1;
      numEl.textContent = String(next);
      btn.setAttribute('aria-pressed', pressed ? 'false' : 'true');
    });
  });

  /* 4. 收藏状态切换 */
  var favBtn = document.getElementById('favBtn');
  var favText = document.getElementById('favText');
  favBtn.addEventListener('click', function () {
    var pressed = favBtn.getAttribute('aria-pressed') === 'true';
    favBtn.setAttribute('aria-pressed', pressed ? 'false' : 'true');
    favText.textContent = pressed ? '未收藏' : '已收藏';
    showToast(pressed ? '已取消收藏' : '已收藏本专题');
  });

  /* 5. 复制链接 Toast */
  var copyBtn = document.getElementById('copyBtn');
  copyBtn.addEventListener('click', function () {
    var url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        showToast('链接已复制到剪贴板');
      }, function () {
        showToast('复制失败，请手动复制地址栏链接');
      });
    } else {
      showToast('当前浏览器不支持自动复制，请手动复制地址栏链接');
    }
  });

  /* 6. Toast */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2200);
  }

  /* 7. FAQ 展开折叠 */
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      panel.classList.toggle('open', !expanded);
    });
  });

  /* 8. 反馈弹窗 */
  var reportBtn = document.getElementById('reportBtn');
  var reportModal = document.getElementById('reportModal');
  var reportCancel = document.getElementById('reportCancel');
  var reportSubmit = document.getElementById('reportSubmit');
  var reportInput = document.getElementById('reportInput');

  function openModal() {
    reportModal.classList.add('show');
    reportInput.focus();
  }
  function closeModal() {
    reportModal.classList.remove('show');
    reportBtn.focus();
  }
  reportBtn.addEventListener('click', openModal);
  reportCancel.addEventListener('click', closeModal);
  reportSubmit.addEventListener('click', function () {
    var text = reportInput.value.trim();
    closeModal();
    reportInput.value = '';
    showToast(text ? '反馈已记录，感谢你的说明' : '请先填写问题说明再提交');
  });
  reportModal.addEventListener('click', function (e) {
    if (e.target === reportModal) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && reportModal.classList.contains('show')) closeModal();
  });

  /* 9. 回到顶部 */
  var toTop = document.getElementById('toTop');
  window.addEventListener('scroll', function () {
    toTop.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* 10. 导航当前项高亮 */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('#siteNav a'));
  var sections = navLinks.map(function (a) {
    var id = a.getAttribute('href');
    return id && id.charAt(0) === '#' ? document.querySelector(id) : null;
  });

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (a) {
            var href = a.getAttribute('href');
            if (href === '#' + entry.target.id) {
              a.setAttribute('aria-current', 'true');
            } else {
              a.removeAttribute('aria-current');
            }
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (s) { if (s) observer.observe(s); });
  }

  applyFilter();
})();
