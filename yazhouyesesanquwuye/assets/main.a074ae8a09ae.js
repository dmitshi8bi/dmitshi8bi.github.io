
(function(){
  "use strict";

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2000);
  }

  /* ---------- Mobile nav ---------- */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  navToggle.addEventListener('click', function(){
    var expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    siteNav.classList.toggle('open', !expanded);
  });
  siteNav.addEventListener('click', function(e){
    if(e.target.tagName === 'A' && window.innerWidth < 1024){
      navToggle.setAttribute('aria-expanded','false');
      siteNav.classList.remove('open');
    }
  });

  /* ---------- Filter + search ---------- */
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cardGrid .card'));
  var tagBtns = Array.prototype.slice.call(document.querySelectorAll('.tag-btn'));
  var searchInput = document.getElementById('searchInput');
  var searchClear = document.getElementById('searchClear');
  var emptyTip = document.getElementById('emptyTip');
  var activeFilter = 'all';

  function applyFilter(){
    var q = (searchInput.value || '').trim().toLowerCase();
    var visible = 0;
    cards.forEach(function(card){
      var cat = card.getAttribute('data-cat') || '';
      var kw = (card.getAttribute('data-keywords') || '') + ' ' + card.textContent;
      var catOk = (activeFilter === 'all') || cat.indexOf(activeFilter) !== -1;
      var qOk = (!q) || kw.toLowerCase().indexOf(q) !== -1;
      var show = catOk && qOk;
      card.style.display = show ? '' : 'none';
      if(show) visible++;
    });
    emptyTip.style.display = visible === 0 ? 'block' : 'none';
  }

  tagBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      tagBtns.forEach(function(b){ b.classList.remove('active'); });
      btn.classList.add('active');
      activeFilter = btn.getAttribute('data-filter');
      applyFilter();
    });
  });

  searchInput.addEventListener('input', applyFilter);
  searchClear.addEventListener('click', function(){
    searchInput.value = '';
    applyFilter();
    searchInput.focus();
  });

  /* ---------- Like / Save ---------- */
  document.querySelectorAll('.like-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var numEl = btn.querySelector('.num');
      var liked = btn.classList.toggle('liked');
      var base = parseInt(btn.getAttribute('data-count'), 10) || 0;
      var current = parseInt(numEl.textContent, 10) || base;
      numEl.textContent = String(liked ? base + 1 : base);
      toast(liked ? '已标记为有用，感谢反馈' : '已取消有用标记');
    });
  });

  document.querySelectorAll('.save-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var saved = btn.classList.toggle('saved');
      btn.setAttribute('aria-pressed', String(saved));
      btn.textContent = saved ? '已收藏' : '收藏';
      toast(saved ? '已收藏该线路，可再次点击取消' : '已取消收藏');
    });
  });

  /* ---------- FAQ ---------- */
  document.querySelectorAll('.faq-q').forEach(function(q){
    q.addEventListener('click', function(){
      var item = q.parentElement;
      var panel = q.nextElementSibling;
      var open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', String(open));
      panel.style.maxHeight = open ? (panel.scrollHeight + 'px') : '0px';
    });
  });

  /* ---------- Copy link ---------- */
  document.getElementById('copyLink').addEventListener('click', function(){
    var url = window.location.href;
    function done(){ toast('本页链接已复制到剪贴板'); }
    function fail(){ toast('复制失败，请手动复制地址栏链接'); }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(done).catch(fail);
    } else {
      try{
        var ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? done() : fail();
      }catch(e){ fail(); }
    }
  });

  /* ---------- Modal ---------- */
  var modal = document.getElementById('submitModal');
  var lastFocus = null;
  function openModal(){
    lastFocus = document.activeElement;
    modal.classList.add('open');
    var first = modal.querySelector('[data-close-modal]');
    if(first) first.focus();
  }
  function closeModal(){
    modal.classList.remove('open');
    if(lastFocus) lastFocus.focus();
  }
  document.getElementById('openSubmit').addEventListener('click', openModal);
  modal.querySelectorAll('[data-close-modal]').forEach(function(b){
    b.addEventListener('click', closeModal);
  });
  modal.addEventListener('click', function(e){
    if(e.target === modal) closeModal();
  });
  document.getElementById('sendSubmit').addEventListener('click', function(){
    closeModal();
    toast('建议已记录，我们会按分区整理后更新线路');
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  /* ---------- Back to top ---------- */
  var toTop = document.getElementById('toTop');
  function onScroll(){
    if(window.scrollY > 420){ toTop.classList.add('show'); }
    else { toTop.classList.remove('show'); }
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  toTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });
})();
