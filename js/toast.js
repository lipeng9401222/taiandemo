/* toast.js  ——  零依赖 Toast 组件  */
(function (global, factory) {
  /* 兼容 UMD / ES module / <script> 标签 */
  typeof exports === 'object' && typeof module !== 'undefined'
    ? module.exports = factory()
    : typeof define === 'function' && define.amd
      ? define(factory)
      : (global = global || self, global.Toast = factory());
}(this, function () {
  'use strict';
  /* -------------------------------------------------- */
  /* 工具：只创建一次容器                                */
  /* -------------------------------------------------- */
  function ensureContainer () {
    let c = document.getElementById('toast-container');
    if (!c) {
      c = document.createElement('div');
      c.id = 'toast-container';
      document.body.appendChild(c);
    }
    return c;
  }
  /* -------------------------------------------------- */
  /* 默认配置                                            */
  /* -------------------------------------------------- */
  const DEFAULT = {
    type: 'normal',   // normal / success / warning / error
    duration: 3000,   // 毫秒
    position: 'top'   // 目前仅支持 top
  };
  /* -------------------------------------------------- */
  /* Toast 主函数                                        */
  /* -------------------------------------------------- */
  function show (text, opts = {}) {
    const opt = Object.assign({}, DEFAULT, opts);
    const container = ensureContainer();
    const el = document.createElement('div');
    el.className = `toast ${opt.type}`;
    el.textContent = text;
    container.appendChild(el);
    // 触发重排/动画
    requestAnimationFrame(() => el.classList.add('show'));
    // 自动关闭
    const timer = setTimeout(() => {
      el.classList.remove('show');
      el.addEventListener('transitionend', () => el.remove());
    }, opt.duration);
  }
  /* -------------------------------------------------- */
  /* 快捷方法                                            */
  /* -------------------------------------------------- */
  const Toast = {
    show,
    success: (msg, opts) => show(msg, { ...opts, type: 'success' }),
    warning: (msg, opts) => show(msg, { ...opts, type: 'warning' }),
    error:   (msg, opts) => show(msg, { ...opts, type: 'error' })
  };
  return Toast;
}));