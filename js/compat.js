/*
  Copyright 2025-2026 缎金SatinAu

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

      http://www.apache.org/licenses/LICENSE-2.0

  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.
*/

/* 浏览器基线与兼容性检测（纯 ES5，以 SatinAu 个人网站 boot.js 为基准） */
(function () {
  if (window.SatinAuCompat) return;

  // 高基线（完整模式，先进现代浏览器）
  var FULL_BASELINE = {
    chrome: 124,
    edge: 124,
    firefox: 124,
    safari: 17.5,
    ios: 17.5,
    opera: 110,
    samsung: 26
  };

  // 中基线（性能模式·效率档，旧版本内核浏览器）
  var PERF_BASELINE = {
    chrome: 80,
    edge: 80,
    firefox: 74,
    safari: 13.1,
    ios: 13.1,
    opera: 67,
    samsung: 13
  };

  function parseVersionNumber(raw) {
    if (!raw) return NaN;
    var parts = String(raw).split(/[._]/);
    var major = parseInt(parts[0], 10);
    var minor = parts.length > 1 ? parseInt(parts[1], 10) : 0;
    if (isNaN(major)) return NaN;
    return major + (isNaN(minor) ? 0 : minor / 10);
  }

  function detectBrowserUA(uaInput) {
    var ua = typeof uaInput === 'string'
      ? uaInput
      : (typeof navigator !== 'undefined' ? (navigator.userAgent || '') : '');
    var browser = { name: 'unknown', version: NaN };
    var m;

    if (/MSIE |Trident\//i.test(ua)) {
      browser = { name: 'ie', version: 11 };
    } else if (/Edge\/\d+/i.test(ua)) {
      m = ua.match(/Edge\/(\d+(?:\.\d+)?)/i);
      browser = { name: 'edge-legacy', version: parseVersionNumber(m && m[1]) };
    } else if (/EdgA?\/\d+/i.test(ua)) {
      m = ua.match(/EdgA?\/(\d+(?:\.\d+)?)/i);
      browser = { name: 'edge', version: parseVersionNumber(m && m[1]) };
    } else if (/OPR\/\d+/i.test(ua)) {
      m = ua.match(/OPR\/(\d+(?:\.\d+)?)/i);
      browser = { name: 'opera', version: parseVersionNumber(m && m[1]) };
    } else if (/SamsungBrowser\/\d+/i.test(ua)) {
      var mChromeSam = ua.match(/Chrome\/(\d+(?:\.\d+)?)/i);
      if (mChromeSam) {
        browser = { name: 'chrome', version: parseVersionNumber(mChromeSam[1]) };
      } else {
        m = ua.match(/SamsungBrowser\/(\d+(?:\.\d+)?)/i);
        browser = { name: 'samsung', version: parseVersionNumber(m && m[1]) };
      }
    } else if (/Firefox\/\d+/i.test(ua)) {
      m = ua.match(/Firefox\/(\d+(?:\.\d+)?)/i);
      browser = { name: 'firefox', version: parseVersionNumber(m && m[1]) };
    } else if (/(iPhone|iPad|iPod).*OS (\d+[._]\d+)/i.test(ua)) {
      var mOs = ua.match(/OS (\d+[._]\d+)/i);
      var mVer = ua.match(/Version\/(\d+(?:\.\d+)?)/i);
      var osVer = parseVersionNumber(mOs && mOs[1]);
      var safVer = parseVersionNumber(mVer && mVer[1]);
      browser = { name: 'ios-safari', version: !isNaN(safVer) ? safVer : osVer };
    } else if (/Chrome\/\d+/i.test(ua)) {
      m = ua.match(/Chrome\/(\d+(?:\.\d+)?)/i);
      browser = { name: 'chrome', version: parseVersionNumber(m && m[1]) };
    } else if (/Version\/(\d+(?:\.\d+)?).*Safari\//i.test(ua)) {
      m = ua.match(/Version\/(\d+(?:\.\d+)?)/i);
      browser = { name: 'safari', version: parseVersionNumber(m && m[1]) };
    }
    return browser;
  }

  function checkUaAgainstBaseline(browser, baseline) {
    if (browser.name === 'ie') return 'ua:ie';
    if (browser.name === 'edge-legacy') return 'ua:edge-legacy';
    var keyMap = {
      'edge': 'edge',
      'opera': 'opera',
      'samsung': 'samsung',
      'firefox': 'firefox',
      'ios-safari': 'ios',
      'chrome': 'chrome',
      'safari': 'safari'
    };
    var floorKey = keyMap[browser.name];
    if (floorKey && !isNaN(browser.version) && browser.version < baseline[floorKey]) {
      return 'ua:' + browser.name + '<' + baseline[floorKey];
    }
    return null;
  }

  function supportsEs2020Syntax() {
    try {
      var fn = new Function('var a={};return a' + '?.b ' + '?? 1;');
      return fn() === 1;
    } catch (e) {
      return false;
    }
  }

  function evaluateBrowserBaselines(uaInput) {
    var browser = detectBrowserUA(uaInput);
    var highReasons = [];
    var midReasons = [];

    var highUaFail = checkUaAgainstBaseline(browser, FULL_BASELINE);
    if (highUaFail) highReasons.push(highUaFail);

    var midUaFail = checkUaAgainstBaseline(browser, PERF_BASELINE);
    if (midUaFail) midReasons.push(midUaFail);

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      var hasCssSupports = !!(window.CSS && typeof window.CSS.supports === 'function');
      if (!hasCssSupports) {
        highReasons.push('feature:css-supports');
        midReasons.push('feature:css-supports');
      } else {
        // 中基线 CSS 特性
        if (!window.CSS.supports('color', 'var(--c)')) midReasons.push('feature:css-vars');
        if (!window.CSS.supports('display', 'flex')) midReasons.push('feature:flexbox');
        if (!window.CSS.supports('display', 'grid')) midReasons.push('feature:css-grid');

        // 高基线 CSS 特性
        if (!window.CSS.supports('color', 'light-dark(#000, #fff)')) highReasons.push('feature:light-dark');
        if (!window.CSS.supports('selector(&)')) highReasons.push('feature:css-nesting');
        if (!window.CSS.supports('selector(:has(*))')) highReasons.push('feature:has-selector');
        if (!window.CSS.supports('color', 'color-mix(in srgb, #000, #fff)')) highReasons.push('feature:color-mix');
        if (!window.CSS.supports('container-type', 'inline-size')) highReasons.push('feature:container-queries');
        if (!window.CSS.supports('height', '1dvh')) highReasons.push('feature:dynamic-viewport');
      }

      if (!('noModule' in document.createElement('script'))) {
        highReasons.push('feature:es-modules');
        midReasons.push('feature:es-modules');
      }
      if (!('customElements' in window)) midReasons.push('feature:customElements');
      if (typeof fetch !== 'function') midReasons.push('feature:fetch');
      if (typeof Promise !== 'function') midReasons.push('feature:promise');
      if (!supportsEs2020Syntax()) midReasons.push('feature:es2020-syntax');

      if (typeof Element === 'undefined' || typeof Element.prototype.replaceChildren !== 'function') {
        highReasons.push('feature:replaceChildren');
      }
      if (
        typeof AbortSignal === 'undefined' ||
        typeof AbortSignal.timeout !== 'function' ||
        typeof AbortSignal.any !== 'function'
      ) {
        highReasons.push('feature:abort-signal');
      }
      if (
        typeof IntersectionObserver !== 'function' ||
        typeof MutationObserver !== 'function' ||
        typeof ResizeObserver !== 'function'
      ) {
        highReasons.push('feature:observers');
      }
    }

    var isBelowMid = midReasons.length > 0;
    var isBelowFull = isBelowMid || highReasons.length > 0;
    var tier = isBelowMid ? 'compat' : (isBelowFull ? 'performance' : 'full');

    return {
      tier: tier,
      isBelowFullBaseline: isBelowFull,
      isBelowMidBaseline: isBelowMid,
      isBelowBaseline: isBelowMid,
      highReasons: highReasons,
      midReasons: midReasons,
      browser: browser,
      baselines: {
        full: FULL_BASELINE,
        performance: PERF_BASELINE
      }
    };
  }

  window.SatinAuCompat = {
    FULL_BASELINE: FULL_BASELINE,
    PERF_BASELINE: PERF_BASELINE,
    detectBrowserUA: detectBrowserUA,
    checkUaAgainstBaseline: checkUaAgainstBaseline,
    supportsEs2020Syntax: supportsEs2020Syntax,
    evaluateBrowserBaselines: evaluateBrowserBaselines
  };
})();
