// @ts-check
/**
 * 游戏状态管理：内存 + 持久化（通过 storage 适配层）。
 * 状态包括：当前视频、分支历史、已解锁结局、最后更新时间。
 */
const SAVE_KEY = 'sygame.state.v1';

export class StateManager {
  /** @param {{get: (k: string) => any, set: (k: string, v: any) => void}} storage */
  constructor(storage) {
    this.storage = storage;
    /** @type {import('./types.js').GameState} */
    this.data = StateManager.empty();
  }

  static empty() {
    return {
      currentVideoId: null,
      branchHistory: [],
      unlockedEndings: [],
      lastUpdated: 0,
    };
  }

  /** @returns {import('./types.js').GameState} */
  getData() { return this.data; }

  /** @param {string} id */
  setCurrentVideo(id) {
    this.data.currentVideoId = id;
    this.data.branchHistory.push(id);
    this.save();
  }

  /** @param {string} id */
  unlockEnding(id) {
    if (!this.data.unlockedEndings.includes(id)) {
      this.data.unlockedEndings.push(id);
      this.save();
    }
  }

  /** @param {string} id */
  isEndingUnlocked(id) {
    return this.data.unlockedEndings.includes(id);
  }

  reset() {
    this.data = StateManager.empty();
    this.save();
  }

  hasSave() {
    const raw = this.storage.get(SAVE_KEY);
    if (!raw) return false;
    try {
      const data = JSON.parse(raw);
      return !!(data && data.currentVideoId);
    } catch {
      return false;
    }
  }

  save() {
    this.data.lastUpdated = Date.now();
    this.storage.set(SAVE_KEY, JSON.stringify(this.data));
  }

  load() {
    const raw = this.storage.get(SAVE_KEY);
    if (!raw) return false;
    try {
      const data = JSON.parse(raw);
      if (data && data.currentVideoId) {
        this.data = data;
        return true;
      }
    } catch {
      // 忽略损坏存档
    }
    return false;
  }
}
