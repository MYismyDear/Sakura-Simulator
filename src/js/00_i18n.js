/* =====================================================================
 *  00_i18n · 多语言引擎（English 默认 / 日本語 / 繁體中文 / 简体中文）
 *
 *  · 源码里的中文原文即「键」：
 *      I18N.t('晴朗午后')            → 动态字符串（toast / 提示 / 地图画布…）
 *      静态模板用 data-i18n="键"     → 00a0_i18n_ui.js 的界面文案表
 *  · 繁体中文表由 OpenCC（zh-CN → zh-TW）生成到 00b_i18n_tw.js
 *  · 运行时 DOM 观察器：JS 动态写入的文字节点与 title / aria-label / placeholder
 *    会自动按词典翻译，并记住原文，切换语言时整页即时重译
 *  · 选择保存在 localStorage（键 sakura.lang）；默认英文
 * ===================================================================== */
(function () {
  'use strict';

  var LANGS = ['en', 'ja', 'zh-TW', 'zh-CN'];
  var HTML_LANG = { en: 'en', ja: 'ja', 'zh-TW': 'zh-Hant', 'zh-CN': 'zh-Hans' };
  var STORE_KEY = 'sakura.lang';
  var ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];
  var CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/;

  var lang = 'en';
  try {
    var saved = window.localStorage && localStorage.getItem(STORE_KEY);
    if (saved && LANGS.indexOf(saved) >= 0) lang = saved;
  } catch (e) { /* 隐私模式等无法读写 localStorage 时按默认英文 */ }

  var hooks = [];
  var started = false;

  // ---- 词典访问 ----
  function dict() { return window.I18N_DICT_SRC || null; }
  function dictTw() { return window.I18N_DICT_TW || null; }
  function uiDict() { return window.I18N_UI_SRC || null; }
  function uiZh() { return window.I18N_UI_ZH || null; }
  function uiTw() { return window.I18N_UI_TW || null; }

  // 精确查词：命中返回译文，未收录返回 null
  function translateExact(s) {
    if (lang === 'zh-CN') return s;
    var d = dict();
    var e = d ? d[s] : null;
    if (e) {
      if (lang === 'en') return e[0] || s;
      if (lang === 'ja') return e[1] || e[0] || s;
      if (lang === 'zh-TW') {
        var tw = dictTw();
        var v = tw ? tw[s] : null;
        return v || s;
      }
    }
    if (lang === 'zh-TW') {
      var tw2 = dictTw();
      var v2 = tw2 ? tw2[s] : null;
      if (v2) return v2;
    }
    return null;
  }

  // 片段表：长键优先的贪心匹配（处理「现在是 」+ 时段 + 「 · 」+ 时段 这类拼接句）
  var fragLens = null, fragFirst = null, fragMax = 0;
  var fragCache = {};
  function buildFragIndex() {
    fragLens = {}; fragFirst = {}; fragMax = 0;
    var d = dict(); if (!d) return;
    for (var k in d) {
      if (!Object.prototype.hasOwnProperty.call(d, k)) continue;
      var n = k.length;
      if (n < 2 || n > 400) continue;
      if (!CJK_RE.test(k)) continue;
      fragLens[n] = true;
      fragFirst[k.charAt(0)] = true;
      if (n > fragMax) fragMax = n;
    }
    var arr = [];
    for (var l in fragLens) arr.push(+l);
    arr.sort(function (a, b) { return b - a; });
    fragLens = arr;
  }

  function translateFragments(s) {
    if (!s || lang === 'zh-CN' || !CJK_RE.test(s)) return s;
    var c = fragCache[s];
    if (c !== undefined) return c;
    if (!fragLens) buildFragIndex();
    var out = '', i = 0, n = s.length;
    while (i < n) {
      var hit = null, hitL = 0;
      if (fragFirst[s.charAt(i)]) {
        for (var j = 0; j < fragLens.length; j++) {
          var L = fragLens[j];
          if (L > n - i) continue;
          var sub = s.substr(i, L);
          if (!CJK_RE.test(sub)) continue;
          var tr = translateExact(sub);
          if (tr !== null && tr !== sub) { hit = tr; hitL = L; break; }
        }
      }
      if (hit !== null) { out += hit; i += hitL; }
      else { out += s.charAt(i); i++; }
    }
    fragCache[s] = out;
    return out;
  }

  // 动态字符串翻译（源码中文 → 当前语言；未收录时按片段翻译，仍无则原样返回）
  function t(s) {
    if (s == null) return s;
    s = String(s);
    if (lang === 'zh-CN') return s;
    if (!CJK_RE.test(s)) return s;
    var exact = translateExact(s);
    if (exact !== null) return exact;
    return translateFragments(s);
  }

  // 界面文案（data-i18n 键）
  function uiText(key) {
    if (lang === 'zh-CN') {
      var z = uiZh(); return (z && z[key] != null) ? z[key] : null;
    }
    if (lang === 'zh-TW') {
      var w = uiTw(); return (w && w[key] != null) ? w[key] : null;
    }
    var u = uiDict(); var d = u ? u[key] : null;
    if (!d) return null;
    return lang === 'ja' ? (d[1] || d[0]) : d[0];
  }

  // ---- 静态模板（data-i18n / data-i18n-title / data-i18n-aria / data-i18n-placeholder）----
  var ATTR_BIND = [
    ['title', 'data-i18n-title'],
    ['aria-label', 'data-i18n-aria'],
    ['placeholder', 'data-i18n-placeholder']
  ];

  function applyDom(root) {
    var host = root || document;
    var list = host.querySelectorAll('[data-i18n]');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      var val = uiText(el.getAttribute('data-i18n'));
      if (val == null) continue;
      if (val.indexOf('<') >= 0) el.innerHTML = val;
      else if (el.textContent !== val) el.textContent = val;
    }
    for (var a = 0; a < ATTR_BIND.length; a++) {
      var attr = ATTR_BIND[a][0], bind = ATTR_BIND[a][1];
      var els = host.querySelectorAll('[' + bind + ']');
      for (var j = 0; j < els.length; j++) {
        var v = uiText(els[j].getAttribute(bind));
        if (v == null) continue;
        if (els[j].getAttribute(attr) !== v) els[j].setAttribute(attr, v);
      }
    }
  }

  // ---- 动态 DOM 文字节点 / 属性跟踪 ----
  var trackedText = [];      // 文字节点（保留原文于 __i18nZh）
  var trackedEls = [];       // 带被翻译属性的元素
  var trackedSet = typeof WeakSet !== 'undefined' ? new WeakSet() : null;

  function skipEl(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA' || tag === 'OPTION') return true;
    if (el.hasAttribute('data-i18n') || el.hasAttribute('data-i18n-skip')) return true;
    if (el.id === 'lang-select' || (el.classList && el.classList.contains('lang-pick'))) return true;
    return false;
  }
  function inSkipped(node) {
    var p = node && node.nodeType === 1 ? node : (node ? node.parentNode : null);
    while (p && p.nodeType === 1) {
      if (skipEl(p)) return true;
      p = p.parentNode;
    }
    return false;
  }

  function processTextNode(node) {
    var cur = node.nodeValue;
    if (!cur) return;
    if (node.__i18nLast !== undefined && cur === node.__i18nLast) return; // 我们自己写入的译文
    if (node.__i18nZh === undefined) {
      if (!CJK_RE.test(cur)) return;                 // 纯英文 / 数字 / 符号，无需翻译
      node.__i18nZh = cur;
      if (!trackedSet || !trackedSet.has(node)) {
        if (trackedSet) trackedSet.add(node);
        trackedText.push(node);
      }
    } else {
      node.__i18nZh = cur;                           // JS 改写了内容：以新内容为原文
    }
    var out = t(node.__i18nZh);
    node.__i18nLast = out;
    if (out !== cur) node.nodeValue = out;
  }

  function processAttr(el, attr) {
    if (ATTRS.indexOf(attr) < 0) return;
    var bind = attr === 'title' ? 'data-i18n-title' : (attr === 'aria-label' ? 'data-i18n-aria' : (attr === 'placeholder' ? 'data-i18n-placeholder' : ''));
    if (bind && el.hasAttribute(bind)) return;       // 交给 applyDom
    var cur = el.getAttribute(attr);
    if (cur == null || cur === '') return;
    var src = el.__i18nAttrSrc, last = el.__i18nAttrLast;
    if (last && cur === last[attr]) return;
    if (!src) { src = el.__i18nAttrSrc = {}; last = el.__i18nAttrLast = {}; }
    if (src[attr] === undefined) {
      if (!CJK_RE.test(cur)) return;
      src[attr] = cur;
      if (!trackedSet || !trackedSet.has(el)) {
        if (trackedSet) trackedSet.add(el);
        trackedEls.push(el);
      }
    } else {
      src[attr] = cur;
    }
    var out = t(src[attr]);
    last[attr] = out;
    if (out !== cur) el.setAttribute(attr, out);
  }

  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      if (!inSkipped(node)) processTextNode(node);
      return;
    }
    if (node.nodeType !== 1) return;
    if (inSkipped(node)) return;
    for (var a = 0; a < ATTRS.length; a++) processAttr(node, ATTRS[a]);
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }

  function retranslateAll() {
    // 文字节点
    var alive = [];
    for (var i = 0; i < trackedText.length; i++) {
      var n = trackedText[i];
      if (!n.isConnected) continue;
      alive.push(n);
      if (inSkipped(n)) continue;
      var out = t(n.__i18nZh);
      n.__i18nLast = out;
      if (n.nodeValue !== out) n.nodeValue = out;
    }
    trackedText = alive;
    // 属性
    var aliveEls = [];
    for (var j = 0; j < trackedEls.length; j++) {
      var el = trackedEls[j];
      if (!el.isConnected) continue;
      aliveEls.push(el);
      var src = el.__i18nAttrSrc || {}, last = el.__i18nAttrLast || {};
      for (var a = 0; a < ATTRS.length; a++) {
        var attr = ATTRS[a];
        if (src[attr] === undefined) continue;
        var bind = attr === 'title' ? 'data-i18n-title' : (attr === 'aria-label' ? 'data-i18n-aria' : '');
        if (bind && el.hasAttribute(bind)) continue;
        var v = t(src[attr]);
        last[attr] = v;
        if (el.getAttribute(attr) !== v) el.setAttribute(attr, v);
      }
    }
    trackedEls = aliveEls;
  }

  // ---- 语言切换 ----
  function syncChrome() {
    document.documentElement.lang = HTML_LANG[lang] || 'en';
    var title = uiText('doc.title');
    if (title) document.title = title;
    var sel = document.getElementById('lang-select');
    if (sel && sel.value !== lang) sel.value = lang;
  }

  function setLanguage(code) {
    if (LANGS.indexOf(code) < 0) code = 'en';
    if (code === lang) { syncChrome(); return lang; }
    lang = code;
    fragCache = {};
    try { if (window.localStorage) localStorage.setItem(STORE_KEY, lang); } catch (e) { }
    syncChrome();
    applyDom(document);
    retranslateAll();
    for (var i = 0; i < hooks.length; i++) {
      try { hooks[i](lang); } catch (e) { if (window.console) console.error('[i18n] hook failed', e); }
    }
    try {
      window.dispatchEvent(new CustomEvent('sakura:langchange', { detail: { lang: lang } }));
    } catch (e) { }
    return lang;
  }

  function onChange(fn) {
    if (typeof fn === 'function') hooks.push(fn);
    return fn;
  }

  // ---- 启动 ----
  function init() {
    if (started) return;
    started = true;
    buildFragIndex();
    syncChrome();
    applyDom(document);
    if (document.body) walk(document.body);
    var sel = document.getElementById('lang-select');
    if (sel) {
      sel.value = lang;
      sel.addEventListener('change', function () { setLanguage(sel.value); try { sel.blur(); } catch (e) { } });
    }
    if (window.MutationObserver && document.body) {
      var mo = new MutationObserver(function (records) {
        if (!started) return;
        for (var i = 0; i < records.length; i++) {
          var r = records[i];
          if (r.type === 'childList') {
            for (var j = 0; j < r.addedNodes.length; j++) {
              var n = r.addedNodes[j];
              if (n.parentNode && inSkipped(n)) continue;
              walk(n);
            }
          } else if (r.type === 'characterData') {
            if (r.target && r.target.nodeType === 3 && !inSkipped(r.target)) processTextNode(r.target);
          } else if (r.type === 'attributes') {
            if (r.target && r.target.nodeType === 1 && !skipEl(r.target) && !inSkipped(r.target.parentNode)) processAttr(r.target, r.attributeName);
          }
        }
      });
      mo.observe(document.body, {
        childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: ATTRS
      });
    }
  }

  var I18N = {
    LANGS: LANGS,
    HTML_LANG: HTML_LANG,
    t: t,
    translate: t,
    fragments: translateFragments,
    ui: uiText,
    applyDom: applyDom,
    setLanguage: setLanguage,
    onChange: onChange,
    has: function (s) { var d = dict(); return !!(d && Object.prototype.hasOwnProperty.call(d, s)); },
    getLanguage: function () { return lang; }
  };
  Object.defineProperty(I18N, 'lang', { get: function () { return lang; }, enumerable: true });

  window.I18N = I18N;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
