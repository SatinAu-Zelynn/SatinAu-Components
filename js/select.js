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

/* 统一类液态玻璃菜单动画与下拉选择组件（100% 源自 SatinAu 个人网站 GlobalMenu.js） */
(function () {
  const OPEN_DURATION = 420;
  const FADE_DURATION = 160;
  const CLOSE_DURATION = 180;
  const CLOSE_EASING = 'cubic-bezier(0.4, 0, 1, 1)';

  let cachedSpringEasing = null;

  function buildSpringEasing() {
    if (cachedSpringEasing) return cachedSpringEasing;
    if (
      typeof CSS === 'undefined' ||
      typeof CSS.supports !== 'function' ||
      !CSS.supports('transition-timing-function', 'linear(0, 1)')
    ) {
      cachedSpringEasing = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
      return cachedSpringEasing;
    }

    const mass = 1;
    const stiffness = 320;
    const damping = 22;
    const durationSec = 0.42;
    const omega0 = Math.sqrt(stiffness / mass);
    const zeta = damping / (2 * Math.sqrt(stiffness * mass));
    const omegaD = omega0 * Math.sqrt(Math.max(0.0001, 1 - zeta * zeta));
    const samples = 60;
    const points = [];

    for (let i = 0; i < samples; i++) {
      if (i === 0) {
        points.push('0');
        continue;
      }
      if (i === samples - 1) {
        points.push('1');
        continue;
      }
      const t = (i / (samples - 1)) * durationSec;
      const decay = Math.exp(-zeta * omega0 * t);
      const val = 1 - decay * (Math.cos(omegaD * t) + ((zeta * omega0) / omegaD) * Math.sin(omegaD * t));
      points.push(val.toFixed(4));
    }

    cachedSpringEasing = `linear(${points.join(', ')})`;
    return cachedSpringEasing;
  }

  function isMotionDisabled() {
    return (
      document.documentElement.classList.contains('disable-animation') ||
      document.documentElement.classList.contains('plus-disable-anim') ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
      (typeof window.getPerformanceTier === 'function' &&
        window.getPerformanceTier() === 'efficiency' &&
        typeof window.getSiteMode === 'function' &&
        window.getSiteMode() === 'performance')
    );
  }

  function cancelAnimations(el) {
    if (!el || typeof el.getAnimations !== 'function') return;
    el.getAnimations().forEach((anim) => {
      try { anim.cancel(); } catch (e) {}
    });
  }

  function resetInlineVisuals(el) {
    if (!el) return;
    el.style.height = '';
    el.style.opacity = '';
    el.style.transform = '';
    el.style.filter = '';
    el.style.overflowY = '';
  }

  function measureFirstRowHeight(el, targetHeight, fallback = 52) {
    const firstItem = el && el.querySelector('.custom-option, .global-menu-item, .global-menu-header');
    const measured = firstItem ? firstItem.offsetHeight + 12 : fallback;
    return Math.min(targetHeight, Math.max(36, measured));
  }

  function preventScrollThrough(el) {
    if (!el || el.dataset.satinScrollGuard === 'true') return;
    el.dataset.satinScrollGuard = 'true';

    el.addEventListener('touchmove', (e) => {
      e.stopPropagation();
      if (el.scrollHeight <= el.clientHeight + 1) {
        e.preventDefault();
      }
    }, { passive: false });

    el.addEventListener('wheel', (e) => {
      e.stopPropagation();
      if (el.scrollHeight <= el.clientHeight + 1) {
        e.preventDefault();
      }
    }, { passive: false });
  }

  /**
   * 动态锚点弹性展开动画（与个人网站 GlobalMenu.animateOpen 完全一致）
   */
  function animateOpen(el, {
    rawHeight = null,
    maxAllowedHeight = null,
    direction = 'down',
    originX = null,
    onSettle = null
  } = {}) {
    if (!el) return { anim: null, fadeAnim: null, timer: null, cancel() {} };
    cancelAnimations(el);

    const measuredRaw = Number.isFinite(rawHeight) ? rawHeight : el.scrollHeight;
    const maxH = Number.isFinite(maxAllowedHeight) ? maxAllowedHeight : Math.max(120, window.innerHeight - 24);
    const targetHeight = Math.min(measuredRaw, maxH);
    const expandDir = direction === 'up' || direction === 'center' ? direction : 'down';

    const width = el.offsetWidth || 1;
    const originXStr = Number.isFinite(originX)
      ? `${Math.max(0, Math.min(100, (originX / width) * 100)).toFixed(2)}%`
      : (el.dataset.originX || '50%');
    const originYStr = expandDir === 'up' ? '100%' : (expandDir === 'center' ? '50%' : '0%');
    el.style.transformOrigin = `${originXStr} ${originYStr}`;
    el.dataset.expandDir = expandDir;
    el.dataset.originX = originXStr;

    const settle = () => {
      if (typeof onSettle === 'function') {
        onSettle({ rawHeight: measuredRaw, maxAllowedHeight: maxH, targetHeight, direction: el.dataset.expandDir });
      } else if (measuredRaw > maxH) {
        el.style.height = `${targetHeight}px`;
        el.style.overflowY = 'auto';
      } else {
        el.style.height = 'auto';
        el.style.overflowY = '';
      }
    };

    if (isMotionDisabled() || typeof el.animate !== 'function') {
      settle();
      return { anim: null, fadeAnim: null, timer: null, cancel() {} };
    }

    const rowH = measureFirstRowHeight(el, targetHeight);
    const cs = window.getComputedStyle(el);
    const isBottomPinned = cs.bottom !== 'auto' && cs.top === 'auto';
    const isCenterPinned = cs.top !== 'auto' && cs.bottom !== 'auto';
    let startShiftY = 0;
    if (expandDir === 'up' && !isBottomPinned) {
      startShiftY = targetHeight - rowH;
    } else if (expandDir === 'center' && !isCenterPinned) {
      startShiftY = (targetHeight - rowH) / 2;
    }

    el.style.overflowY = 'hidden';
    el.style.height = `${targetHeight}px`;

    let anim = null;
    let fadeAnim = null;
    let timer = null;
    let settled = false;

    const runSettle = () => {
      if (settled) return;
      settled = true;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      settle();
    };

    try {
      anim = el.animate(
        [
          { transform: `translate3d(0, ${startShiftY}px, 0) scale(0.55)`, height: `${rowH}px` },
          { transform: 'translate3d(0, 0, 0) scale(1)', height: `${targetHeight}px` }
        ],
        {
          duration: OPEN_DURATION,
          easing: buildSpringEasing(),
          fill: 'none'
        }
      );
      fadeAnim = el.animate(
        [
          { opacity: 0 },
          { opacity: 1 }
        ],
        {
          duration: FADE_DURATION,
          easing: 'ease-out',
          fill: 'none'
        }
      );
      anim.onfinish = runSettle;
      timer = setTimeout(runSettle, OPEN_DURATION + 20);
    } catch (e) {
      runSettle();
    }

    return {
      anim,
      fadeAnim,
      timer,
      cancel() {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        if (anim) { try { anim.cancel(); } catch (e) {} }
        if (fadeAnim) { try { fadeAnim.cancel(); } catch (e) {} }
      }
    };
  }

  /**
   * 模糊缩放收起动画（与个人网站 GlobalMenu.animateClose 完全一致）
   */
  function animateClose(el, { onFinish = null, immediate = false } = {}) {
    if (!el) {
      if (typeof onFinish === 'function') onFinish();
      return { anim: null, timer: null, cancel() {} };
    }
    cancelAnimations(el);

    let finished = false;
    let timer = null;
    let anim = null;

    const finish = () => {
      if (finished) return;
      finished = true;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (typeof onFinish === 'function') onFinish();
    };

    if (immediate || isMotionDisabled() || typeof el.animate !== 'function') {
      finish();
      return { anim: null, timer: null, cancel() {} };
    }

    const expandDir = el.dataset.expandDir || 'down';
    const originXStr = el.dataset.originX || '50%';
    const originYStr = expandDir === 'up' ? '100%' : (expandDir === 'center' ? '50%' : '0%');
    el.style.transformOrigin = `${originXStr} ${originYStr}`;

    el.style.height = `${el.offsetHeight}px`;
    el.style.overflowY = 'hidden';

    try {
      anim = el.animate(
        [
          { opacity: 1, filter: 'blur(0px)', transform: 'translate3d(0, 0, 0) scale(1)' },
          { opacity: 0, filter: 'blur(10px)', transform: 'translate3d(0, 0, 0) scale(0.92)' }
        ],
        {
          duration: CLOSE_DURATION,
          easing: CLOSE_EASING,
          fill: 'forwards'
        }
      );
      anim.onfinish = finish;
      timer = setTimeout(finish, CLOSE_DURATION + 80);
    } catch (e) {
      timer = setTimeout(finish, CLOSE_DURATION + 20);
    }

    return {
      anim,
      timer,
      cancel() {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        if (anim) { try { anim.cancel(); } catch (e) {} }
      }
    };
  }

  window.SatinMenuAnim = {
    OPEN_DURATION,
    FADE_DURATION,
    CLOSE_DURATION,
    CLOSE_EASING,
    isMotionDisabled,
    buildSpringEasing,
    cancelAnimations,
    resetInlineVisuals,
    measureFirstRowHeight,
    preventScrollThrough,
    animateOpen,
    animateClose
  };

  // 若个人网站已加载 GlobalMenu，则由 GlobalMenu 接管全局菜单与右键/手柄联动
  if (typeof window.initCustomSelect === 'function') return;

  let activeSelect = null;

  function closeActiveCustomSelect(immediate = false) {
    if (activeSelect) {
      activeSelect.close(immediate);
      return true;
    }
    return false;
  }

  function initCustomSelect(wrapper, storageKey, callback, initialValue = null) {
    if (!wrapper || wrapper.dataset.customSelectInit === 'true') return;

    const trigger = wrapper.querySelector('.custom-select-trigger');
    const triggerText = wrapper.querySelector('.selected-value') || wrapper.querySelector('.select-label');
    const optionsContainer = wrapper.querySelector('.custom-options');
    const options = Array.from(wrapper.querySelectorAll('.custom-option'));
    if (!trigger || !triggerText || !optionsContainer) return;

    wrapper.dataset.customSelectInit = 'true';

    let arrowEl = trigger.querySelector('.arrow');
    if (!arrowEl) {
      arrowEl = document.createElement('div');
      arrowEl.className = 'arrow';
      trigger.appendChild(arrowEl);
    }
    arrowEl.setAttribute('aria-hidden', 'true');
    if (!arrowEl.querySelector('.select-chevron-icon')) {
      arrowEl.innerHTML = '<svg class="select-chevron-icon" viewBox="0 0 12 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6L6 3L9 6"/><path d="M3 10L6 13L9 10"/></svg>';
    }

    const getOptionLabel = (opt) => {
      const labelEl = opt.querySelector('.custom-option-label') || opt.querySelector('.option-label');
      return (labelEl ? labelEl.textContent : opt.textContent).trim();
    };

    options.forEach((opt) => {
      if (!opt.querySelector('.custom-option-label')) {
        const labelText = getOptionLabel(opt);
        const labelSpan = document.createElement('span');
        labelSpan.className = 'custom-option-label';
        labelSpan.textContent = labelText;
        opt.textContent = '';
        opt.appendChild(labelSpan);
      }
      if (!opt.querySelector('.select-check-icon')) {
        const checkSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        checkSvg.setAttribute('class', 'select-check-icon');
        checkSvg.setAttribute('aria-hidden', 'true');
        checkSvg.setAttribute('viewBox', '0 0 16 16');
        checkSvg.setAttribute('fill', 'none');
        checkSvg.setAttribute('stroke', 'currentColor');
        checkSvg.setAttribute('stroke-width', '2.3');
        checkSvg.setAttribute('stroke-linecap', 'round');
        checkSvg.setAttribute('stroke-linejoin', 'round');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M3.5 8.5L6.5 11.5L12.5 4.5');
        checkSvg.appendChild(path);
        opt.appendChild(checkSvg);
      }
      opt.setAttribute('role', 'option');
      opt.setAttribute('tabindex', '-1');
    });

    trigger.setAttribute('role', 'button');
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    optionsContainer.setAttribute('role', 'listbox');

    const savedValue = storageKey ? localStorage.getItem(storageKey) : initialValue;
    let found = false;
    options.forEach((opt) => {
      if (savedValue !== null && savedValue !== undefined && String(opt.dataset.value) === String(savedValue)) {
        opt.classList.add('selected');
        opt.setAttribute('aria-selected', 'true');
        triggerText.textContent = getOptionLabel(opt);
        found = true;
      } else if (!savedValue) {
        opt.setAttribute('aria-selected', opt.classList.contains('selected') ? 'true' : 'false');
      } else {
        opt.classList.remove('selected');
        opt.setAttribute('aria-selected', 'false');
      }
    });

    if (!found && !savedValue) {
      const defaultSel = wrapper.querySelector('.custom-option.selected') || options[0];
      if (defaultSel) {
        defaultSel.classList.add('selected');
        defaultSel.setAttribute('aria-selected', 'true');
        triggerText.textContent = getOptionLabel(defaultSel);
      }
    }

    let selectTimer = null;
    let openAnimCtrl = null;
    let closeAnimCtrl = null;
    let isClosing = false;

    const cancelAnims = () => {
      if (openAnimCtrl) { openAnimCtrl.cancel(); openAnimCtrl = null; }
      if (closeAnimCtrl) { closeAnimCtrl.cancel(); closeAnimCtrl = null; }
      cancelAnimations(optionsContainer);
    };

    const clearTimers = () => {
      clearTimeout(selectTimer);
      selectTimer = null;
    };

    const finalizeClose = () => {
      clearTimers();
      cancelAnims();
      isClosing = false;
      optionsContainer.classList.remove('is-portal', 'is-open', 'is-closing', 'global-menu-panel');
      resetInlineVisuals(optionsContainer);
      optionsContainer.style.left = '';
      optionsContainer.style.top = '';
      optionsContainer.style.transformOrigin = '';
      delete optionsContainer.dataset.expandDir;
      delete optionsContainer.dataset.originX;
      options.forEach((o) => o.classList.remove('is-selecting'));

      if (wrapper.isConnected) {
        wrapper.appendChild(optionsContainer);
      } else {
        optionsContainer.remove();
      }
    };

    const closeSelect = (immediate = false) => {
      clearTimers();
      cancelAnims();
      wrapper.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
      if (activeSelect === controller) {
        activeSelect = null;
      }
      if (optionsContainer.parentNode !== document.body) {
        return;
      }
      if (immediate || isMotionDisabled()) {
        finalizeClose();
        return;
      }
      isClosing = true;
      optionsContainer.classList.remove('is-open');
      optionsContainer.classList.add('is-closing');
      closeAnimCtrl = animateClose(optionsContainer, { onFinish: finalizeClose });
    };

    const openSelect = () => {
      clearTimers();
      cancelAnims();
      isClosing = false;

      if (activeSelect && activeSelect !== controller) {
        activeSelect.close(true);
      }
      controller.openedAt = performance.now();
      activeSelect = controller;

      optionsContainer.classList.remove('is-closing', 'is-open');
      resetInlineVisuals(optionsContainer);
      optionsContainer.style.height = 'auto';
      optionsContainer.style.overflowY = 'hidden';
      optionsContainer.classList.add('global-menu-panel', 'is-portal');
      document.body.appendChild(optionsContainer);

      wrapper.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');

      const triggerRect = trigger.getBoundingClientRect();
      const rawHeight = optionsContainer.scrollHeight;
      const maxAllowedHeight = Math.max(120, window.innerHeight - 24);
      const targetHeight = Math.min(rawHeight, maxAllowedHeight);
      const targetWidth = optionsContainer.offsetWidth;

      const left = Math.min(
        window.innerWidth - 12 - targetWidth,
        Math.max(12, triggerRect.right + 6 - targetWidth)
      );

      let top = triggerRect.top - 6;
      let expandDir = 'down';
      if (top + targetHeight > window.innerHeight - 12) {
        top = Math.max(12, window.innerHeight - 12 - targetHeight);
        const triggerMidY = triggerRect.top + triggerRect.height / 2;
        if (triggerMidY - top > targetHeight / 2) {
          expandDir = 'up';
        }
      }

      const originX = Math.max(16, Math.min(targetWidth - 16, triggerRect.right - left - 14));
      optionsContainer.style.left = `${left}px`;
      optionsContainer.style.top = `${top}px`;
      optionsContainer.classList.add('is-open');

      openAnimCtrl = animateOpen(optionsContainer, {
        rawHeight,
        maxAllowedHeight,
        direction: expandDir,
        originX,
        onSettle: () => {
          if (!wrapper.classList.contains('open')) return;
          if (rawHeight > maxAllowedHeight) {
            optionsContainer.style.height = `${targetHeight}px`;
            optionsContainer.style.overflowY = 'auto';
          } else {
            optionsContainer.style.height = 'auto';
            optionsContainer.style.overflowY = '';
          }
        }
      });
    };

    const controller = {
      wrapper,
      trigger,
      optionsContainer,
      options,
      openedAt: 0,
      close: closeSelect
    };

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      if (wrapper.classList.contains('open')) {
        closeSelect(false);
      } else {
        openSelect();
      }
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        if (!wrapper.classList.contains('open')) {
          openSelect();
          const focusTarget = optionsContainer.querySelector('.custom-option.selected') || options[0];
          if (focusTarget) focusTarget.focus({ preventScroll: true });
        }
      }
    });

    optionsContainer.addEventListener('click', (e) => e.stopPropagation());
    preventScrollThrough(optionsContainer);

    options.forEach((option) => {
      option.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isClosing) return;

        if (option.classList.contains('selected')) {
          closeSelect(false);
          return;
        }

        options.forEach((opt) => {
          opt.classList.remove('selected', 'is-selecting');
          opt.setAttribute('aria-selected', 'false');
        });
        option.classList.add('selected', 'is-selecting');
        option.setAttribute('aria-selected', 'true');
        triggerText.textContent = getOptionLabel(option);

        const value = option.dataset.value;
        if (storageKey) {
          localStorage.setItem(storageKey, value);
        }
        if (typeof callback === 'function') {
          callback(value, option);
        }

        clearTimers();
        selectTimer = setTimeout(() => {
          closeSelect(false);
        }, 120);
      });
    });
  }

  document.addEventListener('click', (e) => {
    if (!activeSelect) return;
    if (performance.now() - activeSelect.openedAt < 40) return;
    if (activeSelect.optionsContainer.contains(e.target) || activeSelect.wrapper.contains(e.target)) return;
    closeActiveCustomSelect(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeSelect) {
      closeActiveCustomSelect(false);
    }
  });

  window.addEventListener('resize', () => {
    if (activeSelect) closeActiveCustomSelect(true);
  });

  window.initCustomSelect = initCustomSelect;
  window.closeActiveCustomSelect = closeActiveCustomSelect;
})();
