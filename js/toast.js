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

/* Toast 队列与动画调度逻辑（以 SatinAu 个人网站 common.js 为基准，IIFE 隔离避免全局命名冲突） */
(function () {
  if (window.__satinAuToastInitialized) return;
  window.__satinAuToastInitialized = true;

  let toastQueue = [];
  let isToastShowing = false;
  let isToastDismissing = false;
  let toastTimers = [];

  function clearToastTimers() {
    toastTimers.forEach(t => clearTimeout(t));
    toastTimers = [];
  }

  function processToastQueue() {
    if (toastQueue.length === 0) {
      isToastShowing = false;
      isToastDismissing = false;
      return;
    }

    const tip = document.getElementById("toast");
    if (!tip) {
      toastQueue = [];
      isToastShowing = false;
      isToastDismissing = false;
      return;
    }

    isToastShowing = true;
    isToastDismissing = false;
    const item = toastQueue.shift();
    const msg = typeof item === 'object' && item !== null ? item.msg : item;
    const duration = typeof item === 'object' && item !== null && typeof item.duration === 'number' ? item.duration : 1800;

    tip.textContent = msg;
    tip.classList.remove("done");
    void tip.offsetWidth; // 触发回流重绘，确保重新播放进场动画
    tip.classList.add("show");

    toastTimers.push(setTimeout(() => {
      tip.classList.add("done");
    }, 250));

    toastTimers.push(setTimeout(() => {
      dismissCurrentToast();
    }, duration));
  }

  function dismissCurrentToast() {
    if (isToastDismissing) return;
    isToastDismissing = true;
    clearToastTimers();

    const tip = document.getElementById("toast");
    if (!tip) {
      processToastQueue();
      return;
    }

    tip.classList.remove("show", "done");

    // 等待出场过渡动画（对应 CSS 的 0.4s 过渡）结束后播放下一条
    toastTimers.push(setTimeout(() => {
      processToastQueue();
    }, 350));
  }

  function showToast(msg, duration = 1800) {
    toastQueue.push({ msg, duration });
    if (!isToastShowing) {
      processToastQueue();
    } else {
      // 当前已有 Toast 在显示时，立即触发当前 Toast 退场并衔接下一条
      dismissCurrentToast();
    }
  }

  window.clearToastTimers = clearToastTimers;
  window.dismissCurrentToast = dismissCurrentToast;
  window.showToast = showToast;
})();
