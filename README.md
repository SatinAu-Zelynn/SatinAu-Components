# SatinAu-Components

缎金 SatinAu 前端项目公用组件与设计令牌库，**以个人网站（`SatinAu-Website`）为唯一视觉与交互基准**。

## 使用方式

在相关前端项目中通过 Git Submodule 引入：

```bash
git submodule add https://github.com/SatinAu-Zelynn/SatinAu-Components.git components
```

## 目录结构

### 样式 (`css/`)
- `tokens.css` — `:root` 设计令牌、明暗模式 `color-scheme`、字体族与可变字体参数、Logo 明暗切换、全局滚动条与文字选中样式
- `background.css` — 流光动态色块背景（`.color-bg` / `.color-bg-1..4` 及关键帧动画），支持通过 `--color-bg-size` / `--color-bg-blur` / `--color-bg-opacity` / `--color-bg-z-index` 按需微调，默认与个人网站完全一致
- `card.css` — 液态玻璃卡片（`.contact-card` / `.contact-wrapper` / `.lang-wrapper` / `.setting-item` / `.setting-item-group`）
- `toast.css` — iOS 风格 Toast 提示（`.toast`）
- `modal.css` — 通用遮罩与模态框（`.overlay` / `.modal` / `.ios-alert`）
- `switch.css` — iOS 风格拨动开关（`.toggle-switch` / `.switch-slider`）
- `theme-selector.css` — 主题色选择器（`.theme-selector-wrapper` / `.color-swatch`）
- `button.css` — 公用操作按钮（`.help-action-btn`）
- `segmented.css` — 统一分段控制器（`.segmented-control` / `.segment-glider` / `.large`）
- `index.css` — 汇总入口，按基准层叠顺序 `@import` 上述样式

### 脚本 (`js/`)
- `compat.js` — 纯 ES5 浏览器基线检测（`window.SatinAuCompat`）
- `fonts-loader.js` — 非阻塞异步字体加载（`cf.css` 双线回退、`MiSans`、`Google Sans Flex`、`Google Sans Code`、`Noto Serif SC`）
- `toast.js` — Toast 队列与动画调度（`window.showToast` / `window.dismissCurrentToast` / `window.clearToastTimers`）
- `segmented.js` — 分段控制器滑块初始化与自适应（`window.initSegmentedControls`）

## 维护原则
- 所有基础视觉、动画曲线、圆角与间距**严格以 `SatinAu-Website` 为准**。
- 各业务项目独有组件（如 `SatinAu-Support` 顶部导航栏、`SatinAu-Account` 扫码与粒子云、`17PLUS` 名单编辑器等）保留在各自仓库中。
- 变更组件后，先提交并推送 `SatinAu-Components`，再在各引用仓库中更新 submodule 指针。
