// @ts-check
/**
 * 游戏引擎：状态机编排。
 * 状态：IDLE -> PLAYING -> BRANCH -> PLAYING -> ENDING -> IDLE
 * 单一入口 init()，所有 UI 由 Engine 调度。
 */
import { ConfigLoader, ConfigIndex } from './ConfigLoader.js';
import { StateManager } from './StateManager.js';
import { AdLayer } from './AdLayer.js';
import { StartView } from '../ui/StartView.js';
import { VideoView } from '../ui/VideoView.js';
import { EndingView } from '../ui/EndingView.js';
import { toast } from '../utils/toast.js';

export const EngineState = Object.freeze({
  IDLE: 'IDLE',
  PLAYING: 'PLAYING',
  ENDING: 'ENDING',
});

export class Engine {
  /**
   * @param {{ configUrl: string, storage: any, adAdapter: any }} opts
   */
  constructor({ configUrl, storage, adAdapter }) {
    this.configUrl = configUrl;
    this.storage = storage;
    this.adAdapter = adAdapter;
    /** @type {import('./types.js').GameConfig | null} */
    this.config = null;
    /** @type {ConfigIndex | null} */
    this.configIndex = null;
    this.state = null;
    this.adLayer = null;
    this.engineState = EngineState.IDLE;
    /** @type {HTMLElement | null} */
    this.stageEl = null;
    /** @type {{ destroy?(): void, render?(): void, showBranch?(b:any,cb:any):void } | null} */
    this.currentView = null;
  }

  /** @param {HTMLElement} stageEl */
  async init(stageEl) {
    this.stageEl = stageEl;
    try {
      this.config = await ConfigLoader.load(this.configUrl);
      this.configIndex = new ConfigIndex(this.config);
      this.state = new StateManager(this.storage);
      this.adLayer = new AdLayer(this.adAdapter);
      this.adLayer.resetGameCount();
      this.showStart();
    } catch (err) {
      this.renderError(err);
    }
  }

  showStart() {
    this.engineState = EngineState.IDLE;
    this.destroyCurrent();
    this.currentView = new StartView(this.stageEl, {
      hasSave: this.state.hasSave(),
      onStart: () => this.startNewGame(),
      onResume: () => this.resumeGame(),
    });
    this.currentView.render();
  }

  startNewGame() {
    this.state.reset();
    this.adLayer.resetGameCount();
    this.playCurrent();
  }

  resumeGame() {
    const ok = this.state.load();
    if (!ok) { toast('无有效存档'); this.showStart(); return; }
    this.playCurrent();
  }

  playCurrent() {
    const id = this.state.data.currentVideoId;
    if (!id) { this.showStart(); return; }
    const video = this.configIndex.getVideo(id);
    if (!video) { this.renderError(new Error(`视频不存在: ${id}`)); return; }

    if (this.configIndex.isEnding(id)) {
      this.showEndingView(id);
    } else {
      this.showVideoView(video);
    }
  }

  /** @param {import('./types.js').Video} video */
  showVideoView(video) {
    this.engineState = EngineState.PLAYING;
    this.destroyCurrent();
    this.currentView = new VideoView(this.stageEl, {
      video,
      configIndex: this.configIndex,
      onEnded: () => this.onVideoEnded(),
      onBranchPicked: (option) => this.onBranchPicked(option),
      onPause: () => this.state.save(),
    });
    this.currentView.render();
  }

  onVideoEnded() {
    const id = this.state.data.currentVideoId;
    const video = this.configIndex.getVideo(id);
    if (!video) { this.renderError(new Error(`视频不存在: ${id}`)); return; }

    // 1. 结局
    if (this.configIndex.isEnding(id)) {
      this.showEndingView(id);
      return;
    }

    // 2. 显式 next_video
    if (video.next_video) {
      this.state.setCurrentVideo(video.next_video);
      this.playCurrent();
      return;
    }

    // 3. 兜底：用第一个分支
    const branch = this.configIndex.getBranch(id);
    if (branch && branch.options[0]) {
      this.state.setCurrentVideo(branch.options[0].to_video);
      this.playCurrent();
      return;
    }

    // 4. 找不到下一节点：跳第一个结局
    this.showEndingView(this.config.endings[0].id);
  }

  /** @param {import('./types.js').BranchOption} option */
  onBranchPicked(option) {
    this.state.setCurrentVideo(option.to_video);
    this.playCurrent();
  }

  /** @param {string} videoId */
  showEndingView(videoId) {
    this.engineState = EngineState.ENDING;
    this.destroyCurrent();
    this.currentView = new EndingView(this.stageEl, {
      video: this.configIndex.getVideo(videoId),
      configIndex: this.configIndex,
      state: this.state,
      onRestart: () => this.startNewGame(),
      onBackToStart: () => this.showStart(),
      onUnlockHidden: (endingId) => this.tryUnlockHidden(endingId),
    });
    this.currentView.render();
  }

  async tryUnlockHidden(endingId) {
    const r = await this.adLayer.showAd('unlock_hidden');
    if (r.success) {
      this.state.unlockEnding(endingId);
      toast('隐藏结局已解锁！');
      this.currentView?.render?.();
    } else {
      toast(r.reason === 'frequency_cap' ? '今日次数已用完' : '广告未完成');
    }
  }

  destroyCurrent() {
    if (this.currentView && typeof this.currentView.destroy === 'function') {
      this.currentView.destroy();
    }
    this.currentView = null;
    if (this.stageEl) this.stageEl.innerHTML = '';
  }

  /** @param {Error} err */
  renderError(err) {
    if (!this.stageEl) return;
    this.stageEl.innerHTML = `
      <div class="loading" style="flex-direction:column;gap:12px">
        <strong style="color:#f87171">加载失败</strong>
        <span>${(err && err.message) || err}</span>
        <button class="btn btn-secondary" id="retry-btn">重试</button>
      </div>
    `;
    this.stageEl.querySelector('#retry-btn')?.addEventListener('click', () => this.init(this.stageEl));
  }
}
