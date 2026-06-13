// @ts-check
/**
 * 启动页视图。
 * 含：游戏标题、AI 标识、开始游戏 / 继续游戏按钮、隐私链接、版本号。
 */
import { el } from '../utils/dom.js';

export class StartView {
  /**
   * @param {HTMLElement} stage
   * @param {{ hasSave: boolean, onStart: () => void, onResume: () => void }} opts
   */
  constructor(stage, opts) {
    this.stage = stage;
    this.opts = opts;
  }

  render() {
    const { hasSave, onStart, onResume } = this.opts;
    const view = el('div', { class: 'start-view' }, [
      el('h2', {}, '神秘来电'),
      el('p', {}, '一个互动影游 Demo。视频由阿里云 CDN 托管，配置驱动分支逻辑，支持进度保存与广告变现抽象。'),
      el('div', { class: 'badge ai-badge' }, 'AI 生成内容 · Demo'),
      el('div', { style: { display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' } }, [
        el('button', { class: 'btn btn-primary', onClick: onStart }, '开始游戏'),
        hasSave ? el('button', { class: 'btn btn-secondary', onClick: onResume }, '继续游戏') : null,
      ]),
      el('div', { style: { display: 'flex', gap: '16px', fontSize: '12px', color: '#6b6b75', marginTop: '16px' } }, [
        el('a', { href: '#', style: { color: '#9ca3af', textDecoration: 'none' }, onClick: (e) => { e.preventDefault(); alert('隐私政策（占位）'); } }, '隐私政策'),
        el('a', { href: '#', style: { color: '#9ca3af', textDecoration: 'none' }, onClick: (e) => { e.preventDefault(); alert('用户协议（占位）'); } }, '用户协议'),
      ]),
    ]);
    this.stage.appendChild(view);
  }

  destroy() {}
}
