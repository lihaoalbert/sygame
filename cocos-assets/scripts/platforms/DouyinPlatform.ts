import { AdResult, IPlatformAdapter, IStorageAdapter } from './IPlatformAdapter';

/**
 * 抖音小游戏平台适配。
 * 全局对象：tt.*
 */
declare const tt: any;

class DouyinStorage implements IStorageAdapter {
  get(key: string): string | null {
    try { return tt.getStorageSync(key) ?? null; } catch { return null; }
  }
  set(key: string, value: string): void {
    try { tt.setStorageSync(key, value); } catch (err) { console.warn('[DouyinStorage] set failed', err); }
  }
  remove(key: string): void {
    try { tt.removeStorageSync(key); } catch { /* ignore */ }
  }
  clear(): void {
    try { tt.clearStorageSync(); } catch { /* ignore */ }
  }
}

class DouyinRewardedAd {
  private adInstance: any;
  constructor(private adUnitId: string) {
    if (typeof tt !== 'undefined' && tt.createRewardedVideoAd) {
      this.adInstance = tt.createRewardedVideoAd({ adUnitId });
    }
  }
  show(): Promise<AdResult> {
    return new Promise((resolve) => {
      if (!this.adInstance) { resolve({ success: false, reason: 'sdk_unavailable' }); return; }
      const onClose = (res: any) => {
        this.adInstance.offClose(onClose);
        resolve({ success: !!(res && res.isEnded), reward: res });
      };
      this.adInstance.onClose(onClose);
      this.adInstance.load().then(() => this.adInstance.show()).catch(() => {
        this.adInstance.offClose(onClose);
        resolve({ success: false, reason: 'load_failed' });
      });
    });
  }
}

export class DouyinPlatform implements IPlatformAdapter {
  readonly name = 'douyin' as const;
  storage: IStorageAdapter = new DouyinStorage();
  private adCache: Map<string, DouyinRewardedAd> = new Map();

  private getAd(slotId: string): DouyinRewardedAd {
    let ad = this.adCache.get(slotId);
    if (!ad) {
      ad = new DouyinRewardedAd('adunit-' + slotId);
      this.adCache.set(slotId, ad);
    }
    return ad;
  }

  async showAd(slotId: string): Promise<AdResult> {
    return this.getAd(slotId).show();
  }

  async share(params: { title?: string; imageUrl?: string; query?: string }): Promise<boolean> {
    return new Promise((resolve) => {
      if (typeof tt === 'undefined' || !tt.shareAppMessage) { resolve(false); return; }
      try {
        tt.shareAppMessage({
          title: params.title || '一起来玩 SyGame',
          imageUrl: params.imageUrl,
          query: params.query,
        });
        resolve(true);
      } catch { resolve(false); }
    });
  }

  showToast(msg: string, duration = 2000): void {
    if (typeof tt !== 'undefined' && tt.showToast) {
      tt.showToast({ title: msg, icon: 'none', duration });
    }
  }

  getSystemInfo() {
    if (typeof tt === 'undefined' || !tt.getSystemInfoSync) {
      return { platform: 'douyin', version: 'unknown', model: 'unknown' };
    }
    const info = tt.getSystemInfoSync();
    return { platform: info.platform, version: info.version, model: info.model };
  }

  reportError(err: Error, context?: Record<string, unknown>): void {
    console.error('[DouyinPlatform] error', err, context);
  }

  reportEvent(name: string, data?: Record<string, unknown>): void {
    console.log('[DouyinPlatform] event', name, data);
  }
}
