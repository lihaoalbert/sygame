// @ts-check
/**
 * 广告抽象层。
 * 屏蔽平台差异，统一对外暴露 showAd(slotId) -> Promise<{success, reward?}>。
 * 频次控制：同 slot 间隔、单局次数、单日次数。
 */
export class AdLayer {
  /** @param {{ showAd: (slotId: string) => Promise<{success: boolean, reward?: any}> }} adapter */
  constructor(adapter) {
    this.adapter = adapter;
    /** @type {Object.<string, number>} */
    this.lastShowTime = {};
    this.gameShowCount = 0;
    this.dayShowCount = this.loadDayCount();
    this.dayKey = this.todayKey();
  }

  /**
   * @param {string} slotId
   * @returns {Promise<{success: boolean, reason?: string}>}
   */
  async showAd(slotId) {
    if (!this.checkFrequency(slotId)) {
      return { success: false, reason: 'frequency_cap' };
    }
    try {
      const res = await this.adapter.showAd(slotId);
      if (res.success) {
        this.recordShow(slotId);
      }
      return res;
    } catch (err) {
      console.error('[AdLayer] error', err);
      return { success: false, reason: 'sdk_error' };
    }
  }

  /**
   * @param {string} slotId
   * @returns {boolean}
   */
  checkFrequency(slotId) {
    const cap = { per_slot_interval_seconds: 60, per_game_max: 5, per_day_max: 20 };
    const now = Date.now();
    const last = this.lastShowTime[slotId] || 0;
    if (now - last < cap.per_slot_interval_seconds * 1000) return false;
    if (this.gameShowCount >= cap.per_game_max) return false;
    this.rolloverDay();
    if (this.dayShowCount >= cap.per_day_max) return false;
    return true;
  }

  /** @param {string} slotId */
  recordShow(slotId) {
    this.lastShowTime[slotId] = Date.now();
    this.gameShowCount += 1;
    this.rolloverDay();
    this.dayShowCount += 1;
    this.saveDayCount();
  }

  resetGameCount() { this.gameShowCount = 0; }

  todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  rolloverDay() {
    const k = this.todayKey();
    if (k !== this.dayKey) {
      this.dayKey = k;
      this.dayShowCount = 0;
    }
  }

  loadDayCount() {
    try {
      const raw = localStorage.getItem('sygame.ad.day');
      if (!raw) return 0;
      const data = JSON.parse(raw);
      return data.key === this.todayKey() ? data.count : 0;
    } catch { return 0; }
  }

  saveDayCount() {
    try {
      localStorage.setItem('sygame.ad.day', JSON.stringify({ key: this.dayKey, count: this.dayShowCount }));
    } catch { /* ignore */ }
  }
}
