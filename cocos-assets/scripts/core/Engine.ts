import { ConfigIndex } from './ConfigLoader';
import { StateManager } from './StateManager';
import { AdLayer } from './AdLayer';
import { GameConfig, Branch, Video } from './types';
import { IPlatformAdapter } from '../platforms/IPlatformAdapter';
import { Toast } from '../utils/Toast';

export enum EngineState {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  ENDING = 'ENDING',
}

/**
 * 引擎回调：UI 层注册这些事件来响应状态变化。
 */
export interface EngineCallbacks {
  onShowStart?: (hasSave: boolean) => void;
  onShowVideo?: (video: Video) => void;
  onShowBranch?: (branch: Branch) => void;
  onShowEnding?: (video: Video) => void;
  onError?: (err: Error) => void;
}

/**
 * 主状态机。
 * 状态：IDLE → PLAYING → BRANCH → PLAYING → ENDING → IDLE
 */
export class Engine {
  private state: StateManager;
  private adLayer: AdLayer;
  private engineState: EngineState = EngineState.IDLE;

  constructor(
    private config: GameConfig,
    private configIndex: ConfigIndex,
    platform: IPlatformAdapter,
    private callbacks: EngineCallbacks = {},
  ) {
    this.state = new StateManager(platform);
    this.adLayer = new AdLayer(platform, config.ad_config);
    this.adLayer.resetGameCount();
  }

  start(): void {
    this.engineState = EngineState.IDLE;
    this.callbacks.onShowStart?.(this.state.hasSave());
  }

  startNewGame(): void {
    this.state.reset();
    this.adLayer.resetGameCount();
    this.playCurrent();
  }

  resumeGame(): void {
    const ok = this.state.load();
    if (!ok) {
      Toast.show('无有效存档');
      this.start();
      return;
    }
    this.playCurrent();
  }

  selectBranchOption(option: { to_video: string }): void {
    this.state.setCurrentVideo(option.to_video);
    this.playCurrent();
  }

  private playCurrent(): void {
    const id = this.state.getData().currentVideoId;
    if (!id) { this.start(); return; }
    const video = this.configIndex.getVideo(id);
    if (!video) {
      this.callbacks.onError?.(new Error(`Video not found: ${id}`));
      return;
    }
    if (this.configIndex.isEnding(id)) {
      this.engineState = EngineState.ENDING;
      this.callbacks.onShowEnding?.(video);
    } else {
      this.engineState = EngineState.PLAYING;
      this.callbacks.onShowVideo?.(video);
    }
  }

  /**
   * 视频自然结束：决定下一步。
   */
  onVideoEnded(): void {
    const id = this.state.getData().currentVideoId;
    if (!id) { this.start(); return; }
    const video = this.configIndex.getVideo(id);
    if (!video) { this.callbacks.onError?.(new Error(`Video not found: ${id}`)); return; }

    if (this.configIndex.isEnding(id)) {
      this.engineState = EngineState.ENDING;
      this.callbacks.onShowEnding?.(video);
      return;
    }
    if (video.next_video) {
      this.state.setCurrentVideo(video.next_video);
      this.playCurrent();
      return;
    }
    const branch = this.configIndex.getBranch(id);
    if (branch) {
      this.callbacks.onShowBranch?.(branch);
      return;
    }
    // 兜底：第一个结局
    const firstEnding = this.config.endings[0];
    if (firstEnding) {
      this.state.setCurrentVideo(firstEnding.id);
      this.playCurrent();
    }
  }

  /**
   * 视频播放到分支触发点。
   */
  onBranchTriggered(branch: Branch): void {
    this.callbacks.onShowBranch?.(branch);
  }

  /**
   * 解锁隐藏结局（需观看广告）。
   */
  async tryUnlockHidden(endingId: string): Promise<boolean> {
    const r = await this.adLayer.showAd('unlock_hidden');
    if (r.success) {
      this.state.unlockEnding(endingId);
      Toast.show('隐藏结局已解锁！');
      return true;
    } else {
      const msg = r.reason === 'frequency_cap' ? '今日次数已用完' : '广告未完成';
      Toast.show(msg);
      return false;
    }
  }

  /**
   * 退出到首页（用户主动返回）。
   */
  backToStart(): void {
    this.state.save();
    this.start();
  }

  getStateManager(): StateManager { return this.state; }
  getEngineState(): EngineState { return this.engineState; }
  getConfigIndex(): ConfigIndex { return this.configIndex; }
}
