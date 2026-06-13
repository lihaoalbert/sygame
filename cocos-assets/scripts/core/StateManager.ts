import { GameState } from './types';
import { IPlatformAdapter } from '../platforms/IPlatformAdapter';

const SAVE_KEY = 'sygame.state.v1';

/**
 * 游戏进度管理：通过平台适配层持久化。
 * 状态：当前视频、分支历史、已解锁结局。
 */
export class StateManager {
  private data: GameState = StateManager.empty();

  constructor(private platform: IPlatformAdapter) {}

  static empty(): GameState {
    return {
      currentVideoId: null,
      branchHistory: [],
      unlockedEndings: [],
      lastUpdated: 0,
    };
  }

  getData(): GameState { return { ...this.data }; }

  setCurrentVideo(id: string): void {
    this.data.currentVideoId = id;
    this.data.branchHistory.push(id);
    this.save();
  }

  unlockEnding(id: string): void {
    if (!this.data.unlockedEndings.includes(id)) {
      this.data.unlockedEndings.push(id);
      this.save();
    }
  }

  isEndingUnlocked(id: string): boolean {
    return this.data.unlockedEndings.includes(id);
  }

  reset(): void {
    this.data = StateManager.empty();
    this.save();
  }

  hasSave(): boolean {
    const raw = this.platform.storage.get(SAVE_KEY);
    if (!raw) return false;
    try {
      const data = JSON.parse(raw) as GameState;
      return !!(data && data.currentVideoId);
    } catch {
      return false;
    }
  }

  save(): void {
    this.data.lastUpdated = Date.now();
    this.platform.storage.set(SAVE_KEY, JSON.stringify(this.data));
  }

  load(): boolean {
    const raw = this.platform.storage.get(SAVE_KEY);
    if (!raw) return false;
    try {
      const data = JSON.parse(raw) as GameState;
      if (data && data.currentVideoId) {
        this.data = data;
        return true;
      }
    } catch {
      // 损坏存档忽略
    }
    return false;
  }
}
