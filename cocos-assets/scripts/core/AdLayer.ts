import { AdConfig, AdResult } from './types';
import { IPlatformAdapter } from '../platforms/IPlatformAdapter';

const DEFAULT_FREQUENCY_CAP = {
  per_slot_interval_seconds: 60,
  per_game_max: 5,
  per_day_max: 20,
};

/**
 * 广告抽象层。
 * - 屏蔽平台差异，统一 showAd(slotId) 接口
 * - 内置频次控制：同 slot 间隔、单局次数、单日次数
 * - 加载失败不影响游戏流程
 */
export class AdLayer {
  private lastShowTime: Record<string, number> = {};
  private gameShowCount = 0;
  private dayShowCount = 0;
  private dayKey = AdLayer.todayKey();

  constructor(
    private platform: IPlatformAdapter,
    private config?: AdConfig,
  ) {
    this.dayShowCount = this.loadDayCount();
  }

  async showAd(slotId: string): Promise<AdResult> {
    if (!this.checkFrequency(slotId)) {
      return { success: false, reason: 'frequency_cap' };
    }
    try {
      const res = await this.platform.showAd(slotId);
      if (res.success) this.recordShow(slotId);
      return res;
    } catch (err) {
      console.error('[AdLayer] error', err);
      return { success: false, reason: 'sdk_error' };
    }
  }

  private checkFrequency(slotId: string): boolean {
    const cap = this.config?.frequency_cap ?? DEFAULT_FREQUENCY_CAP;
    const now = Date.now();
    const last = this.lastShowTime[slotId] || 0;
    if (now - last < cap.per_slot_interval_seconds * 1000) return false;
    if (this.gameShowCount >= cap.per_game_max) return false;
    this.rolloverDay();
    if (this.dayShowCount >= cap.per_day_max) return false;
    return true;
  }

  private recordShow(slotId: string): void {
    this.lastShowTime[slotId] = Date.now();
    this.gameShowCount += 1;
    this.rolloverDay();
    this.dayShowCount += 1;
    this.saveDayCount();
  }

  resetGameCount(): void { this.gameShowCount = 0; }

  private rolloverDay(): void {
    const k = AdLayer.todayKey();
    if (k !== this.dayKey) {
      this.dayKey = k;
      this.dayShowCount = 0;
    }
  }

  private static todayKey(): string {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  private loadDayCount(): number {
    const raw = this.platform.storage.get('sygame.ad.day');
    if (!raw) return 0;
    try {
      const data = JSON.parse(raw) as { key: string; count: number };
      return data.key === AdLayer.todayKey() ? data.count : 0;
    } catch {
      return 0;
    }
  }

  private saveDayCount(): void {
    this.platform.storage.set('sygame.ad.day', JSON.stringify({ key: this.dayKey, count: this.dayShowCount }));
  }
}
