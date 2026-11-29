/*!
 * HKWL Burger v1.0.0
 * 零依赖汉堡按钮控制器：状态同步 / ESC 关闭 / 点击外部关闭 / 点击菜单项关闭
 * MIT License
 */
(function (global, document) {
  'use strict';

  var STORE = '__hwBurger';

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

  function Burger(button) {
    var self = this;

    self.button = button;
    self.menu = resolveMenu(button);
    self.open = false;
    self.breakpoint = parseInt(button.getAttribute('data-hw-breakpoint'), 10) || 768;
    self.lockScroll = button.getAttribute('data-hw-lock-scroll') !== 'false';

    self.labelOpen = button.getAttribute('data-hw-label-open') || '打开菜单';
    self.labelClose = button.getAttribute('data-hw-label-close') || '关闭菜单';

    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', self.labelOpen);
    if (self.menu && !button.hasAttribute('aria-controls')) {
      if (self.menu.id) button.setAttribute('aria-controls', self.menu.id);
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

  Burger.prototype.set = function (state) {
    state = !!state;
    if (state === this.open) return;

    this.open = state;
    this.button.setAttribute('aria-expanded', state ? 'true' : 'false');
    this.button.setAttribute('aria-label', state ? this.labelClose : this.labelOpen);
    this.button.classList.toggle('is-open', state);

    if (this.menu) {
      this.menu.classList.toggle('is-open', state);
    }

    if (this.lockScroll) {
      document.documentElement.style.overflow = state ? 'hidden' : '';
    }

    var detail = { open: state, button: this.button, menu: this.menu };
    this.button.dispatchEvent(new CustomEvent('hwburger:change', { detail: detail }));
  };

  Burger.prototype.openMenu = function () { this.set(true); };
  Burger.prototype.closeMenu = function () {
    if (!this.open) return;
    this.set(false);
    // 焦点仍在菜单内时，归还给按钮，避免焦点丢到 body
    if (this.menu && this.menu.contains(document.activeElement)) {
      this.button.focus();
    }
  };
  Burger.prototype.toggle = function () { this.set(!this.open); };

  Burger.prototype.destroy = function () {
    this.button.classList.remove('is-open');
    this.button.removeAttribute('aria-expanded');
    this.button.removeEventListener('click', this._onClick);
    document.removeEventListener('keydown', this._onKeydown);
    document.removeEventListener('click', this._onDocClick, true);
    global.removeEventListener('resize', this._onResize);
    if (this.menu) this.menu.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    delete this.button[STORE];
  };

  Burger.prototype._onClick = function (event) {
    event.preventDefault();
    this.toggle();
  };

  Burger.prototype._onKeydown = function (event) {
    if (!this.open) return;
    if (event.key === 'Escape' || event.key === 'Esc' || event.keyCode === 27) {
      event.stopPropagation();
      this.closeMenu();
    }
  };

  Burger.prototype._onDocClick = function (event) {
    if (!this.open) return;
    var target = event.target;
    if (this.button.contains(target)) return;
    if (this.menu && this.menu.contains(target)) {
      // 点菜单里的链接 = 用户选完了，自动收起
      var link = target.closest ? target.closest('a[href]') : null;
      if (link) this.closeMenu();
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
    var list = root.querySelectorAll('.hw-burger');
    var count = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i][STORE]) continue;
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

  global.HKBurger = {
    version: '1.0.0',
    init: init,
    create: create
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); });
  } else {
    init();
  }
})(window, document);
