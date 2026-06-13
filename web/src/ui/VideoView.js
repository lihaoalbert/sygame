// @ts-check
/**
 * 视频播放视图。
 * - 监听 timeupdate，命中 branch.trigger_time 时暂停并显示分支浮层
 * - 提供播放/暂停、进度条、时长显示
 * - 视频结束：调用 onEnded
 */
import { el } from '../utils/dom.js';

export class VideoView {
  /**
   * @param {HTMLElement} stage
   * @param {{ video: any, configIndex: any, onEnded: () => void, onPause?: () => void }} opts
   */
  constructor(stage, opts) {
    this.stage = stage;
    this.opts = opts;
    this.video = opts.video;
    this.configIndex = opts.configIndex;
    /** @type {HTMLVideoElement|null} */
    this.videoEl = null;
    /** @type {HTMLElement|null} */
    this.branchLayer = null;
    this.branchTriggered = false;
    this.cleanups = [];
  }

  render() {
    const view = el('div', { class: 'video-view' });
    const wrap = el('div', { class: 'video-wrap' });

    const videoEl = el('video', {
      src: this.video.url,
      autoplay: true,
      playsinline: true,
      controls: false,
      preload: 'auto',
      'webkit-playsinline': 'true',
      'x5-video-player-type': 'h5',
    });
    this.videoEl = videoEl;

    const overlay = el('div', { class: 'video-overlay' }, [
      el('div', { class: 'video-info' }, [
        el('div', { class: 'video-title' }, this.video.title || ''),
        el('div', { class: 'video-progress' }, [el('div', { class: 'video-progress-bar' })]),
        el('div', { class: 'video-time' }, '00:00 / 00:00'),
      ]),
    ]);

    wrap.appendChild(videoEl);
    wrap.appendChild(overlay);

    const actions = el('div', { class: 'video-actions' }, [
      el('button', { class: 'btn btn-ghost', onClick: () => this.togglePlay() }, '暂停/继续'),
    ]);

    view.appendChild(wrap);
    view.appendChild(actions);
    this.stage.appendChild(view);

    this.wireEvents();
  }

  wireEvents() {
    const v = this.videoEl;
    const bar = this.stage.querySelector('.video-progress-bar');
    const time = this.stage.querySelector('.video-time');

    const onTime = () => {
      const cur = v.currentTime || 0;
      const dur = v.duration || this.video.duration || 0;
      if (dur > 0) bar.style.width = `${(cur / dur) * 100}%`;
      time.textContent = `${fmt(cur)} / ${fmt(dur)}`;

      // 分支触发
      if (!this.branchTriggered) {
        const branch = this.configIndex.getBranch(this.video.id);
        if (branch && cur >= branch.trigger_time) {
          this.branchTriggered = true;
          v.pause();
          this.showBranch(branch, (option) => this.onPick(option));
        }
      }
    };
    v.addEventListener('timeupdate', onTime);
    this.cleanups.push(() => v.removeEventListener('timeupdate', onTime));

    const onLoaded = () => { time.textContent = `00:00 / ${fmt(v.duration || 0)}`; };
    v.addEventListener('loadedmetadata', onLoaded);
    this.cleanups.push(() => v.removeEventListener('loadedmetadata', onLoaded));

    const onPause = () => this.opts.onPause?.();
    v.addEventListener('pause', onPause);
    this.cleanups.push(() => v.removeEventListener('pause', onPause));

    const onEnded = () => { if (!this.branchTriggered) this.opts.onEnded(); };
    v.addEventListener('ended', onEnded);
    this.cleanups.push(() => v.removeEventListener('ended', onEnded));

    const onErr = () => {
      console.error('[VideoView] video error', v.error);
      alert('视频加载失败，已跳过');
      this.opts.onEnded();
    };
    v.addEventListener('error', onErr);
    this.cleanups.push(() => v.removeEventListener('error', onErr));
  }

  togglePlay() {
    if (!this.videoEl) return;
    if (this.videoEl.paused) this.videoEl.play().catch(() => {});
    else this.videoEl.pause();
  }

  /**
   * @param {any} branch
   * @param {(option: any) => void} onPick
   */
  showBranch(branch, onPick) {
    if (this.branchLayer) this.branchLayer.remove();
    const layer = el('div', { class: 'branch-view' }, [
      el('h3', {}, '你会怎么做？'),
      el('div', { class: 'branch-options' },
        branch.options.map((opt) =>
          el('button', { class: 'branch-option', onClick: () => { onPick(opt); } }, opt.label)
        )
      ),
    ]);
    this.stage.appendChild(layer);
    this.branchLayer = layer;
  }

  onPick(option) {
    if (this.branchLayer) { this.branchLayer.remove(); this.branchLayer = null; }
    if (!option || !option.to_video) { this.opts.onEnded(); return; }
    // 直接调用 onPick 的回调让引擎推进
    // 但更干净的是 dispatch 一个自定义事件
    this.opts.onBranchPicked?.(option);
  }

  destroy() {
    this.cleanups.forEach((fn) => { try { fn(); } catch {} });
    this.cleanups = [];
    if (this.videoEl) {
      try { this.videoEl.pause(); this.videoEl.removeAttribute('src'); this.videoEl.load(); } catch {}
    }
  }
}

function fmt(sec) {
  if (!isFinite(sec)) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
