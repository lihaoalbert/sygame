import { AdResult, IPlatformAdapter, IStorageAdapter } from './IPlatformAdapter';

/**
 * 快手小游戏平台适配。
 * 全局对象：ks.*
 */
declare const ks: any;

class KuaishouStorage implements IStorageAdapter {
  get(key: string): string | null {
    try { return ks.getStorageSync(key) ?? null; } catch { return null; }
  }
  set(key: string, value: string): void {
    try { ks.setStorageSync(key, value); } catch (err) { console.warn('[KuaishouStorage] set failed', err); }
  }
  remove(key: string): void {
    try { ks.removeStorageSync(key); } catch { /* ignore */ }
  }
  clear(): void {
    try { ks.clearStorageSync(); } catch { /* ignore */ }
  }
}

class KuaishouRewardedAd {
  private adInstance: any;
  constructor(private adUnitId: string) {
    if (typeof ks !== 'undefined' && ks.createRewardedVideoAd) {
      this.adInstance = ks.createRewardedVideoAd({ adUnitId });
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

export class KuaishouPlatform implements IPlatformAdapter {
  readonly name = 'kuaishou' as const;
  storage: IStorageAdapter = new KuaishouStorage();
  private adCache: Map<string, KuaishouRewardedAd> = new Map();

  private getAd(slotId: string): KuaishouRewardedAd {
    let ad = this.adCache.get(slotId);
    if (!ad) {
      ad = new KuaishouRewardedAd('adunit-' + slotId);
      this.adCache.set(slotId, ad);
    }
    return ad;
  }

  async showAd(slotId: string): Promise<AdResult> {
    return this.getAd(slotId).show();
  }

  async share(params: { title?: string; imageUrl?: string; query?: string }): Promise<boolean> {
    return new Promise((resolve) => {
      if (typeof ks === 'undefined' || !ks.share) { resolve(false); return; }
      try {
        ks.share({ title: params.title || '一起来玩 SyGame', ...params });
        resolve(true);
      } catch { resolve(false); }
    });
  }

  showToast(msg: string, duration = 2000): void {
    if (typeof ks !== 'undefined' && ks.showToast) {
      ks.showToast({ title: msg, icon: 'none', duration });
    }
  }

  getSystemInfo() {
    if (typeof ks === 'undefined' || !ks.getSystemInfoSync) {
      return { platform: 'kuaishou', version: 'unknown', model: 'unknown' };
    }
    const info = ks.getSystemInfoSync();
    return { platform: info.platform, version: info.version, model: info.model };
  }

  reportError(err: Error, context?: Record<string, unknown>): void {
    console.error('[KuaishouPlatform] error', err, context);
  }

  reportEvent(name: string, data?: Record<string, unknown>): void {
    console.log('[KuaishouPlatform] event', name, data);
  }
}
