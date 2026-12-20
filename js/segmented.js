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

/* Segmented Control (分段控制器) 统一逻辑（以 SatinAu 个人网站 common.js 为基准，IIFE 隔离避免全局命名冲突） */
(function () {
  if (window.__satinAuSegmentedInitialized) return;
  window.__satinAuSegmentedInitialized = true;

  function initSegmentedControls() {
    const controls = document.querySelectorAll('.segmented-control');

    controls.forEach(control => {
      // 检查是否已经初始化过滑块，防止重复添加
      let glider = control.querySelector('.segment-glider');
      if (!glider) {
        glider = document.createElement('div');
        glider.classList.add('segment-glider');
        control.prepend(glider);
      }

      const buttons = control.querySelectorAll('button');

      // 移动滑块到指定按钮
      const moveGliderTo = (btn) => {
        if (!btn) return;
        const left = btn.offsetLeft;
        const width = btn.offsetWidth;
        glider.style.width = `${width}px`;
        glider.style.transform = `translateX(${left}px)`;
      };

      // 初始化位置
      const currentActive = control.querySelector('button.active') || buttons[0];
      if (currentActive) {
        currentActive.classList.add('active');
        requestAnimationFrame(() => moveGliderTo(currentActive));
      }

      // 防止重复绑定事件
      if (control.dataset.segmentedInit === 'true') {
        return;
      }
      control.dataset.segmentedInit = 'true';

      // 绑定点击事件
      buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
          buttons.forEach(b => b.classList.remove('active'));
          e.currentTarget.classList.add('active');
          moveGliderTo(e.currentTarget);
        });
      });

      const syncActiveGlider = () => {
        const activeBtn = control.querySelector('button.active');
        if (activeBtn) moveGliderTo(activeBtn);
      };

      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => {
          requestAnimationFrame(syncActiveGlider);
        });
        ro.observe(control);
      }

      window.addEventListener('resize', syncActiveGlider);
    });
  }

  window.initSegmentedControls = initSegmentedControls;

  // 页面加载完成后立即初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSegmentedControls);
  } else {
    initSegmentedControls();
  }
})();
