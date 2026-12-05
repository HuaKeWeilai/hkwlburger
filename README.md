# HKWL Burger

> 零依赖的汉堡按钮：三条横线滑成叉号。纯 CSS 动画，不引入任何图标字体或图标库。
> **v2.0.0**：深浅色自动适配、桌面端可自动隐藏、事件模型重写（不会重复绑定）。

![预览](preview.png)

## 特性

- **零依赖** —— 一个 CSS + 一个 JS，不需要 npm、不需要构建工具
- **纯 CSS 动画** —— 位移与旋转都在 CSS 里，JS 只负责切换 `aria-expanded`
- **无障碍** —— 用 `aria-expanded` 驱动状态，自动切换 `aria-label`，支持 ESC 关闭、关闭后归还焦点
- **深浅自动适配** —— 同时认同 `prefers-color-scheme` 与 `[data-theme="dark"]` 两条通道，深色下自动转浅色线条
- **桌面隐藏** —— 加 `hw-burger--mobile-only`，桌面自动隐藏、900px 以下出现
- **无边框变体** —— `hw-burger--ghost`，纯图标不带描边和底色
- **可缩放** —— 尺寸、线宽、间距、圆角都能用变量改，52px 照样清晰

## 快速开始

把两个文件放进项目：

```
hamburger.css
hamburger.js
```

在 `<head>` 引入样式，页面底部引入脚本：

```html
<link rel="stylesheet" href="hamburger.css">
<script src="hamburger.js"></script>
```

放按钮（用 `data-hw-target` 指向你的菜单）：

```html
<button class="hw-burger" type="button" data-hw-target="#siteMenu">
  <span class="hw-burger__line"></span>
  <span class="hw-burger__line"></span>
  <span class="hw-burger__line"></span>
</button>

<nav id="siteMenu" class="your-menu">
  <a href="/">首页</a>
  <a href="/about">关于</a>
</nav>
```

脚本加载后会自动接管所有 `.hw-burger`：点击切换，展开时给菜单加 `.is-open` 类，菜单要怎么滑出来由你自己的 CSS 决定（`index.html` 里有一个完整例子）。

> 菜单里点击任意链接会自动收起；点击菜单外部、按 ESC、窗口拉宽超过断点也会收起。

想让按钮只在手机上出现：

```html
<button class="hw-burger hw-burger--mobile-only" type="button"
        data-hw-target="#siteMenu" data-hw-breakpoint="900">
  <span class="hw-burger__line"></span>
  <span class="hw-burger__line"></span>
  <span class="hw-burger__line"></span>
</button>
```

`hw-burger--mobile-only` 用 `!important` 压住宿主页面里的 `display:inline-flex!important`——电脑版页头意外露出汉堡，九成是被这条补丁层顶出来的。

展开后脚本只给菜单加一个 `.is-open` 类，弹出层的样式完全归你，`index.html` 里是一个右上角浮层卡片的实现：

![展开态](preview-open.png)

深色主题不需要任何额外配置，线条自动转为浅色：

![深色模式](preview-dark.png)

## 文件结构

```
hkwlburger/
├── hamburger.css      组件样式
├── hamburger.js       状态控制器
├── index.html         演示页
├── preview.png        预览图
├── preview-open.png   展开态截图
├── LICENSE            MIT
└── README.md
```

## 配置项

写在按钮的 `data-*` 属性上：

| 属性 | 说明 | 默认 |
| --- | --- | --- |
| `data-hw-target` | 菜单的 CSS 选择器 | 无（只做按钮动画） |
| `data-hw-breakpoint` | 窗口宽度超过该值自动收起 | `900` |
| `data-hw-lock-scroll` | 展开时锁定页面滚动，`false` 关闭 | `true` |
| `data-hw-label-open` | 收起时按钮的 aria-label | `打开菜单` |
| `data-hw-label-close` | 展开时按钮的 aria-label | `关闭菜单` |
| `data-hw-open-class` | 展开时给菜单加的类名 | `is-open` |
| `data-hw-autofocus` | 展开后自动聚焦菜单里第一个可聚焦元素 | `false` |
| `data-hw-static` | 只展示、不接管点击（用于样式演示） | 无 |

## 样式变量

全部可以覆盖，写在 `.hw-burger` 或它的父级上：

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `--hw-size` | `40px` | 按钮边长 |
| `--hw-line-width` | `18px` | 单根横线长度 |
| `--hw-line-height` | `2px` | 单根横线粗细 |
| `--hw-gap` | `6px` | 横线间距（相对中线） |
| `--hw-radius` | `12px` | 按钮圆角 |
| `--hw-line-radius` | `2px` | 横线圆角 |
| `--hw-color` | `#16233a`（深色 `#eaf0f8`） | 线条颜色，自动跟随主题 |
| `--hw-background` | `transparent` | 按钮底色 |
| `--hw-border-color` | `rgba(120,150,190,.32)` | 边框 |
| `--hw-accent` | `#3ba5f5` | 悬停 / 焦点描边 |
| `--hw-shadow` | `0 6px 16px rgba(17,40,74,.12)` | 悬停阴影 |
| `--hw-duration` | `.28s` | 动画时长 |

深色主题已经内置，不用自己写覆盖；想接自己的主题变量时这样改：

```css
.hw-burger {
  --hw-color: var(--text-primary);
  --hw-accent: #22c9d8;
}
```

组件内置三套规则：系统深色（`prefers-color-scheme: dark`）、站点手动深色（`[data-theme="dark"]`），以及优先级更高的手动浅色（`[data-theme="light"]`），避免「系统深色 + 站点浅色」时按钮变白字看不见。

## JS API

自动初始化之外，也可以手动控制：

```js
var burger = HKBurger.create('.hw-burger');  // 返回实例
burger.openMenu();
burger.closeMenu();
burger.toggle();
burger.destroy();                            // 解绑所有监听
```

v2 新增快捷方法（没创建过会自动创建）：

```js
HKBurger.open('.hw-burger');
HKBurger.close('.hw-burger');
HKBurger.toggle('.hw-burger');
```

动态插入的按钮用 `HKBurger.init(容器)` 补挂，重复调用是安全的（幂等）：

```js
HKBurger.init(document.getElementById('header'));
```

监听状态变化：

```js
document.querySelector('.hw-burger')
  .addEventListener('hwburger:change', function (e) {
    console.log(e.detail.open); // true / false
  });
```

## 更新日志

### v2.0.0

- 修：深色模式下三条线仍然是黑色。v1 用 `color: inherit`，深色主题下会继承到按钮的浏览器默认色（近黑）；v2 改为 `--hw-color` 按主题显式给色。
- 新：`.hw-burger--mobile-only`，桌面端强制隐藏、900px 以下才显示，并能压住宿主样式里的 `display:inline-flex!important`。
- 新：`.hw-burger--ghost` 无边框变体。
- 改：默认尺寸 38px → 40px，横线 2.5px → 2px，圆角 11px → 12px，悬停微上浮 + 阴影，和站内页头按钮统一。
- 改：事件模型重写。不再依赖 `stopPropagation`，改为单一捕获监听 + 状态机，`init()` 幂等；脚本被引入两次也不会出现「点一下弹出又立刻关掉」。
- 新：`HKBurger.open/close/toggle` 快捷方法、`data-hw-open-class`、`data-hw-autofocus`。
- 改：`data-hw-breakpoint` 默认 768 → 900，与移动端页头断点一致。

### v1.0.0

首个版本：三条横线 → 叉号，aria 驱动，ESC / 点外部 / 点链接 / 拉宽自动收起。

## 浏览器支持

Chrome / Edge / Firefox / Safari 及各家国产内核（含 Android WebView、iOS WKWebView）。
用到的是 CSS 自定义属性、`flex`、`transform` 与 `Element.closest`，没有 polyfill 需求。

iOS 上按钮最小热区建议不小于 44px，可以把 `--hw-size` 调到 `44px`。
用户开启「减弱动态效果」时会自动降级为瞬时切换。

## 许可

MIT License，见 [LICENSE](LICENSE)。

三条横线是通用 UI 符号，1981 年为 Xerox Star 设计，此后成为移动端的通用路标，早已进入公有领域；
本仓库的实现代码为原创，不含任何图标字体、SVG 素材或第三方图标库代码，可以自由商用与二次分发。

> 注：本项目名称与 HKWL 品牌标识不随 MIT 许可一并授权。
