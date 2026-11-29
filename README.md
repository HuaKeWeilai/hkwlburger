# HKWL Burger

> 零依赖的汉堡按钮：三条横线滑成叉号。纯 CSS 动画，约 3 KB，不引入任何图标字体或图标库。

![预览](preview.png)

## 特性

- **零依赖** —— 一个 CSS + 一个 JS，不需要 npm、不需要构建工具
- **纯 CSS 动画** —— 位移与旋转都在 CSS 里，JS 只负责切换 `aria-expanded`
- **无障碍** —— 用 `aria-expanded` 驱动状态，自动切换 `aria-label`，支持 ESC 关闭、关闭后归还焦点
- **跟随主题** —— 线条颜色走 `currentColor`，按钮外观全部走 CSS 变量，深浅色都适配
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

展开后脚本只给菜单加一个 `.is-open` 类，弹出层的样式完全归你，`index.html` 里是一个右上角浮层卡片的实现：

![展开态](preview-open.png)

## 文件结构

```
hkwl-burger/
├── hamburger.css      组件样式（约 3 KB）
├── hamburger.js       状态控制器（约 4 KB）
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
| `data-hw-breakpoint` | 窗口宽度超过该值自动收起 | `768` |
| `data-hw-lock-scroll` | 展开时锁定页面滚动，`false` 关闭 | `true` |
| `data-hw-label-open` | 收起时按钮的 aria-label | `打开菜单` |
| `data-hw-label-close` | 展开时按钮的 aria-label | `关闭菜单` |
| `data-hw-static` | 只展示、不接管点击（用于样式演示） | 无 |

## 样式变量

全部可以覆盖，写在 `.hw-burger` 或它的父级上：

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `--hw-size` | `38px` | 按钮边长 |
| `--hw-line-width` | `18px` | 单根横线长度 |
| `--hw-line-height` | `2.5px` | 单根横线粗细 |
| `--hw-gap` | `7px` | 横线间距（相对中线） |
| `--hw-radius` | `11px` | 按钮圆角 |
| `--hw-line-radius` | `2px` | 横线圆角 |
| `--hw-color` | `inherit` | 线条颜色 |
| `--hw-background` | `transparent` | 按钮底色 |
| `--hw-border-color` | `rgba(120,150,190,.32)` | 边框 |
| `--hw-accent` | `#3ba5f5` | 悬停 / 焦点描边 |
| `--hw-duration` | `.28s` | 动画时长 |

深色主题示例：

```css
html[data-theme="dark"] .hw-burger {
  --hw-color: #e8eef8;
  --hw-background: rgba(23, 33, 50, .72);
  --hw-border-color: rgba(255, 255, 255, .14);
}
```

## JS API

自动初始化之外，也可以手动控制：

```js
var burger = HKBurger.create('.hw-burger');  // 返回实例
burger.openMenu();
burger.closeMenu();
burger.toggle();
burger.destroy();                             // 解绑所有监听
```

动态插入的按钮用 `HKBurger.init(容器)` 补挂：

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
