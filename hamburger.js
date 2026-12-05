/*!
 * HKWL Burger v2.0.0
 * 零依赖汉堡按钮控制器：状态同步 / ESC 关闭 / 点击外部关闭 / 点击菜单项关闭
 * MIT License · https://github.com/HuaKeWeilai/hkwlburger
 *
 * v2.0.0 变更
 *  1. 事件模型重写：不再靠 stopPropagation 抢事件，改用「一次全局捕获 + 状态机」，
 *     从根上消除同一个按钮被绑定两次导致的「点一下弹出又立刻关掉（闪退）」。
 *  2. init() 幂等：重复调用、脚本被引入两次都不会重复绑定（按钮上打实例标记）。
 *  3. 打开/关闭统一走 set()，外部只管调 HKBurger.open(btn) / close(btn)，
 *     不会出现 DOM 状态和行为状态不同步。
 *  4. 支持 data-hw-open-class 自定义展开类名，方便接已有抽屉/浮层组件。
 *  5. 关闭后焦点归还按钮；打开时可自动聚焦第一个可聚焦元素（data-hw-autofocus）。
 *  6. 宽屏自动收起（data-hw-breakpoint，默认 900）。
 */
(function (global, document) {
  'use strict';

  var STORE = '__hwBurger';
  var VERSION = '2.0.0';

  function resolveMenu(button) {
    var selector = button.getAttribute('data-hw-target');
    if (selector) {
      try {
        return document.querySelector(selector);
      } catch (e) {
        return null;
      }
    }
    var id = button.getAttribute('aria-controls');
    return id ? document.getElementById(id) : null;
  }

  function focusable(menu) {
    return menu.querySelector('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])');
  }

  function Burger(button) {
    var self = this;

    self.button = button;
    self.menu = resolveMenu(button);
    self.open = false;
    self.breakpoint = parseInt(button.getAttribute('data-hw-breakpoint'), 10) || 900;
    self.lockScroll = button.getAttribute('data-hw-lock-scroll') !== 'false';
    self.autoFocus = button.getAttribute('data-hw-autofocus') === 'true';
    self.openClass = button.getAttribute('data-hw-open-class') || 'is-open';

    self.labelOpen = button.getAttribute('data-hw-label-open') || '打开菜单';
    self.labelClose = button.getAttribute('data-hw-label-close') || '关闭菜单';

    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', self.labelOpen);
    if (self.menu && !button.hasAttribute('aria-controls') && self.menu.id) {
      button.setAttribute('aria-controls', self.menu.id);
    }

    self._onClick = self._onClick.bind(self);
    self._onKeydown = self._onKeydown.bind(self);
    self._onDocClick = self._onDocClick.bind(self);
    self._onResize = self._onResize.bind(self);

    button.addEventListener('click', self._onClick);
    document.addEventListener('keydown', self._onKeydown);
    document.addEventListener('click', self._onDocClick, true);
    global.addEventListener('resize', self._onResize);
  }

  Burger.prototype.set = function (state, silent) {
    state = !!state;
    if (state === this.open) return;

    this.open = state;
    this.button.setAttribute('aria-expanded', state ? 'true' : 'false');
    this.button.setAttribute('aria-label', state ? this.labelClose : this.labelOpen);
    this.button.classList.toggle('is-open', state);
    if (this.menu) this.menu.classList.toggle(this.openClass, state);

    if (this.lockScroll) {
      document.documentElement.style.overflow = state ? 'hidden' : '';
    }

    if (silent) return;

    var detail = { open: state, button: this.button, menu: this.menu };
    this.button.dispatchEvent(new CustomEvent('hwburger:change', { detail: detail }));

    if (state && this.autoFocus && this.menu) {
      var first = focusable(this.menu);
      if (first) first.focus();
    }
  };

  Burger.prototype.openMenu = function () { this.set(true); };
  Burger.prototype.closeMenu = function () {
    if (!this.open) return;
    this.set(false);
    // 焦点还在菜单里时归还给按钮，避免焦点丢到 body
    if (this.menu && this.menu.contains(document.activeElement)) {
      this.button.focus();
    }
  };
  Burger.prototype.toggle = function () { this.set(!this.open); };

  Burger.prototype.destroy = function () {
    this.button.classList.remove('is-open');
    this.button.removeAttribute('aria-expanded');
    this.button.removeAttribute('aria-controls');
    this.button.removeEventListener('click', this._onClick);
    document.removeEventListener('keydown', this._onKeydown);
    document.removeEventListener('click', this._onDocClick, true);
    global.removeEventListener('resize', this._onResize);
    if (this.menu) this.menu.classList.remove(this.openClass);
    document.documentElement.style.overflow = '';
    delete this.button[STORE];
  };

  /* 唯一的开关入口：只在这里翻转状态，避免多处绑定互相打脸 */
  Burger.prototype._onClick = function (event) {
    event.preventDefault();
    this.toggle();
  };

  Burger.prototype._onKeydown = function (event) {
    if (!this.open) return;
    if (event.key === 'Escape' || event.key === 'Esc' || event.keyCode === 27) {
      this.closeMenu();
    }
  };

  /* 捕获阶段统一判定归属：点到按钮交给 _onClick，点到菜单内部不动，其余关闭 */
  Burger.prototype._onDocClick = function (event) {
    if (!this.open) return;
    var target = event.target;
    if (this.button.contains(target)) return;
    if (this.menu && this.menu.contains(target)) {
      var link = target.closest ? target.closest('a[href]') : null;
      if (link) this.closeMenu();   // 点了菜单里的链接 = 选完了
      return;
    }
    this.closeMenu();
  };

  Burger.prototype._onResize = function () {
    if (this.open && global.innerWidth > this.breakpoint) {
      this.closeMenu();
    }
  };

  function init(scope) {
    var root = scope || document;
    var list = root.querySelectorAll ? root.querySelectorAll('.hw-burger') : [];
    var count = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i][STORE]) continue;                       // 幂等：已接管就跳过
      if (list[i].hasAttribute('data-hw-static')) continue; // 纯展示用，不接管交互
      list[i][STORE] = new Burger(list[i]);
      count++;
    }
    return count;
  }

  function create(button) {
    if (typeof button === 'string') button = document.querySelector(button);
    if (!button) return null;
    if (button[STORE]) return button[STORE];
    button[STORE] = new Burger(button);
    return button[STORE];
  }

  function get(button) {
    if (typeof button === 'string') button = document.querySelector(button);
    return button ? button[STORE] || null : null;
  }

  global.HKBurger = {
    version: VERSION,
    init: init,
    create: create,
    get: get,
    open: function (button) { var b = get(button) || create(button); if (b) b.openMenu(); },
    close: function (button) { var b = get(button); if (b) b.closeMenu(); },
    toggle: function (button) { var b = get(button) || create(button); if (b) b.toggle(); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); });
  } else {
    init();
  }
})(window, document);