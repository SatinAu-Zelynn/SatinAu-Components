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

/* 非阻塞异步加载 SatinAu 字体样式表（以个人网站 common.js 为基准） */
(function initSatinAuAsyncFonts() {
  if (window.__satinAuFontsInitialized) return;
  window.__satinAuFontsInitialized = true;

  function appendAsyncStylesheet(href, id, fallbackHref) {
    if (!href || (id && document.getElementById(id))) return;
    const link = document.createElement('link');
    if (id) link.id = id;
    link.rel = 'stylesheet';
    link.href = href;
    link.media = 'print';
    link.onload = () => { link.media = 'all'; };
    if (fallbackHref) {
      link.onerror = () => {
        link.onerror = null;
        link.href = fallbackHref;
      };
    }
    (document.head || document.documentElement).appendChild(link);
  }

  const runAfterLoad = typeof window.runAfterPageLoad === 'function'
    ? window.runAfterPageLoad
    : function (task, delayMs = 0) {
        if (typeof task !== 'function') return;
        const schedule = () => {
          const run = () => {
            if (typeof window.requestIdleCallback === 'function') {
              window.requestIdleCallback(() => task(), { timeout: 2000 });
            } else {
              setTimeout(task, 0);
            }
          };
          if (delayMs > 0) setTimeout(run, delayMs);
          else run();
        };
        if (document.readyState === 'complete') {
          schedule();
        } else {
          window.addEventListener('load', schedule, { once: true });
        }
      };

  const loadDomesticFonts = () => {
    const cfHref = typeof window.getCdnUrl === 'function'
      ? window.getCdnUrl('/fonts/cf.css')
      : 'https://cdn-cf.satinau.cn/fonts/cf.css';
    const fallbackHref = cfHref.includes('cdn-eo.satinau.cn')
      ? 'https://cdn-cf.satinau.cn/fonts/cf.css'
      : 'https://cdn-eo.satinau.cn/fonts/cf.css';
    appendAsyncStylesheet(cfHref, 'font-cf-css', fallbackHref);
    appendAsyncStylesheet(
      'https://font.sec.miui.com/font/css?family=MiSans:200,300,400,450,500,600,650,700:Chinese_Simplify,Latin&display=swap',
      'font-misans-css'
    );
  };

  const loadGoogleFonts = () => {
    appendAsyncStylesheet(
      'https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght,ROND@6..144,1..1000,0..100&display=swap',
      'font-gs-flex-css'
    );
    appendAsyncStylesheet(
      'https://fonts.googleapis.com/css2?family=Google+Sans+Code:ital,wght@0,300..800;1,300..800&display=swap',
      'font-gs-code-css'
    );
    appendAsyncStylesheet(
      'https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@200..900&display=swap',
      'font-noto-serif-css'
    );
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadDomesticFonts, { once: true });
  } else {
    loadDomesticFonts();
  }
  runAfterLoad(loadGoogleFonts, 200);
})();
