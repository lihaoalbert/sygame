// @ts-check
/**
 * 结局视图。
 * - 展示结局视频 + 标题
 * - 已解锁结局列表
 * - 隐藏结局广告解锁入口
 * - 重新开始 / 返回首页 / 分享（占位）
 */
import { el } from '../utils/dom.js';
import { toast } from '../utils/toast.js';

export class EndingView {
  /**
   * @param {HTMLElement} stage
   * @param {{ video: any, configIndex: any, state: any, onRestart: () => void, onBackToStart: () => void, onUnlockHidden: (id: string) => void }} opts
   */
  constructor(stage, opts) {
    this.stage = stage;
    this.opts = opts;
  }

  render() {
    const { video, configIndex, state, onRestart, onBackToStart, onUnlockHidden } = this.opts;

    const endings = configIndex.getAllEndings();
    const list = el('div', { class: 'ending-list' },
      endings.map((e) => {
        const unlocked = state.isEndingUnlocked(e.id);
        return el('div', { class: `ending-list-item ${unlocked ? '' : 'locked'}` }, [
          el('span', { class: unlocked ? 'check' : 'lock' }, unlocked ? '✓' : '🔒'),
          el('span', {}, unlocked ? (configIndex.getVideo(e.id)?.title || e.id) : (e.is_hidden ? '隐藏结局' : '未解锁')),
        ]);
      })
    );

    const card = el('div', { class: 'ending-card' }, [
      el('div', { class: 'ending-title' }, video?.title || '结局'),
      el('div', { class: 'ending-desc' }, '你完成了本局游戏。'),
      list,
    ]);

    // 隐藏结局广告解锁按钮
    const hiddenEndings = endings.filter((e) => e.is_hidden && e.unlock_ad && !state.isEndingUnlocked(e.id));
    const hiddenActions = hiddenEndings.map((e) =>
      el('button', {
        class: 'btn btn-secondary',
        onClick: () => onUnlockHidden(e.id),
      }, `观看广告解锁：${e.is_hidden ? '隐藏结局' : e.id}`)
    );

    const actions = el('div', { class: 'ending-actions' }, [
      el('button', { class: 'btn btn-primary', onClick: onRestart }, '重新开始'),
      el('button', { class: 'btn btn-secondary', onClick: () => toast('分享功能需平台 SDK') }, '分享给好友'),
      el('button', { class: 'btn btn-ghost', onClick: onBackToStart }, '返回首页'),
      ...hiddenActions,
    ]);

    const view = el('div', { class: 'ending-view' }, [card, actions]);
    this.stage.appendChild(view);
  }

  destroy() {}
}
